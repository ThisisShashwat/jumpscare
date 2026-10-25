import { Graphics } from 'pixi.js'
import { look } from '../look.js'

export const layer = new Graphics()

// placeholder scare: a huge black face with white eyes and a zigzag mouth, then a white flash over it
function face(W, H) {
  const r = H * 0.5 * look.monster
  const cx = W / 2
  const cy = H / 2
  layer.circle(cx, cy, r).fill(0x000000)
  layer.circle(cx - r * 0.35, cy - r * 0.2, r * 0.18).fill(0xffffff)
  layer.circle(cx + r * 0.35, cy - r * 0.2, r * 0.18).fill(0xffffff)
  const mouth = []
  for (let i = 0; i <= 10; i++) mouth.push(cx - r * 0.6 + (i * r * 1.2) / 10, cy + r * (i % 2 ? 0.55 : 0.3))
  layer.poly(mouth).fill(0xffffff)
}

export function draw(W, H) {
  layer.clear()
  if (look.monster) face(W, H)
  if (look.flash) layer.rect(0, 0, W, H).fill({ color: 0xffffff, alpha: look.flash })
}
