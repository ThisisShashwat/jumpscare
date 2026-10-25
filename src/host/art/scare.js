import { Graphics } from 'pixi.js'
import { look } from '../look.js'

export const layer = new Graphics()

// stringy hair: thin dark triangles hanging from the top of the head
function hair(cx, cy, rx, ry, color, alpha, step) {
  for (let i = 0; i < 24; i += step) {
    const f = i / 23 - 0.5
    const u = Math.max(-0.95, Math.min(0.95, f * 2.2))
    const x = cx + u * rx
    const top = cy - ry * Math.sqrt(1 - u * u) * 0.95
    const bottom = cy + ry * (0.3 + 0.9 * Math.abs(Math.sin(i * 3.7)))
    const w = rx * (0.015 + 0.02 * Math.abs(Math.sin(i * 2.3)))
    layer.poly([x - w, top, x + w, top, x + Math.sin(i * 5.1) * rx * 0.25, bottom]).fill({ color, alpha })
  }
}

function eye(x, y, rx, ry) {
  layer.ellipse(x, y, rx * 1.5, ry * 1.4).fill({ color: 0x000000, alpha: 0.35 })
  layer.ellipse(x, y, rx, ry).fill(0x000000)
  layer.circle(x + (Math.random() - 0.5) * rx * 0.3, y + ry * 0.1, Math.max(1.5, rx * 0.08)).fill(0xffffff)
}

function teeth(cx, mw, count, shift, edge, dir, gap) {
  for (let i = 0; i < count; i++) {
    const a = Math.max(-1, -1 + (2 * (i + shift)) / count)
    const b = Math.min(1, a + 2 / count)
    const m = (a + b) / 2
    const tip = edge(m) + dir * gap(m) * (0.42 + 0.12 * Math.sin(i * 12.9))
    layer.poly([cx + a * mw, edge(a), cx + b * mw, edge(b), cx + m * mw, tip]).fill(0xf2eee0)
  }
}

function grin(cx, my, mw, md) {
  const up = (tt) => my - md * 0.5 + md * 0.35 * (1 - tt * tt)
  const lo = (tt) => my - md * 0.5 + md * 1.4 * (1 - tt * tt)
  const gap = (tt) => lo(tt) - up(tt)
  const ts = Array.from({ length: 41 }, (_, i) => i / 20 - 1)
  layer.poly([...ts.flatMap((tt) => [cx + tt * mw, up(tt)]), ...[...ts].reverse().flatMap((tt) => [cx + tt * mw, lo(tt)])]).fill(0x050000)
  teeth(cx, mw, 44, 0, up, 1, gap)
  teeth(cx, mw, 44, 0.5, lo, -1, gap)
}

// a huge pale elongated face with hollow eyes and an enormous grin, jittering sideways every frame
function face(W, H) {
  const s = look.monster
  const cx = W / 2 + (Math.random() - 0.5) * 8 * s
  const cy = H / 2
  const rx = W * 0.24 * s
  const ry = H * 0.62 * s
  layer.rect(0, 0, W, H).fill({ color: 0x1a0505, alpha: Math.min(1, s * 2) })
  hair(cx, cy, rx, ry, 0x050505, 1, 1)
  layer.ellipse(cx, cy, rx, ry).fill(0xd8d2cc)
  layer.ellipse(cx - rx * 0.55, cy + ry * 0.12, rx * 0.22, ry * 0.18).fill({ color: 0x000000, alpha: 0.18 })
  layer.ellipse(cx + rx * 0.55, cy + ry * 0.12, rx * 0.22, ry * 0.18).fill({ color: 0x000000, alpha: 0.18 })
  layer.ellipse(cx - rx * 0.05, cy + ry * 0.12, rx * 0.025, ry * 0.03).fill(0x4a3a3a)
  layer.ellipse(cx + rx * 0.05, cy + ry * 0.12, rx * 0.025, ry * 0.03).fill(0x4a3a3a)
  eye(cx - rx * 0.42, cy - ry * 0.2, rx * 0.2, ry * 0.13)
  eye(cx + rx * 0.42, cy - ry * 0.2, rx * 0.2, ry * 0.13)
  grin(cx, cy + ry * 0.38, W * 0.46 * s, ry * 0.34)
  hair(cx, cy, rx, ry, 0x000000, 0.85, 3)
}

export function draw(W, H) {
  layer.clear()
  if (look.monster) face(W, H)
  if (look.flash) layer.rect(0, 0, W, H).fill({ color: 0xffffff, alpha: look.flash })
}
