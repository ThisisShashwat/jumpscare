import { app } from './stage.js'
import { look } from './look.js'
import * as day from './art/day.js'
import * as closet from './art/closet.js'
import * as win from './art/window.js'
import * as scare from './art/scare.js'

app.stage.addChild(day.layer, win.layer, closet.layer, scare.layer)

app.ticker.add(() => {
  const { width, height } = app.screen
  const t = performance.now() / 1000
  day.layer.visible = look.mode === 'day'
  win.layer.visible = look.mode === 'window'
  closet.layer.visible = look.mode === 'closet'
  if (day.layer.visible) day.draw(width, height, t)
  if (win.layer.visible) win.draw(width, height, t)
  if (closet.layer.visible) closet.draw(width, height, t)
  scare.draw(width, height)
})
