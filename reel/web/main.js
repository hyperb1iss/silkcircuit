import { initGL, target } from "./gl.js";
import { Atlas, loadFonts } from "./atlas.js";
import { Cells } from "./cells.js";
import { Wordmark } from "./threads.js";
import { Film } from "./film.js";

const json = async (url, need = true) => {
  const r = await fetch(url);
  if (!r.ok) {
    if (need) throw new Error(`missing ${url}`);
    return null;
  }
  return r.json();
};

async function boot() {
  const canvas = document.getElementById("film");
  const gl = initGL(canvas);
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
  if (/swiftshader|software/i.test(gpu)) console.log(`drawing in software: ${gpu}`);
  await loadFonts();
  const atlas = new Atlas(gl);
  const cells = new Cells(gl, atlas);

  const image = new Image();
  image.src = "assets/wordmark-sdf.png";
  await image.decode();
  const wordmark = new Wordmark(gl, image, await json("assets/wordmark.json"));

  const film = new Film({ gl, atlas, cells, wordmark });
  await film.load(json);

  let screen = null;
  const size = (w, h) => {
    if (screen?.w === w && screen?.h === h) return;
    canvas.width = w;
    canvas.height = h;
    screen = target(gl, w, h);
  };
  const draw = (t) => film.draw(t, screen);

  window.reel = {
    /**
     * Draw every frame and send it. Several frames stay in flight, so a busy
     * GPU costs its own time once instead of a round trip per frame.
     */
    async stream({ w, h, times, port, yuv }) {
      size(w, h);
      const ws = new WebSocket(`ws://127.0.0.1:${port}`);
      ws.binaryType = "arraybuffer";
      await new Promise((ok, bad) => ((ws.onopen = ok), (ws.onerror = bad)));
      let owed = 0;
      let wake = null;
      ws.onmessage = () => {
        owed--;
        wake?.();
      };
      const px = new Uint8Array(w * h * (yuv ? 1.5 : 4));
      const DEPTH = 6;
      const packs = Array.from({ length: DEPTH }, () => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b);
        gl.bufferData(gl.PIXEL_PACK_BUFFER, px.length, gl.STREAM_READ);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
        return b;
      });
      const line = [];
      const ship = async () => {
        const { pack, fence, t } = line.shift();
        for (;;) {
          const s = gl.clientWaitSync(fence, 0, 0);
          if (s === gl.ALREADY_SIGNALED || s === gl.CONDITION_SATISFIED) break;
          if (s === gl.WAIT_FAILED) throw new Error(`the GPU gave up at ${t}`);
          await new Promise((ok) => setTimeout(ok, 1));
        }
        gl.deleteSync(fence);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pack);
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
        const e = gl.getError();
        if (e) throw new Error(`GL error ${e} at ${t}`);
        while (owed > 1) await new Promise((ok) => (wake = ok));
        owed++;
        ws.send(px);
        packs.push(pack);
      };
      for (const t of times) {
        if (!packs.length) await ship();
        const pack = packs.shift();
        draw(t);
        screen.copy(pack, yuv);
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        line.push({ pack, fence, t });
      }
      while (line.length) await ship();
      while (owed > 0) await new Promise((ok) => (wake = ok));
      ws.close();
    },
  };

  if (!location.search.includes("driven")) {
    size(1920, 1080);
    let at = Number(new URLSearchParams(location.search).get("t") ?? 0);
    let last = performance.now();
    let run = true;
    addEventListener("keydown", (e) => {
      if (e.key === " ") run = !run;
      if (e.key === "ArrowRight") at += 1;
      if (e.key === "ArrowLeft") at -= 1;
    });
    const tick = (now) => {
      if (run) at += (now - last) / 1000;
      last = now;
      at = ((at % 60) + 60) % 60;
      draw(at);
      screen.show();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

boot().catch((e) => {
  console.error(e.stack ?? String(e));
  window.failed = e.stack ?? String(e);
});
