import gsap from 'gsap'
import { socket } from './net.js'
import { DOOR_THRESHOLD, HOLD_GRACE_SECONDS } from './config.js'
import { setMeter, show } from './hud.js'

let fraction = 0
let startedAt = 0
let summary = null
let flinched = false
let openDoor = null

socket.on('hold', (f) => (fraction = f))

function watch() {
  setMeter(fraction)
  const elapsed = (performance.now() - startedAt) / 1000
  if (elapsed < HOLD_GRACE_SECONDS || fraction >= DOOR_THRESHOLD) return
  gsap.ticker.remove(watch)
  flinched = true // the room dipped below the threshold, so the door opens early
  openDoor()
}

export function startHold(onDoorOpen) {
  fraction = 0
  summary = null
  flinched = false
  openDoor = onDoorOpen
  startedAt = performance.now()
  socket.emit('hold:start')
  show('meter')
  gsap.ticker.add(watch)
}

export function stopHold() {
  gsap.ticker.remove(watch)
  show('meter', false)
  socket.emit('hold:stop', (s) => (summary = s))
}

export const holdSummary = () => summary
export const roomFlinched = () => flinched
