import { Application } from 'pixi.js'
import { AdvancedBloomFilter, CRTFilter, GlitchFilter } from 'pixi-filters'
import { look } from './look.js'

export const app = new Application()
await app.init({ resizeTo: window, background: '#000', antialias: true, resolution: devicePixelRatio, autoDensity: true })
document.body.prepend(app.canvas)

const bloom = new AdvancedBloomFilter({ threshold: 0.95, bloomScale: 0.3, blur: 6, quality: 4 })
const crt = new CRTFilter({ curvature: 0, lineWidth: 1.2, lineContrast: 0.05, noise: 0.08, noiseSize: 1.2, vignetting: 0.25, vignettingAlpha: 0.8, vignettingBlur: 0.4 })
const glitch = new GlitchFilter({ slices: 8, offset: 0, fillMode: 2, average: false })
glitch.enabled = false

app.stage.filterArea = app.screen
app.stage.filters = [bloom, crt, glitch]

// the post effects get nastier as dread rises: more grain, scanlines, vignette and glow
app.ticker.add(({ deltaTime }) => {
  crt.time += deltaTime * 0.5
  crt.seed = Math.random()
  crt.noise = 0.08 + look.dread * 0.35
  crt.lineContrast = 0.05 + look.dread * 0.2
  crt.vignetting = 0.25 + look.dread * 0.45
  bloom.threshold = 0.95 - look.dread * 0.4
  bloom.bloomScale = 0.3 + look.dread * 0.6

  // zoom in just enough that the shake never exposes the black background at the edges
  const { width, height } = app.screen
  const shake = look.shake * 24
  app.stage.pivot.set(width / 2, height / 2)
  app.stage.scale.set(1 + (shake * 2) / Math.min(width, height))
  app.stage.position.set(width / 2 + (Math.random() - 0.5) * 2 * shake, height / 2 + (Math.random() - 0.5) * 2 * shake)

  glitch.enabled = look.glitch > 0
  if (glitch.enabled) {
    glitch.offset = look.glitch * 120
    glitch.seed = Math.random()
    if (Math.random() < 0.3) glitch.refresh()
  }
})
