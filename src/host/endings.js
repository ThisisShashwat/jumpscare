import gsap from 'gsap'
import { look } from './look.js'
import { cue } from './net.js'
import { quietDrone, stinger } from './audio.js'
import { caption, endCard } from './hud.js'
import { holdSummary, roomFlinched } from './hold.js'
import { results } from './votes.js'

const percent = (part, whole) => (whole ? Math.round((100 * part) / whole) : 0)

function endLines() {
  const s = holdSummary() ?? { phones: 0, releasedCount: 0, minFraction: 0 }
  const letGo = percent(s.releasedCount, s.phones)
  const verdict = roomFlinched() ? `${letGo}% of you let go. She noticed.` : `${100 - letGo}% of you never let go. She let you stay.`
  const votes = ['window', 'hide'].filter((id) => results[id]).map((id) => {
    const r = results[id]
    return `${r.question} ${r.options[r.winner]} (${r.tally[r.winner]} votes). It did not matter.`
  })
  return [verdict, `At the worst moment ${percent(s.minFraction, 1)}% were still holding.`, ...votes]
}

// both endings finish here, same card with the same stats
function showEndCard() {
  const lines = endLines()
  caption('')
  endCard(lines)
  cue('end', { lines })
}

// flinch ending: the full scare. Also bound to the S hotkey.
export function fireScare() {
  stinger()
  cue('scare')
  gsap
    .timeline()
    .set(look, { mode: 'dark' })
    .fromTo(look, { flash: 1 }, { flash: 0, duration: 0.6 }, 0)
    .fromTo(look, { shake: 1, glitch: 1 }, { shake: 0, glitch: 0, duration: 3 }, 0)
    .fromTo(look, { monster: 0.2 }, { monster: 1.3, duration: 0.15, ease: 'power4.out' }, 0)
    .to(look, { monster: 1.5, duration: 2.5, ease: 'none' })
    .to(look, { monster: 0, duration: 0.2 })
}

// brave ending: no loud scare, something in the closet slowly turns its head
function braveEnding() {
  look.mode = 'closet'
  quietDrone()
  cue('phase', 'Something in the closet is turning its head.')
  cue('vibrate', [80])
  caption('Something in the closet is turning its head.')
  gsap.timeline().to(look, { head: 1, duration: 8, ease: 'sine.inOut' }).to({}, { duration: 2 }).call(showEndCard)
}

export function playEnding() {
  if (!roomFlinched()) return braveEnding()
  fireScare()
  gsap.delayedCall(4, showEndCard)
}
