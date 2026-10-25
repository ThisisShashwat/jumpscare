import * as Tone from 'tone'
import gsap from 'gsap'
import { look } from './look.js'

const out = new Tone.Limiter(-1).toDestination() // everything ends here so the loud bits never clip hard

// music box lullaby, muffled further as dread rises
const dim = new Tone.Filter(2400, 'lowpass').connect(out)
const bell = () =>
  new Tone.FMSynth({ harmonicity: 8, modulationIndex: 1.5, envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 1 } }).connect(dim)

const clean = bell()
const sour = bell() // the same notes, slowly detuned by dread
sour.volume.value = -10

// placeholder lullaby, swap for the real tune
const tune = ['E4', 'E4', 'G4', 'E4', 'E4', 'G4', 'E4', 'G4', 'C5', 'B4', null, 'A4', 'A4', 'G4', null, null]
const music = new Tone.Sequence((time, note) => {
  clean.triggerAttackRelease(note, '8n', time)
  sour.triggerAttackRelease(note, '8n', time)
}, tune, '4n')

// hidden layers, all faded in by dread and all routed through bed so they can fade out together
const bed = new Tone.Volume(0).connect(out)
const sub = new Tone.Oscillator('A1', 'triangle').connect(bed)
const padVol = new Tone.Volume(-60).connect(bed)
const padFilter = new Tone.Filter(400, 'lowpass').connect(padVol)
const padSweep = new Tone.LFO(0.04, 180, 700).connect(padFilter.frequency)
const layers = [sub, padSweep]

// minor seconds and tritones, each voice drifting at its own slow rate
const cluster = ['A2', 'A#2', 'D#3', 'E3']
cluster.forEach((note, i) => {
  const voice = new Tone.OmniOscillator(note, i % 2 ? 'fmsawtooth' : 'fatsawtooth').connect(padFilter)
  voice.volume.value = -14
  layers.push(voice, new Tone.LFO(0.03 + i * 0.021, -35, 35).connect(voice.detune))
})

// sparse whispers and scrapes: bandpassed noise sweeping across the stereo field
const hush = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.8, decay: 1.4, sustain: 0 } })
const hushEq = new Tone.Filter({ frequency: 1500, type: 'bandpass', Q: 6 })
const hushPan = new Tone.Panner(0).connect(bed)
hush.chain(hushEq, hushPan)
const whispers = new Tone.Loop((time) => {
  if (Math.random() > look.dread * 0.5) return
  const pitch = 300 + Math.random() * 2500
  hushEq.frequency.setValueAtTime(pitch, time)
  hushEq.frequency.exponentialRampToValueAtTime(pitch * (0.4 + Math.random() * 1.4), time + 2)
  hushPan.pan.setValueAtTime(Math.random() * 2 - 1, time)
  hushPan.pan.linearRampToValueAtTime(Math.random() * 2 - 1, time + 2)
  hush.triggerAttackRelease(1.2, time)
}, '1m')

const drone = new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 4, release: 4 } }).connect(out)

// tension riser: noise and a saw glide up through a rising filter, over a growing sub
const riseVol = new Tone.Volume(-80).connect(out)
const riseFilter = new Tone.Filter({ frequency: 200, type: 'bandpass', Q: 1.5 }).connect(riseVol)
const riseNoise = new Tone.Noise('pink').connect(riseFilter)
const riseSaw = new Tone.Oscillator(55, 'sawtooth').connect(riseFilter)
const riseSub = new Tone.Oscillator(35, 'sine').connect(riseVol)
const rise = [riseNoise, riseSaw, riseSub]

const kick = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 3, envelope: { attack: 0.005, decay: 0.25, sustain: 0, release: 0.1 } }).connect(out)
const beat = { bpm: 70 }
let pulse

// the scare: a distorted sub boom, a screaming dissonant FM tone and a noise burst
const crush = new Tone.Distortion(1).connect(out)
const boom = new Tone.MembraneSynth({ pitchDecay: 0.5, octaves: 5, envelope: { attack: 0.001, decay: 2.5, sustain: 0, release: 1 } }).connect(crush)
boom.volume.value = -6
const shriek = new Tone.FMSynth({ harmonicity: 1.414, modulationIndex: 30, oscillator: { type: 'sawtooth' }, envelope: { attack: 0.001, decay: 0.2, sustain: 0.8, release: 0.4 } }).connect(crush)
shriek.volume.value = -14
const screech = new Tone.NoiseSynth({ envelope: { attack: 0.001, decay: 1.6, sustain: 0 } })
screech.chain(new Tone.Filter({ frequency: 3000, type: 'bandpass', Q: 1 }), out)

gsap.ticker.add(() => {
  const d = look.dread
  clean.detune.value = -d * 30
  sour.detune.value = d * 110
  dim.frequency.value = 2400 - d * 1700
  Tone.getTransport().bpm.value = 110 - d * 55
  sub.volume.value = -60 + d * 48
  padVol.volume.value = -60 + d * 44
  padSweep.max = 300 + d * 700
  hush.volume.value = -34 + d * 12
})

function stopLayers(fade) {
  const end = Tone.now() + fade
  music.stop()
  whispers.stop()
  bed.volume.rampTo(-80, fade)
  drone.volume.rampTo(-80, fade)
  riseVol.volume.rampTo(-80, fade) // a skipped betrayal beat must not leave the riser running
  layers.forEach((layer) => layer.stop(end))
  rise.forEach((source) => source.stop(end))
}

function thump() {
  kick.triggerAttackRelease('G1', 0.15)
  kick.triggerAttackRelease('F1', 0.15, Tone.now() + 18 / beat.bpm, 0.6)
  pulse = gsap.delayedCall(60 / beat.bpm, thump)
}

export function startMusic() {
  bed.volume.value = 0
  layers.forEach((layer) => layer.start())
  music.start(0)
  whispers.start(0)
  Tone.getTransport().start()
}

export function stopMusic() {
  stopLayers(0.5)
  speechSynthesis.cancel() // a whisper still talking would break the silence
}

export function quietDrone() {
  drone.volume.value = -14
  drone.triggerAttackRelease('A1', 8)
}

export function swell(seconds) {
  const end = Tone.now() + seconds
  riseVol.volume.value = -30
  riseVol.volume.rampTo(-6, seconds - 0.1)
  riseVol.volume.rampTo(-80, 0.1, end - 0.1)
  riseFilter.frequency.value = 200
  riseFilter.frequency.exponentialRampTo(5000, seconds)
  riseSaw.frequency.value = 55
  riseSaw.frequency.exponentialRampTo(660, seconds)
  riseSub.volume.value = -24
  riseSub.volume.rampTo(0, seconds)
  rise.forEach((source) => source.start().stop(end))
}

export function heartbeat(on) {
  pulse?.kill()
  gsap.killTweensOf(beat)
  if (!on) return
  beat.bpm = 70
  gsap.to(beat, { bpm: 120, duration: 30, ease: 'power1.in' })
  thump()
}

// Chrome fills the voice list asynchronously: the first getVoices() call returns [], so ask early and cache
let voices = speechSynthesis.getVoices()
speechSynthesis.addEventListener('voiceschanged', () => (voices = speechSynthesis.getVoices()))

export function whisper(text) {
  try {
    const say = new SpeechSynthesisUtterance(text)
    say.voice = voices.find((v) => /\b(david|mark|george|ryan|guy|daniel|fred|alex|bad news|male)\b/i.test(v.name)) ?? null
    say.pitch = 0
    say.rate = 0.5
    say.volume = 1
    speechSynthesis.speak(say)
  } catch {}
}

export function stinger() {
  stopLayers(0)
  heartbeat(false)
  riseVol.volume.value = -80
  boom.triggerAttackRelease('A0', 3)
  shriek.triggerAttackRelease(3000, 1.5)
  shriek.frequency.exponentialRampTo(600, 1.5)
  screech.triggerAttackRelease(1.6)
}
