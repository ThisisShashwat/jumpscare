import * as Tone from 'tone'
import gsap from 'gsap'
import { look } from './look.js'

const bell = () =>
  new Tone.FMSynth({ harmonicity: 8, modulationIndex: 1.5, envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 1 } }).toDestination()

const clean = bell()
const sour = bell() // the same notes, slowly detuned by dread
sour.volume.value = -10

// placeholder lullaby, swap for the real tune
const tune = ['E5', 'E5', 'G5', 'E5', 'E5', 'G5', 'E5', 'G5', 'C6', 'B5', null, 'A5', 'A5', 'G5', null, null]
const music = new Tone.Sequence((time, note) => {
  clean.triggerAttackRelease(note, '8n', time)
  sour.triggerAttackRelease(note, '8n', time)
}, tune, '4n')

const noise = new Tone.NoiseSynth({ envelope: { attack: 0.001, decay: 0.8, sustain: 0 } }).toDestination()
const chord = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'sawtooth' } }).connect(new Tone.Distortion(0.8).toDestination())
const drone = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 4, release: 4 } }).toDestination()
drone.volume.value = -18

gsap.ticker.add(() => {
  sour.detune.value = look.dread * 70
  Tone.getTransport().bpm.value = 110 - look.dread * 45
})

export function startMusic() {
  music.start(0)
  Tone.getTransport().start()
}

export function stopMusic() {
  music.stop()
}

export function stinger() {
  noise.triggerAttackRelease('2n')
  chord.triggerAttackRelease(['C2', 'C#3', 'F#3', 'G3'], '1n')
}

export function quietDrone() {
  drone.triggerAttackRelease('A1', 8)
}
