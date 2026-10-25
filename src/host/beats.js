import { look } from './look.js'
import { cue } from './net.js'
import { caption } from './hud.js'
import { HOLD_CAP_SECONDS, VOTE_SECONDS } from './config.js'
import { hideLobby } from './lobby.js'
import { startMusic, stopMusic } from './audio.js'
import { closeVote, hideBars, openVote, winnerOf } from './votes.js'
import { startHold, stopHold } from './hold.js'
import { playEnding } from './endings.js'

// Each beat appends itself to the master timeline. All content here is placeholder.
const say = (text) => {
  caption(text)
  cue('phase', text)
}
const wait = (tl, seconds) => tl.to({}, { duration: seconds })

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

const vote = (id, question, options, dread) => (tl) => {
  tl.call(() => {
    say(question)
    openVote(id, question, options, VOTE_SECONDS)
  })
  tl.to(look, { dread, duration: VOTE_SECONDS, ease: 'none' })
  tl.call(closeVote)
  wait(tl, 1) // the server answer normally lands within this second, otherwise option 0 is used
  tl.call(() => say(`The room chose: ${options[winnerOf(id)]}`))
  wait(tl, 2.5)
  tl.call(hideBars)
}

const betrayal = (tl) => {
  tl.call(() => say('Mimi looks out the window anyway.'))
  wait(tl, 4)
}

const hide = (tl) => {
  tl.call(() => say('Hide with me!'))
  wait(tl, 3)
  tl.call(() => {
    look.mode = 'closet'
    look.seek = 0
    say('Shh. Stay very still.')
  })
  tl.to(look, { dread: 0.8, duration: 4, ease: 'none' })
}

// The seeker's shadow crosses the slats for at most HOLD_CAP_SECONDS. If the room dips below
// DOOR_THRESHOLD the watcher in hold.js jumps the timeline to hold-end early.
const hold = (tl) => {
  tl.call(() => say('Hold the button. Do not let go.'))
  tl.call(startHold, [() => tl.seek('hold-end', false)])
  tl.to(look, { seek: 1, duration: HOLD_CAP_SECONDS, ease: 'none' })
  tl.addLabel('hold-end')
  tl.call(stopHold)
}

const silence = (tl) => {
  tl.call(() => {
    look.mode = 'dark'
    stopMusic()
    say('')
  })
  wait(tl, 3)
}

const ending = (tl) => {
  tl.call(playEnding)
}

// The whole show as a flat list. Reorder, add or delete lines to edit it.
export const beats = [
  ['lobby', lobby],
  ['intro', intro],
  ['vote-path', vote('path', 'Where should Mimi walk?', ['The meadow', 'The forest'], 0.15)],
  ['vote-pick', vote('pick', 'What should she pick up?', ['A flower', 'A stone'], 0.25)],
  ['vote-friend', vote('friend', 'Who is that over there?', ['Say hi', 'Wave'], 0.35)],
  ['vote-window', vote('window', 'Should Mimi look out the window?', ['Yes', 'No'], 0.5)],
  ['betrayal', betrayal],
  ['hide', hide],
  ['hold', hold],
  ['silence', silence],
  ['ending', ending],
]
