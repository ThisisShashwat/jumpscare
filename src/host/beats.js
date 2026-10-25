import gsap from 'gsap'
import { look } from './look.js'
import { cue } from './net.js'
import { caption } from './hud.js'
import { HOLD_CAP_SECONDS, VOTE_SECONDS } from './config.js'
import { hideLobby } from './lobby.js'
import { heartbeat, startMusic, stopMusic, swell, whisper } from './audio.js'
import { closeVote, hideBars, openVote, winnerOf } from './votes.js'
import { startHold, stopHold } from './hold.js'
import { playEnding } from './endings.js'

const say = (text) => {
  caption(text)
  cue('phase', text)
}
const wait = (tl, seconds) => tl.to({}, { duration: seconds })
const glitchPulse = (amount) => gsap.fromTo(look, { glitch: amount }, { glitch: 0, duration: 0.5 })

const lobby = (tl) => {
  tl.call(hideLobby)
  wait(tl, 0.5)
}

const intro = (tl) => {
  tl.call(() => {
    look.mode = 'day'
    startMusic()
    say('Hi! I am Mimi. Will you be my friend?')
  })
  wait(tl, 5)
}

// Mimi talks, one caption per line, while dread creeps from one value to the other.
// The higher the dread, the more likely a line lands with a glitch.
const walk = (lines, [from, to], each = 4) => (tl) => {
  lines.forEach((line, i) => {
    tl.call(() => {
      say(line)
      if (Math.random() < look.dread) glitchPulse(look.dread)
    })
    tl.to(look, { dread: from + ((to - from) * (i + 1)) / lines.length, duration: each, ease: 'none' })
  })
}

const chosen = (options, id) => `The room chose: ${options[winnerOf(id)]}`

// Mimi does the winning option for a moment. Votes without an entry here just show the caption.
const ACT_FOR = { pick: ['flower', 'stone'], friend: ['hi', 'wave'], snack: ['cupcake', 'cookie'], song: ['hum', 'hum'] }
const act = (id) => {
  const name = ACT_FOR[id]?.[winnerOf(id)]
  if (!name) return
  look.act = name
  gsap.fromTo(look, { actT: 0 }, { actT: 1, duration: 2.4, ease: 'none', onComplete: () => (look.act = '') })
}

const vote = (id, question, options, dread, result = chosen) => (tl) => {
  tl.call(() => {
    say(question)
    openVote(id, question, options, VOTE_SECONDS)
  })
  tl.to(look, { dread, duration: VOTE_SECONDS, ease: 'none' })
  tl.call(closeVote)
  wait(tl, 1) // the server answer normally lands within this second, otherwise option 0 is used
  tl.call(() => {
    say(result(options, id))
    act(id)
  })
  wait(tl, 2.5)
  tl.call(hideBars)
}

// A tall figure shows up far behind Mimi, then is gone. Nothing happens. The room exhales.
const fakeout = (tl) => {
  tl.call(() => {
    say('Wait... did you see that?')
    glitchPulse(0.5)
  })
  tl.to(look, { figure: 0.9, duration: 1 })
  wait(tl, 2)
  tl.to(look, { figure: 0, duration: 0.4 })
  tl.call(say, ['Hehe. Just the wind.'])
  wait(tl, 3)
}

// Cut to the window: Mimi turns her face toward the room while the figure outside walks up to the glass.
// From here votes are still collected and phones still say "vote counted", but nothing listens.
const betrayal = (tl) => {
  tl.call(() => {
    say(winnerOf('window') === 1 ? 'No? ...She looks anyway.' : 'Mimi looks outside.')
    Object.assign(look, { mode: 'window', turn: 0, approach: 0, figure: 1 })
    swell(10)
  })
  tl.to(look, { turn: 1, duration: 3, ease: 'sine.inOut' })
  tl.to(look, { approach: 1, shake: 0.5, duration: 6, ease: 'power2.in' })
  tl.call(() => {
    Object.assign(look, { mode: 'dark', figure: 0, shake: 0, turn: 0, approach: 0 })
    say('')
  })
  wait(tl, 1.2)
}

const hide = (tl) => {
  tl.call(() => say('Hide with me!'))
  wait(tl, 2)
  tl.call(() => {
    look.mode = 'closet'
    look.seek = 0
    say('Shh. Stay very still.')
  })
  tl.to(look, { dread: 0.85, duration: 3, ease: 'none' })
}

// The seeker whispers on its own clock so an early door cannot replay them all at once.
const whispers = ['Ready or not', 'Here I come', 'I can see you']
let whisperCalls = []
const startWhispers = () => (whisperCalls = whispers.map((text, i) => gsap.delayedCall(3 + i * 7, whisper, [text])))
const stopWhispers = () => whisperCalls.forEach((call) => call.kill())

// The seeker's shadow crosses the slats for at most HOLD_CAP_SECONDS. If the room dips below
// DOOR_THRESHOLD the watcher in hold.js jumps the timeline to hold-end early.
const hold = (tl) => {
  tl.call(() => {
    say('Hold the button. Do not let go.')
    heartbeat(true)
    cue('heartbeat', true)
  })
  tl.call(startHold, [() => tl.seek('hold-end', false)])
  tl.call(startWhispers)
  tl.to(look, { seek: 1, shake: 0.15, duration: HOLD_CAP_SECONDS, ease: 'none' })
  tl.addLabel('hold-end')
  tl.call(() => {
    stopHold()
    stopWhispers()
  })
}

const silence = (tl) => {
  tl.call(() => {
    Object.assign(look, { mode: 'dark', shake: 0 })
    stopMusic()
    heartbeat(false)
    cue('heartbeat', false)
    say('')
  })
  wait(tl, 3)
}

const ending = (tl) => {
  tl.call(playEnding)
}

// The whole show as a flat list, about 3 and a half minutes with the hold at its full cap.
// Reorder, add or delete lines to edit it.
export const beats = [
  ['lobby', lobby],
  ['intro', intro],
  ['walk-1', walk(['It is such a lovely day!', 'Thank you for walking with me.', 'I always feel like someone is with me.', 'Oh! That is you. Hi!'], [0, 0.07])],
  ['vote-path', vote('path', 'Where should Mimi walk?', ['The meadow', 'The forest'], 0.1)],
  ['walk-2', walk(['The flowers are humming today.', 'My mom says I talk to myself.', 'But I am not alone, am I?', 'Pinky promise you will stay.'], [0.1, 0.18])],
  ['vote-pick', vote('pick', 'What should she pick up?', ['A flower', 'A stone'], 0.2)],
  ['walk-3', walk(['I am keeping this one forever.', 'Look, the clouds are following us.', 'They always follow when I am happy.'], [0.2, 0.27])],
  ['vote-friend', vote('friend', 'Who is that over there?', ['Say hi', 'Wave'], 0.3)],
  ['fakeout', fakeout],
  ['walk-4', walk(['Silly me. Just the wind.', 'The birds are so quiet today.', 'Why are the birds so quiet?', 'Let us not wake anything up.'], [0.32, 0.45])],
  ['vote-snack', vote('snack', 'What should we snack on?', ['Cupcake', 'Cookie'], 0.5)],
  ['walk-5', walk(['Yum! You have good taste.', 'Mom says never take sweets from strangers.', 'But you are my best friend.', 'Best friends never leave.'], [0.5, 0.62])],
  ['vote-song', vote('song', 'Pick a song to hum.', ['The happy one', 'The slow one'], 0.65)],
  ['walk-6', walk(['I love this song. Do you?', 'I never learned the last part.', 'Is it getting dark already?', 'Something is watching us. Isn\'t it?'], [0.65, 0.78])],
  ['vote-window', vote('window', 'Should Mimi look out the window?', ['Yes', 'No'], 0.8)],
  ['betrayal', betrayal],
  ['vote-hide', vote('hide', 'Where should we hide?', ['The closet', 'Under the bed', 'The shed'], 0.82, () => 'Mimi hides in the closet anyway.')],
  ['hide', hide],
  ['hold', hold],
  ['silence', silence],
  ['ending', ending],
]
