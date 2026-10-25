import { BlurFilter, Container, Graphics } from 'pixi.js'
import { look, palette } from '../look.js'

const slats = new Graphics()
const head = new Graphics()
const shadow = new Graphics()
shadow.filters = [new BlurFilter({ strength: 14 })]

export const layer = new Container()
layer.addChild(slats, head, shadow)

function drawSlats(W, H, t) {
  slats.clear().rect(0, 0, W, H).fill(0x000000)
  const count = 9
  const left = W * 0.3
  const gap = (W * 0.4) / count
  for (let i = 0; i < count; i++) {
    slats.rect(left + i * gap, H * 0.1, W * 0.012, H * 0.8).fill({ color: palette.slat, alpha: 0.7 + Math.sin(t * 3 + i) * 0.05 })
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

function drawShadow(W, H) {
  const x = W * (0.2 + 0.6 * look.seek)
  shadow.clear().poly([x - W * 0.08, H * 0.9, x - W * 0.04, H * 0.35, x, H * 0.25, x + W * 0.04, H * 0.35, x + W * 0.08, H * 0.9]).fill({ color: 0x000000, alpha: 0.9 })
}

export function draw(W, H, t) {
  drawSlats(W, H, t)
  drawHead(W, H)
  drawShadow(W, H)
}
