import { look } from './look.js'
import { cue } from './net.js'
import { caption } from './hud.js'
import { HOLD_CAP_SECONDS, VOTE_SECONDS } from './config.js'
import { hideLobby } from './lobby.js'
import { startMusic, stopMusic } from './audio.js'
import { closeVote, hideBars, openVote, winnerOf } from './votes.js'
import { startHold, stopHold } from './hold.js'
import { playEnding } from './endings.js'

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
  wait(tl, 7)
}

// Mimi talks, one caption per line, while dread creeps from one value to the other.
const walk = (lines, [from, to], each = 7) => (tl) => {
  lines.forEach((line, i) => {
    tl.call(say, [line])
    tl.to(look, { dread: from + ((to - from) * (i + 1)) / lines.length, duration: each, ease: 'none' })
  })
}

const chosen = (options, id) => `The room chose: ${options[winnerOf(id)]}`

const vote = (id, question, options, dread, result = chosen) => (tl) => {
  tl.call(() => {
    say(question)
    openVote(id, question, options, VOTE_SECONDS)
  })
  tl.to(look, { dread, duration: VOTE_SECONDS, ease: 'none' })
  tl.call(closeVote)
  wait(tl, 1) // the server answer normally lands within this second, otherwise option 0 is used
  tl.call(() => say(result(options, id)))
  wait(tl, 2.5)
  tl.call(hideBars)
}

// A tall figure shows up far behind Mimi, then is gone. Nothing happens. The room exhales.
const fakeout = (tl) => {
  tl.call(say, ['Wait... did you see that?'])
  tl.to(look, { figure: 0.9, duration: 1.5 })
  wait(tl, 2.5)
  tl.to(look, { figure: 0, duration: 0.6 })
  tl.call(say, ['Hehe. Just the wind.'])
  wait(tl, 4)
}

// From here votes are still collected and phones still say "vote counted", but nothing listens.
const betrayal = (tl) => {
  tl.call(() => say(winnerOf('window') === 1 ? 'No? ...She looks anyway.' : 'Mimi looks outside.'))
  tl.to(look, { figure: 1, duration: 2.5 })
  wait(tl, 5)
}

const hide = (tl) => {
  tl.call(() => {
    look.figure = 0
    say('Hide with me!')
  })
  wait(tl, 3)
  tl.call(() => {
    look.mode = 'closet'
    look.seek = 0
    say('Shh. Stay very still.')
  })
  tl.to(look, { dread: 0.85, duration: 4, ease: 'none' })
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
  ['walk-1', walk(['It is such a lovely day!', 'I made a promise to myself: today is a good day.', 'Thank you for walking with me.', 'I always feel like someone is with me.', 'Oh! That is you. Hi!'], [0, 0.06])],
  ['vote-path', vote('path', 'Where should Mimi walk?', ['The meadow', 'The forest'], 0.1)],
  ['walk-2', walk(['The flowers are humming today.', 'Do you hear it? Hum hum hum.', 'My mom says I talk to myself.', 'But I am not alone, am I?', 'Pinky promise you will stay.'], [0.1, 0.16])],
  ['vote-pick', vote('pick', 'What should she pick up?', ['A flower', 'A stone'], 0.18)],
  ['walk-3', walk(['I am keeping this one forever.', 'I keep everything. Everything good, anyway.', 'Look, the clouds are following us.', 'They always follow when I am happy.', 'Let us keep walking.'], [0.18, 0.24])],
  ['vote-friend', vote('friend', 'Who is that over there?', ['Say hi', 'Wave'], 0.27)],
  ['fakeout', fakeout],
  ['walk-4', walk(['Silly me. Just the wind.', 'The wind is very quiet today.', 'The birds are quiet too.', 'Maybe they are napping.', 'Let us not wake anything up.'], [0.3, 0.4])],
  ['vote-snack', vote('snack', 'What should we snack on?', ['Cupcake', 'Cookie'], 0.45)],
  ['walk-5', walk(['Yum! You have good taste.', 'Mom says never take sweets from strangers.', 'But you are not a stranger.', 'You are my best friend.', 'Best friends never leave.'], [0.45, 0.52])],
  ['vote-song', vote('song', 'Pick a song to hum.', ['The happy one', 'The slow one'], 0.58)],
  ['walk-6', walk(['I love this song. Do you?', 'Funny, I never learned the last part.', 'It just stops. Like it is waiting for something.', 'Is it getting dark already?', 'The days are shorter now.'], [0.58, 0.66])],
  ['vote-hat', vote('hat', 'What should Mimi wear?', ['Red ribbon', 'Blue ribbon'], 0.7)],
  ['walk-7', walk(['Now I look just right.', 'Let us go home.', 'It is almost time.', 'Time for what? You know.', 'Our game.'], [0.7, 0.78])],
  ['vote-window', vote('window', 'Should Mimi look out the window?', ['Yes', 'No'], 0.8)],
  ['betrayal', betrayal],
  ['vote-hide', vote('hide', 'Where should we hide?', ['The closet', 'Under the bed', 'The shed'], 0.82, () => 'Mimi hides in the closet anyway.')],
  ['hide', hide],
  ['hold', hold],
  ['silence', silence],
  ['ending', ending],
]
