import { BlurFilter, Container, Graphics } from 'pixi.js'
import { look, palette } from '../look.js'

const slats = new Graphics()
const head = new Graphics()
const shadow = new Graphics()
const fingers = new Graphics()
const blur = new BlurFilter({ strength: 14 })
shadow.filters = [blur]

export const layer = new Container()
layer.addChild(slats, head, shadow, fingers)

const wobble = (amount) => (Math.random() - 0.5) * amount

// the slats rattle harder the closer the seeker gets
function drawSlats(W, H, t) {
  slats.clear().rect(0, 0, W, H).fill(0x000000)
  const count = 9
  const left = W * 0.3
  const gap = (W * 0.4) / count
  for (let i = 0; i < count; i++) {
    const dx = wobble(look.seek * W * 0.006) + Math.sin(t * 45 + i * 2) * look.seek * W * 0.002
    const dy = wobble(look.seek * H * 0.006)
    slats.rect(left + i * gap + dx, H * 0.1 + dy, W * 0.012, H * 0.8).fill({ color: palette.slat, alpha: 0.7 + Math.sin(t * 3 + i) * 0.05 })
  }
}

// placeholder for "something in the closet slowly turns its head"
function drawHead(W, H) {
  head.clear()
  if (!look.head) return
  const r = H * 0.16
  const x = W * 0.5
  head.ellipse(x, H * 0.5, r * (0.4 + 0.6 * look.head), r * 1.2).fill({ color: '#2a2230', alpha: 0.9 })
  const eyes = Math.max(0, (look.head - 0.8) * 5)
  head.circle(x - r * 0.35 * look.head, H * 0.46, r * 0.08).fill({ color: '#ffffff', alpha: eyes })
  head.circle(x + r * 0.35 * look.head, H * 0.46, r * 0.08).fill({ color: '#ffffff', alpha: eyes })
}

// taller, wider, darker and sharper as it comes closer
function drawShadow(W, H) {
  const x = W * (0.2 + 0.6 * look.seek)
  const hw = W * 0.08 * (1 + look.seek * 0.7)
  const top = H * (0.3 - look.seek * 0.2)
  const shoulder = top + H * 0.1 * (1 + look.seek * 0.5)
  blur.strength = 14 - look.seek * 8
  shadow.clear().poly([x - hw, H * 0.9, x - hw * 0.5, shoulder, x, top, x + hw * 0.5, shoulder, x + hw, H * 0.9]).fill({ color: 0x000000, alpha: 0.9 })
}

// long pale fingers creep out under the door and curl toward each other
function drawFingers(W, H, t) {
  fingers.clear()
  const k = Math.max(0, (look.seek - 0.15) / 0.85)
  if (!k) return
  const x = W * (0.2 + 0.6 * look.seek)
  const base = H * 0.9
  for (let i = 0; i < 5; i++) {
    const side = 2 - i
    const seg = (H * 0.07 * k) * (1 - Math.abs(side) * 0.1)
    let px = x - side * W * 0.018
    let py = base - H * 0.01
    let a = Math.PI / 2 + side * 0.15
    fingers.moveTo(px, py)
    for (let j = 0; j < 3; j++) {
      a += Math.sign(side) * (0.3 + k * 0.5) + Math.sin(t * 2 + i + j) * 0.12 * k
      px += Math.cos(a) * seg
      py += Math.sin(a) * seg
      fingers.lineTo(px, py)
    }
    fingers.stroke({ width: W * 0.0055, color: '#e6d8cc', cap: 'round', join: 'round' })
  }
}

export function draw(W, H, t) {
  drawSlats(W, H, t)
  drawHead(W, H)
  drawShadow(W, H)
  drawFingers(W, H, t)
}
