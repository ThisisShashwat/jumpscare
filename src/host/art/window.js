import { Graphics } from 'pixi.js'
import { look, palette } from '../look.js'

export const layer = new Graphics()

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const WALL = 0x0e0a12
const SIL = 0x0a0710

function hills(x0, x1, W, H, t, { y, amp, speed, color }) {
  const points = [x0, H * 0.84]
  for (let x = x0; x <= x1 + 40; x += 40) points.push(Math.min(x, x1), H * y + Math.sin((x + t * speed) / (W * 0.12)) * H * amp)
  points.push(x1, H * 0.84)
  layer.poly(points).fill(color)
}

function outside(x0, x1, W, H, t) {
  layer.rect(x0, H * 0.06, x1 - x0, H * 0.78).fill(palette.sky)
  hills(x0, x1, W, H, t, { y: 0.5, amp: 0.04, speed: 8, color: palette.far })
  hills(x0, x1, W, H, t, { y: 0.62, amp: 0.035, speed: 20, color: palette.mid })
  layer.rect(x0, H * 0.74, x1 - x0, H * 0.1).fill(palette.near)
  layer.rect(x0, H * 0.06, x1 - x0, H * 0.78).fill({ color: 0x1a0f2a, alpha: 0.45 })
}

function figure(W, H, t) {
  const a = look.figure
  if (a <= 0) return
  const p = look.approach
  const s = H * (0.3 + 0.55 * p)
  const x = W * (0.66 - 0.16 * p)
  const y = H * (0.66 + 0.34 * p) + (p > 0.5 ? Math.sin(t * 1.7) * H * 0.015 * (p - 0.5) * 2 : 0)
  const w = s * (0.08 + 0.06 * p)
  const sway = Math.sin(t * 0.8) * s * 0.03
  layer.rect(x - w / 2, y - s, w, s).fill({ color: palette.ink, alpha: a })
  layer
    .moveTo(x - w / 2, y - s * 0.92).lineTo(x - w / 2 - s * (0.03 + 0.1 * p) + sway, y - s * 0.92 + s * (0.55 + 0.4 * p))
    .moveTo(x + w / 2, y - s * 0.92).lineTo(x + w / 2 + s * (0.03 + 0.1 * p) + sway, y - s * 0.92 + s * (0.55 + 0.4 * p))
    .stroke({ width: s * 0.03, color: palette.ink, alpha: a, cap: 'round' })
  const hr = s * 0.05 * (1 + 0.6 * p)
  layer.circle(x, y - s * 1.04, hr).fill({ color: palette.ink, alpha: a })
  layer.ellipse(x, y - s * 1.04, hr * 0.85, hr * 1.2).fill({ color: 0xe6e0e4, alpha: a * clamp01((p - 0.4) * 2.5) })
}

function walls(x0, x1, W, H) {
  layer.rect(0, 0, W, H * 0.06).fill(WALL)
  layer.rect(0, H * 0.84, W, H * 0.16).fill(WALL)
  layer.rect(0, 0, x0, H).fill(WALL)
  layer.rect(x1, 0, W - x1, H).fill(WALL)
}

function frame(x0, x1, W, H) {
  const bar = W * 0.012
  layer.rect(x0, H * 0.06, x1 - x0, H * 0.78).stroke({ width: bar * 1.6, color: 0x1a1118, alignment: 1 })
  layer.rect((x0 + x1) / 2 - bar / 2, H * 0.06, bar, H * 0.78).fill(0x1a1118)
  layer.rect(x0, H * 0.45 - bar / 2, x1 - x0, bar).fill(0x1a1118)
  layer.rect(x0 - W * 0.02, H * 0.84, x1 - x0 + W * 0.04, H * 0.025).fill(0x2d2230)
}

function curtain(x, dir, W, H, t) {
  const w = W * 0.07
  const points = [x, 0]
  for (let y = 0; y <= H * 0.9; y += H * 0.05) points.push(x + dir * (w + Math.sin(t * 0.9 + y / H * 3) * W * 0.012 * (y / H)), y)
  points.push(x, H * 0.9)
  layer.poly(points).fill(0x2a1226)
  layer.moveTo(x + dir * w * 0.4, 0).lineTo(x + dir * w * 0.45 + Math.sin(t * 0.9) * W * 0.004, H * 0.9).stroke({ width: W * 0.003, color: 0x3d1c37 })
}

function mimi(W, H, t) {
  const r = H * 0.12
  const x = W * 0.27 + Math.sin(t * 0.8) * r * 0.02
  const y = H * 0.66
  const k = look.turn
  layer.ellipse(x, H * 0.98, H * 0.26, H * 0.2).fill(SIL)
  layer.rect(x - r * 0.3, y + r * 0.7, r * 0.6, r * 0.5).fill(SIL)
  layer.circle(x, y, r).fill(SIL)
  layer.rect(x - r, y, r * 0.35, r * 1.5).fill(SIL)
  layer.rect(x + r * 0.65, y, r * 0.35, r * 1.5).fill(SIL)
  layer.poly([x, y - r, x - r * 0.9, y - r * 1.35, x - r * 0.9, y - r * 0.7]).fill(0x3b0f26)
  layer.poly([x, y - r, x + r * 0.9, y - r * 1.35, x + r * 0.9, y - r * 0.7]).fill(0x3b0f26)
  layer.circle(x, y - r, r * 0.14).fill(0x3b0f26)
  if (k > 0.1) face(x, y, r, k)
}

function face(x, y, r, k) {
  const fx = x + r * 0.6 * (1 - k)
  const frx = r * 0.85 * Math.min(1, k * 1.3)
  layer.ellipse(fx, y + r * 0.08, frx, r * 0.92).fill(0xe8e2ea)
  layer.ellipse(x, y - r * 0.7, r, r * 0.5).fill(SIL)
  const eyes = clamp01((k - 0.5) * 4)
  const off = frx * 0.4
  layer.ellipse(fx - off, y + r * 0.05, r * 0.14 * k, r * 0.2).fill({ color: 0x000000, alpha: eyes })
  layer.ellipse(fx + off, y + r * 0.05, r * 0.14 * k, r * 0.2).fill({ color: 0x000000, alpha: eyes })
  const smile = clamp01((k - 0.8) * 5)
  layer
    .moveTo(fx - frx * 0.6, y + r * 0.45).quadraticCurveTo(fx, y + r * 0.8, fx + frx * 0.6, y + r * 0.45)
    .stroke({ width: Math.max(2, r * 0.03), color: 0x000000, alpha: smile })
}

export function draw(W, H, t) {
  const x0 = W * 0.12
  const x1 = W * 0.88
  layer.clear().rect(0, 0, W, H).fill(WALL)
  outside(x0, x1, W, H, t)
  figure(W, H, t)
  walls(x0, x1, W, H)
  frame(x0, x1, W, H)
  curtain(x0 - W * 0.04, 1, W, H, t)
  curtain(x1 + W * 0.04, -1, W, H, t + 2)
  mimi(W, H, t)
}
