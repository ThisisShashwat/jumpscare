import { Application } from 'pixi.js'
import { AdvancedBloomFilter, CRTFilter } from 'pixi-filters'
import { look } from './look.js'

export const app = new Application()
await app.init({ resizeTo: window, background: '#000', antialias: true, resolution: devicePixelRatio, autoDensity: true })
document.body.prepend(app.canvas)

const bloom = new AdvancedBloomFilter({ threshold: 0.95, bloomScale: 0.3, blur: 6, quality: 4 })
const crt = new CRTFilter({ curvature: 0, lineWidth: 1.2, lineContrast: 0.05, noise: 0.08, noiseSize: 1.2, vignetting: 0.25, vignettingAlpha: 0.8, vignettingBlur: 0.4 })

app.stage.filterArea = app.screen
app.stage.filters = [bloom, crt]

// the post effects get nastier as dread rises: more grain, scanlines, vignette and glow
app.ticker.add(({ deltaTime }) => {
  crt.time += deltaTime * 0.5
  crt.seed = Math.random()
  crt.noise = 0.08 + look.dread * 0.35
  crt.lineContrast = 0.05 + look.dread * 0.2
  crt.vignetting = 0.25 + look.dread * 0.45
  bloom.threshold = 0.95 - look.dread * 0.4
  bloom.bloomScale = 0.3 + look.dread * 0.6
})
