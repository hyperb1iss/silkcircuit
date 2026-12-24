#!/usr/bin/env node
// Draw the film. Every frame is a function of film time, so any frame can be
// drawn alone, and two renders are the same film.
//
//   node render.mjs sheet --at 0,2,4.1 [--cols 3] [--size 960x540] --out sheet.png
//   node render.mjs film [--from 0] [--to 60] [--size 3840x2160] [--fps 60] --out reel.mp4
//
// Frames stream from the GPU over a local socket into ffmpeg. Nothing is
// written between the two.

import { spawn } from "node:child_process";
import { createReadStream, mkdirSync, mkdtempSync, renameSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";
import { WebSocketServer } from "ws";

const root = dirname(fileURLToPath(import.meta.url));
const { positionals, values: opt } = parseArgs({
  allowPositionals: true,
  options: {
    at: { type: "string" },
    every: { type: "string" },
    from: { type: "string", default: "0" },
    to: { type: "string", default: "60" },
    fps: { type: "string", default: "60" },
    size: { type: "string" },
    cols: { type: "string", default: "3" },
    crf: { type: "string", default: "15" },
    preset: { type: "string", default: "medium" },
    rgb: { type: "boolean", default: false },
    audio: { type: "string" },
    out: { type: "string" },
  },
});
const mode = positionals[0];
if (!["sheet", "film"].includes(mode) || !opt.out) {
  console.error("usage: render.mjs sheet|film --out FILE (see the header)");
  process.exit(2);
}
const [w, h] = (opt.size ?? (mode === "sheet" ? "960x540" : "3840x2160")).split("x").map(Number);
const fps = Number(opt.fps);
const from = Number(opt.from);
const to = Number(opt.to);

let times;
if (mode === "sheet") {
  if (opt.at) times = opt.at.split(",").map(Number);
  else {
    const step = Number(opt.every ?? 1);
    times = [];
    for (let t = from; t < to - 1e-6; t += step) times.push(t);
  }
} else {
  const n = Math.round((to - from) * fps);
  times = Array.from({ length: n }, (_, i) => from + i / fps);
}

const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png" };
const server = createServer((req, res) => {
  const url = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  // The palette is the repository's own, so the film can never drift from it.
  const fonts = url.startsWith("/fonts/");
  const base = fonts ? join(homedir(), "Library/Fonts") : url.startsWith("/palette/") ? dirname(root) : root;
  const file = join(base, fonts ? url.slice(7) : url);
  try {
    if (!file.startsWith(base) || !statSync(file).isFile()) throw new Error("no");
  } catch {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const wss = new WebSocketServer({ server, perMessageDeflate: false, maxPayload: 1 << 28 });

mkdirSync(dirname(opt.out), { recursive: true });
const tmp = join(dirname(opt.out), `.part-${process.pid}${extname(opt.out)}`);
// Film frames are converted to 4:2:0 on the GPU, a third of the bytes to move.
// --rgb leaves the conversion to ffmpeg, to check one against the other.
const yuv = mode === "film" && !opt.rgb;
const raw = ["-f", "rawvideo", "-pix_fmt", yuv ? "yuv420p" : "rgba", "-s", `${w}x${h}`, "-framerate", String(fps), "-i", "pipe:0"];
const tail = "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv";
let args;
if (mode === "sheet") {
  const cols = Math.min(Number(opt.cols), times.length);
  args = [...raw, "-vf", `vflip,tile=${cols}x${Math.ceil(times.length / cols)}:padding=8:color=0x333333`, "-frames:v", "1", tmp];
} else {
  args = [
    ...raw,
    ...(opt.audio ? ["-ss", String(from), "-t", String(times.length / fps), "-i", opt.audio] : []),
    "-vf", yuv ? tail : `vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,${tail}`,
    "-c:v", "libx264", "-preset", opt.preset, "-crf", opt.crf, "-profile:v", "high",
    ...(opt.audio ? ["-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "320k", "-ar", "48000"] : []),
    "-movflags", "+faststart", tmp,
  ];
}
const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["pipe", "inherit", "inherit"] });
const ffDone = new Promise((res, rej) => ff.on("exit", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))));
ffDone.catch(() => {});
ff.stdin.on("error", () => {}); // the exit code says what went wrong

const profile = mkdtempSync(join(tmpdir(), "reel-chrome-"));
const browser = await chromium.launchPersistentContext(profile, {
  channel: "chrome",
  headless: true,
  viewport: { width: 640, height: 360 },
  args: ["--use-angle=metal", "--ignore-gpu-blocklist", "--force-color-profile=srgb"],
});
const finish = async () => {
  await browser.close().catch(() => {});
  server.close();
  wss.close();
  rmSync(profile, { recursive: true, force: true });
};
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, async () => {
    ff.kill("SIGKILL");
    await finish();
    rmSync(tmp, { force: true });
    process.exit(130);
  });
}

let failed = null;
try {
  const page = browser.pages()[0] ?? (await browser.newPage());
  page.on("pageerror", (e) => (failed ??= e));
  const said = new Set();
  page.on("console", (m) => {
    const text = m.text();
    // Chrome notes this for every reused readback buffer, which is the point of them.
    if (text.includes("404") || text.includes("READ-usage buffer") || said.has(text)) return;
    said.add(text);
    console.error(`[page] ${text}`);
  });
  let began = Date.now();
  let got = 0;
  wss.on("connection", (ws) => {
    ws.on("message", (data) => {
      got++;
      if (mode === "film" && got % 300 === 0) {
        const s = (Date.now() - began) / 1000;
        console.error(`${got}/${times.length} frames, ${(got / s).toFixed(1)} fps`);
      }
      if (ff.stdin.write(data)) ws.send("ok");
      else ff.stdin.once("drain", () => ws.send("ok"));
    });
  });
  await page.goto(`http://127.0.0.1:${port}/web/index.html?driven`);
  await page.waitForFunction(() => window.reel || window.failed, null, { timeout: 120000 });
  const err = await page.evaluate(() => window.failed);
  if (err) throw new Error(err);
  began = Date.now();
  // An encoder that quits stops taking frames, and the page would wait on it.
  await Promise.race([page.evaluate((job) => window.reel.stream(job), { w, h, times, port, yuv }), ffDone.then(() => new Promise(() => {}))]);
  if (failed) throw failed;
  ff.stdin.end();
  await ffDone;
  renameSync(tmp, opt.out);
  console.error(`${opt.out}: ${times.length} frames in ${((Date.now() - began) / 1000).toFixed(1)} s`);
} catch (e) {
  console.error(String(e?.stack ?? e));
  ff.kill("SIGKILL");
  rmSync(tmp, { force: true });
  process.exitCode = 1;
} finally {
  await finish();
}
