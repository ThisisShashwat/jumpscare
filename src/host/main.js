import * as Tone from 'tone'
import './scene.js'
import { showLobby } from './lobby.js'
import { placeMeterMark } from './hud.js'
import { skip, start } from './timeline.js'
import { fireScare } from './endings.js'

placeMeterMark()
showLobby()

// presenter hotkeys: Space start, N next beat, S fire the scare now
const keys = { ' ': start, n: skip, s: fireScare }

addEventListener('keydown', (e) => {
  if (e.repeat) return
  Tone.start() // any key press unlocks audio
  keys[e.key.toLowerCase()]?.()
})
