import gsap from 'gsap'
import { beats } from './beats.js'

// follow the wall clock even if the browser throttles frames (hidden tab, slow machine): the show never stalls
gsap.ticker.lagSmoothing(0)

const tl = gsap.timeline({ paused: true })
for (const [name, beat] of beats) {
  tl.addLabel(name)
  beat(tl)
}

let started = false

// play() on a finished timeline would replay the whole show, so only ever start once
export function start() {
  if (started) return
  started = true
  tl.play()
}

// fast forward to the next beat, still firing every callback on the way so no state is skipped
export function skip() {
  const next = tl.nextLabel()
  if (!next) return
  started = true
  tl.seek(next, false)
  tl.play()
}
