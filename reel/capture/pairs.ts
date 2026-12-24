// Every text role on every surface it can land on, from the lists the test
// suite gates on and the palettes it reads.

import { readFileSync } from "node:fs"
import { join } from "node:path"
import { Palette } from "./terminal"

const channel = (value: number) => {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const luminance = (rgb: number) =>
  0.2126 * channel((rgb >> 16) & 255) + 0.7152 * channel((rgb >> 8) & 255) + 0.0722 * channel(rgb & 255)

export function contrast(a: number, b: number): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

export function pairs(root: string, variants: string[]) {
  const spec = readFileSync(join(root, "tests/spec/contrast_spec.lua"), "utf8")
  const list = (name: string) => {
    const body = spec.match(new RegExp(`local ${name} = \\{([\\s\\S]*?)\\n\\}`))?.[1]
    if (!body) throw new Error(`no ${name} in contrast_spec.lua`)
    return [...body.replace(/--.*$/gm, "").matchAll(/"([^"]+)"/g)].map((match) => match[1])
  }
  const roles = list("INK_ROLES")
  const surfaces = list("INK_SURFACES")
  return {
    minimum: 4.5,
    variants: Object.fromEntries(
      variants.map((variant) => {
        const palette = new Palette(root, variant)
        const rows = roles.flatMap((role) =>
          surfaces.map((surface) => {
            const [fg, bg] = [palette.need(role), palette.need(surface)]
            return [role, surface, fg, bg, +contrast(fg, bg).toFixed(4)]
          }),
        )
        return [variant, { roles, surfaces, pairs: rows }]
      }),
    ),
  }
}
