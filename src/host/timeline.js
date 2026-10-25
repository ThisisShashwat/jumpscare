import gsap from 'gsap'
import { beats } from './beats.js'

const tl = gsap.timeline({ paused: true })
for (const [name, beat] of beats) {
  tl.addLabel(name)
  beat(tl)
}

export const start = () => tl.play()

// fast forward to the next beat, still firing every callback on the way so no state is skipped
export function skip() {
  const next = tl.nextLabel()
  if (next) tl.seek(next, false)
  tl.play()
}
