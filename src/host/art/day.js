import { Graphics } from 'pixi.js'
import { look, palette } from '../look.js'

export const layer = new Graphics()

function hills(W, H, t, { y, amp, speed, color }) {
  const points = [0, H]
  for (let x = 0; x <= W + 40; x += 40) points.push(x, H * y + Math.sin((x + t * speed) / (W * 0.12)) * H * amp)
  points.push(W + 40, H)
  layer.poly(points).fill(color)
}

function figure(W, H) {
  if (look.figure <= 0) return
  const x = W * 0.68, y = H * 0.7, s = H * 0.3
  layer.rect(x - s * 0.04, y - s, s * 0.08, s).fill({ color: palette.ink, alpha: look.figure })
  layer.circle(x, y - s * 1.04, s * 0.05).fill({ color: palette.ink, alpha: look.figure })
}

function mimi(x, y, s, t) {
  const step = Math.sin(t * 6)
  y -= Math.abs(step) * s * 0.05
  layer
    .moveTo(x - s * 0.08, y).lineTo(x - s * 0.08 + step * s * 0.12, y + s * 0.25)
    .moveTo(x + s * 0.08, y).lineTo(x + s * 0.08 - step * s * 0.12, y + s * 0.25)
    .stroke({ width: s * 0.05, color: palette.skin, cap: 'round' })
  layer.poly([x, y - s * 0.55, x - s * 0.3, y + s * 0.05, x + s * 0.3, y + s * 0.05]).fill(palette.dress)
  layer.circle(x, y - s * 0.7, s * 0.22).fill(palette.skin)
  layer.poly([x, y - s * 0.95, x - s * 0.18, y - s * 1.05, x - s * 0.18, y - s * 0.85]).fill(palette.bow)
  layer.poly([x, y - s * 0.95, x + s * 0.18, y - s * 1.05, x + s * 0.18, y - s * 0.85]).fill(palette.bow)
  layer.circle(x, y - s * 0.95, s * 0.04).fill(palette.bow)
  layer.circle(x - s * 0.07, y - s * 0.72, s * 0.025).fill(palette.ink)
  layer.circle(x + s * 0.07, y - s * 0.72, s * 0.025).fill(palette.ink)
}

export function draw(W, H, t) {
  layer.clear().rect(0, 0, W, H).fill(palette.sky)
  layer.circle(W * 0.8, H * 0.2, H * 0.09).fill(palette.sun)
  hills(W, H, t, { y: 0.55, amp: 0.05, speed: 20, color: palette.far })
  hills(W, H, t, { y: 0.68, amp: 0.04, speed: 50, color: palette.mid })
  hills(W, H, t, { y: 0.8, amp: 0.03, speed: 110, color: palette.near })
  figure(W, H)
  mimi(W * 0.3, H * 0.8, H * 0.22, t)
}
