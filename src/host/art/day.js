import gsap from 'gsap'
import { Graphics } from 'pixi.js'
import { look, palette } from '../look.js'

export const layer = new Graphics()

const FAR = { y: 0.55, amp: 0.05, speed: 20 }
const MID = { y: 0.68, amp: 0.04, speed: 50 }
const NEAR = { y: 0.8, amp: 0.03, speed: 110 }
const TREES = 2
const PETALS = ['#ff8fc7', '#fff07a', '#ffffff']
const WINGS = ['#ff9ad5', '#ffd36b', '#8fd3ff', '#c3a3ff']

const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
const mix = (a, b, k) => gsap.utils.interpolate(a, b, k)
const ramp = (from, to = 1) => gsap.utils.clamp(0, 1, (look.dread - from) / (to - from))

const hillY = (W, H, t, { y, amp, speed }, x) => H * y + Math.sin((x + t * speed) / (W * 0.12)) * H * amp

function hills(W, H, t, hill, color) {
  const points = [0, H]
  for (let x = 0; x <= W + 40; x += 40) points.push(x, hillY(W, H, t, hill, x))
  points.push(W + 40, H)
  layer.poly(points).fill(color)
}

// a point that rides the scrolling hill; u is its fixed place along the hill
function onHill(W, H, t, hill, u) {
  const span = W + 200
  const x = (((u - t * hill.speed) % span) + span) % span - 100
  return [x, hillY(W, H, t, hill, x)]
}

function sun(W, H) {
  const k = ramp(0.3)
  layer.circle(W * 0.8, H * (0.2 + k * 0.06), H * 0.09 * (1 - k * 0.4)).fill(mix(palette.sun, '#d01818', k))
}

function clouds(W, H, t) {
  const color = mix('#ffffff', '#3b2a48', ramp(0, 0.9))
  for (let i = 0; i < 4; i++) {
    const x = ((rnd(i) * W * 1.5 + t * (10 + i * 5)) % (W + 300)) - 150
    const y = H * (0.08 + rnd(i + 9) * 0.22)
    const r = H * (0.04 + rnd(i + 4) * 0.03)
    layer.circle(x, y, r).circle(x + r, y + r * 0.2, r * 0.8).circle(x - r, y + r * 0.2, r * 0.75).circle(x + r * 0.1, y - r * 0.5, r * 0.7).fill(color)
  }
}

function treeBase(W, H, t, i) {
  const [x, y] = onHill(W, H, t, MID, rnd(i + 20) * (W + 200))
  return { x, y, s: H * 0.2 }
}

function trees(W, H, t) {
  for (let i = 0; i < TREES; i++) {
    const { x, y, s } = treeBase(W, H, t, i)
    layer.rect(x - s * 0.04, y - s, s * 0.08, s).fill(mix('#8a5a3c', '#1a1014', look.dread))
    layer.circle(x, y - s * 1.15, s * 0.35).circle(x - s * 0.25, y - s * 0.95, s * 0.27).circle(x + s * 0.25, y - s * 0.95, s * 0.27).fill(mix('#6fcf8f', '#0f1a1a', look.dread))
  }
}

function flowers(W, H, t) {
  const wilt = ramp(0.1, 0.8)
  for (let i = 0; i < 16; i++) {
    const down = rnd(i + 30) * H * 0.12
    const [x, ground] = onHill(W, H, t, NEAR, rnd(i) * (W + 200))
    const y = ground + H * 0.01 + down
    const s = H * (0.02 + down / H * 0.15)
    const hx = x + wilt * s * 1.4 + Math.sin(t * 2 + i) * s * 0.15
    const hy = y - s * (2.4 - wilt * 1.6)
    layer.moveTo(x, y).quadraticCurveTo(x, hy + s, hx, hy).stroke({ width: s * 0.15, color: mix('#4aa860', '#0d1a14', wilt) })
    for (let p = 0; p < 5; p++) layer.circle(hx + Math.cos(p * 1.257) * s * 0.45, hy + Math.sin(p * 1.257) * s * 0.45, s * 0.4)
    layer.fill(mix(PETALS[i % 3], '#2a1a2a', wilt))
    layer.circle(hx, hy, s * 0.3).fill(mix('#ffd24a', '#120a10', wilt))
  }
}

function eye(x, y, r, i, t) {
  const c = ((t + rnd(i + 50) * 20) / (2.5 + rnd(i + 70) * 4)) % 1
  const lid = c < 0.7 ? Math.min(1, c * 25, (0.7 - c) * 25) : 0
  if (lid <= 0) return
  layer.ellipse(x, y, r * 4, r * 2.4).fill({ color: palette.ink, alpha: lid * 0.6 })
  layer.ellipse(x - r * 1.3, y, r, r * lid).ellipse(x + r * 1.3, y, r, r * lid).fill({ color: '#ffffff', alpha: lid })
}

// kind 0 hides in the far hill, kind 1 in the tree canopies; more of them as dread rises
function eyes(W, H, t, kind) {
  const n = Math.ceil(ramp(0.25) * 12)
  for (let i = kind; i < n; i += 2) {
    if (kind === 0) {
      const [x, y] = onHill(W, H, t, FAR, rnd(i + 100) * (W + 200))
      eye(x, y + H * (0.03 + rnd(i + 110) * 0.06), H * 0.008, i, t)
    } else {
      const { x, y, s } = treeBase(W, H, t, (i >> 1) % TREES)
      eye(x + (rnd(i + 120) - 0.5) * s * 0.5, y - s * (0.95 + rnd(i + 130) * 0.3), H * 0.01, i, t)
    }
  }
}

function figure(W, H) {
  if (look.figure <= 0) return
  const x = W * 0.68, y = H * 0.7, s = H * 0.3
  layer.rect(x - s * 0.04, y - s, s * 0.08, s).fill({ color: palette.ink, alpha: look.figure })
  layer.circle(x, y - s * 1.04, s * 0.05).fill({ color: palette.ink, alpha: look.figure })
}

// her shadow stretches long and thin as dread passes 0.6
function shadow(x, y, s) {
  const k = ramp(0.6)
  const len = s * 3.4 * k
  const gy = y + s * 0.27
  layer.ellipse(x - len / 2, gy, s * 0.2 + len / 2, s * 0.035).fill({ color: 0x000000, alpha: 0.25 + k * 0.35 })
  if (k > 0) layer.circle(x - len, gy - s * 0.01, s * 0.07 * k).fill({ color: 0x000000, alpha: 0.6 })
}

function mouth(x, y, s) {
  const flat = ramp(0.6, 0.8), open = ramp(0.8)
  const w = s * 0.09
  layer.moveTo(x - w, y).quadraticCurveTo(x, y + s * 0.08 * (1 - flat), x + w, y).stroke({ width: s * 0.02, color: palette.ink, cap: 'round' })
  if (open > 0) layer.ellipse(x, y + s * 0.02 * open, w * (0.5 + open * 0.5), s * 0.1 * open).fill(0x0a0508)
}

function mimi(x, y, s, t) {
  const stiff = ramp(0.6)
  const skin = mix(palette.skin, '#76606a', ramp(0.3)) // keeps her face under the bloom threshold
  const step = mix(Math.sin(t * 6), Math.sign(Math.sin(t * 2.5)) * 0.6, stiff)
  shadow(x, y, s)
  y -= Math.abs(Math.sin(t * 6)) * s * 0.05 * (1 - stiff)
  layer
    .moveTo(x - s * 0.08, y).lineTo(x - s * 0.08 + step * s * 0.12, y + s * 0.25)
    .moveTo(x + s * 0.08, y).lineTo(x + s * 0.08 - step * s * 0.12, y + s * 0.25)
    .stroke({ width: s * 0.05, color: skin, cap: 'round' })
  layer.poly([x, y - s * 0.55, x - s * 0.3, y + s * 0.05, x + s * 0.3, y + s * 0.05]).fill(palette.dress)
  layer.circle(x, y - s * 0.7, s * 0.22).fill(skin)
  layer.poly([x, y - s * 0.95, x - s * 0.18, y - s * 1.05, x - s * 0.18, y - s * 0.85]).fill(palette.bow)
  layer.poly([x, y - s * 0.95, x + s * 0.18, y - s * 1.05, x + s * 0.18, y - s * 0.85]).fill(palette.bow)
  layer.circle(x, y - s * 0.95, s * 0.04).fill(palette.bow)
  layer.circle(x - s * 0.07, y - s * 0.72, s * 0.025).fill(palette.ink)
  layer.circle(x + s * 0.07, y - s * 0.72, s * 0.025).fill(palette.ink)
  mouth(x, y - s * 0.62, s)
}

// a small gesture right after the room votes: look.act names it, look.actT runs 0 to 1, k is its up and down envelope
const flower = (x, y, r) => {
  for (let p = 0; p < 5; p++) layer.circle(x + Math.cos(p * 1.257) * r, y + Math.sin(p * 1.257) * r, r * 0.8)
  layer.fill('#ff8fc7')
  layer.circle(x, y, r * 0.6).fill('#ffd24a')
}
const stone = (x, y, r) => layer.ellipse(x, y, r * 1.3, r).fill('#8a8794')
const cupcake = (x, y, r) => {
  layer.rect(x - r, y, r * 2, r * 1.1).fill('#c98b5a')
  layer.circle(x, y, r * 1.1).fill('#ff9ad5')
}
const cookie = (x, y, r) => {
  layer.circle(x, y, r * 1.2).fill('#d9a066')
  layer.circle(x - r * 0.4, y - r * 0.2, r * 0.18).circle(x + r * 0.3, y + r * 0.3, r * 0.18).fill('#4a2c1a')
}

function limb({ x, y, s, skin }, hx, hy) {
  layer.moveTo(x + s * 0.16, y - s * 0.4).lineTo(hx, hy).stroke({ width: s * 0.05, color: skin, cap: 'round' })
  layer.circle(hx, hy, s * 0.045).fill(skin)
  return [hx, hy]
}

const wave = (c, amp) => limb(c, c.x + c.s * 0.42 + Math.sin(c.t * 14) * c.s * amp * c.k, c.y - c.s * (0.5 + 0.45 * c.k))

function bubble({ x, y, s, k }) {
  const bx = x + s * 0.62, by = y - s * 1.4
  layer.ellipse(bx, by, s * 0.2, s * 0.15).fill({ color: '#f4eef8', alpha: k })
  layer.rect(bx - s * 0.02, by - s * 0.08, s * 0.04, s * 0.09).circle(bx, by + s * 0.07, s * 0.025).fill({ color: palette.ink, alpha: k })
}

function lift(c, item) {
  const [hx, hy] = limb(c, c.x + c.s * 0.34, c.y - c.s * (0.45 + 0.5 * c.k))
  item(hx, hy - c.s * 0.1, c.s * 0.07 * (0.5 + 0.5 * c.k))
}

function eat(c, item) {
  const [hx, hy] = limb(c, c.x + c.s * (0.1 + 0.22 * (1 - c.k)), c.y - c.s * (0.58 + 0.2 * (1 - c.k)))
  item(hx, hy, c.s * 0.06)
}

function notes({ x, y, s, t, k }) {
  for (let i = 0; i < 3; i++) {
    const nx = x + s * (0.3 + i * 0.16) + Math.sin(t * 3 + i) * s * 0.05
    const ny = y - s * (1.1 + look.actT * 0.7 + i * 0.12)
    layer.ellipse(nx, ny, s * 0.04, s * 0.03).fill({ color: palette.ink, alpha: k })
    layer.moveTo(nx + s * 0.035, ny).lineTo(nx + s * 0.035, ny - s * 0.14).lineTo(nx + s * 0.09, ny - s * 0.1).stroke({ width: s * 0.015, color: palette.ink, alpha: k })
  }
}

const ACTS = {
  hi: (c) => { wave(c, 0.06); bubble(c) },
  wave: (c) => wave(c, 0.12),
  flower: (c) => lift(c, flower),
  stone: (c) => lift(c, stone),
  cupcake: (c) => eat(c, cupcake),
  cookie: (c) => eat(c, cookie),
  hum: notes,
}

function act(x, y, s, t) {
  if (!ACTS[look.act]) return
  ACTS[look.act]({ x, y, s, t, k: Math.sin(look.actT * Math.PI), skin: mix(palette.skin, '#76606a', ramp(0.3)) })
}

// pretty butterflies around Mimi turn into dark, twitchy moths
function butterflies(x, y, s, t) {
  const moth = ramp(0.2, 0.7)
  for (let i = 0; i < 4; i++) {
    const a = t * (0.8 + i * 0.2) + i * 1.7
    const jitter = moth * s * 0.04
    const bx = x + Math.cos(a) * s * (0.55 + i * 0.12) + (Math.random() - 0.5) * jitter
    const by = y - s * (0.5 + i * 0.12) + Math.sin(a * 1.7) * s * 0.25 + (Math.random() - 0.5) * jitter
    const w = s * (0.07 + moth * 0.04)
    const open = 0.2 + Math.abs(Math.sin(t * (12 + moth * 10) + i * 2)) * 0.8
    layer.ellipse(bx - w * open * 0.6, by, w * open, w * 1.2).ellipse(bx + w * open * 0.6, by, w * open, w * 1.2).fill(mix(WINGS[i], '#120818', moth))
    layer.rect(bx - w * 0.08, by - w * 0.6, w * 0.16, w * 1.2).fill(palette.ink)
  }
}

function crows(W, H, t) {
  const n = Math.ceil(ramp(0.4) * 5)
  for (let i = 0; i < n; i++) {
    const run = ((rnd(i + 7) * W + t * (140 + rnd(i + 5) * 120)) % (W + 200)) - 100
    const x = i % 2 ? run : W - run
    const y = H * (0.08 + rnd(i + 3) * 0.3) + Math.sin(t * 1.5 + i) * H * 0.02
    const w = H * (0.025 + rnd(i + 2) * 0.015)
    const f = Math.sin(t * 9 + i * 2)
    layer.poly([x - w, y - f * w * 0.6, x - w * 0.4, y - f * w * 0.2 - w * 0.15, x, y, x + w * 0.4, y - f * w * 0.2 - w * 0.15, x + w, y - f * w * 0.6, x, y + w * 0.25]).fill(0x050308)
  }
}

// rare, very quick white flash of the whole screen
function flicker(W, H, t) {
  if (look.dread < 0.4 || rnd(Math.floor(t * 8)) < 1 - (0.004 + ramp(0.4) * 0.016)) return
  layer.rect(0, 0, W, H).fill({ color: '#ffffff', alpha: 0.4 })
}

export function draw(W, H, t) {
  layer.clear().rect(0, 0, W, H).fill(palette.sky)
  sun(W, H)
  clouds(W, H, t)
  hills(W, H, t, FAR, palette.far)
  eyes(W, H, t, 0)
  hills(W, H, t, MID, palette.mid)
  trees(W, H, t)
  eyes(W, H, t, 1)
  hills(W, H, t, NEAR, palette.near)
  flowers(W, H, t)
  figure(W, H)
  mimi(W * 0.3, H * 0.8, H * 0.22, t)
  act(W * 0.3, H * 0.8, H * 0.22, t)
  butterflies(W * 0.3, H * 0.8, H * 0.22, t)
  crows(W, H, t)
  flicker(W, H, t)
}
