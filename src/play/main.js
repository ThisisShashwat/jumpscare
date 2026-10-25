import { io } from 'socket.io-client'
import { zzfx, ZZFX } from 'zzfx'
import { WebHaptics } from 'web-haptics'

const $ = (id) => document.getElementById(id)
const show = (id, on) => ($(id).hidden = !on)
const haptics = new WebHaptics()
const buzz = (pattern) => (navigator.vibrate ? navigator.vibrate(pattern) : haptics.trigger(pattern)) // Android: direct API, iOS has none so the library covers it

const newId = [...crypto.getRandomValues(new Uint32Array(4))].join('-')
const clientId = (() => { try { return (localStorage.cid ??= newId) } catch { return newId } })() // blocked storage: still plays, a refresh just gets a new id
const socket = io({ autoConnect: false, auth: { role: 'phone', clientId } })

let joined = false
let voteId = null
let voteOptions = []
let countdownTimer = null
let heartbeatTimer = null

async function keepAwake() {
  try { await navigator.wakeLock?.request('screen') } catch {} // unsupported or denied: the phone may sleep
}

const unlockAudio = () => ZZFX.audioContext.resume().catch(() => {}) // must be called inside the tap, a failed resume must not block joining

function join() {
  joined = true
  if (navigator.audioSession) navigator.audioSession.type = 'playback' // iOS: sound plays with the silent switch on
  unlockAudio()
  buzz(150) // instant proof that vibration works on this phone, inside the tap so it counts as user activation
  keepAwake()
  socket.connect()
  show('join', false)
  show('phase', true)
  show('status', true)
}

function setStatus(text) {
  $('status').textContent = text
}

function flash() {
  $('flash').classList.remove('go')
  void $('flash').offsetWidth
  $('flash').classList.add('go')
}

function startCountdown(seconds) {
  const ends = Date.now() + seconds * 1000
  const tick = () => ($('countdown').textContent = Math.max(0, Math.ceil((ends - Date.now()) / 1000)))
  clearInterval(countdownTimer)
  tick()
  countdownTimer = setInterval(tick, 250)
}

function optionButton(text, option) {
  const b = document.createElement('button')
  b.textContent = text
  b.onclick = () => socket.emit('vote', { id: voteId, option })
  return b
}

function openVote({ id, options, seconds }) {
  voteId = id
  voteOptions = options
  $('options').replaceChildren(...options.map(optionButton))
  $('counted').textContent = ''
  show('vote', true)
  startCountdown(seconds)
}

function voteCounted({ option }) {
  $('counted').textContent = 'Vote counted'
  ;[...$('options').children].forEach((b, i) => {
    b.disabled = true
    b.classList.toggle('picked', i === option)
  })
  zzfx(1, 0, 880, 0, 0.03, 0.08, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.02)
}

function voteResult({ winner }) {
  clearInterval(countdownTimer)
  show('vote', false)
  if (voteOptions[winner]) $('phase').textContent = `The room chose: ${voteOptions[winner]}` // a phone that joined after the vote never saw the options
}

function release() {
  if (!$('hold').classList.contains('down')) return
  $('hold').classList.remove('down')
  socket.emit('hold', { down: false })
}

function stopHold() {
  heartbeat(false) // never keep buzzing if the host's heartbeat-off cue gets lost
  $('hold').classList.remove('down') // a button hidden mid-press would come back stuck yellow
  show('hold', false)
}

function press(e) {
  $('hold').releasePointerCapture(e.pointerId) // lets pointerleave fire when the finger slides off
  $('hold').classList.add('down')
  socket.emit('hold', { down: true })
}

function showEnd({ lines }) {
  heartbeat(false)
  show('vote', false)
  stopHold()
  $('end').replaceChildren(...lines.map((line) => Object.assign(document.createElement('p'), { textContent: line })))
  show('end', true)
}

function heartbeat(on) {
  clearInterval(heartbeatTimer)
  if (!on) return
  const thump = () => buzz([70, 90, 70])
  thump()
  heartbeatTimer = setInterval(thump, 800)
}

function scare() {
  $('scare').classList.remove('go')
  void $('scare').offsetWidth
  $('scare').classList.add('go')
  buzz([400, 60, 400, 60, 900])
  zzfx(2, 0.1, 900, 0, 0.3, 0.9, 2, 2, 2, 0, 300, 0.1, 0.05, 0.3, 30, 0, 0, 1, 0.1, 0.2)
  zzfx(2, 0, 60, 0.01, 0.4, 0.8, 4, 3, -3, 0, 0, 0, 0, 2, 0, 0.4, 0.1, 0.9, 0.2)
  zzfx(2, 0, 66, 0.01, 0.4, 0.8, 2, 3, -3, 0, 0, 0, 0, 2, 0, 0.4, 0.1, 0.9, 0.2)
}

const cues = {
  phase: (text) => ($('phase').textContent = text),
  vibrate: (pattern) => buzz([].concat(pattern).map((ms, i) => (i % 2 ? ms : ms * 2 + 150))), // lengthen the pulses, short ones are not felt on phones
  heartbeat,
  flash,
  scare,
  end: showEnd,
}

$('join').onclick = join
$('hold').onpointerdown = press
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) $('hold').addEventListener(type, release)
$('hold').oncontextmenu = (e) => e.preventDefault()
window.addEventListener('blur', release)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    release()
    heartbeat(false)
  } else if (joined) {
    keepAwake()
    unlockAudio() // iOS interrupts the audio context in the background
  }
})

socket.on('connect', () => {
  setStatus('connected')
  if ($('hold').classList.contains('down')) socket.emit('hold', { down: true }) // the server forgot us on disconnect
})
socket.on('disconnect', () => setStatus('reconnecting'))
socket.on('connect_error', () => setStatus('reconnecting'))
socket.on('vote:open', openVote)
socket.on('vote:ack', voteCounted)
socket.on('vote:result', voteResult)
socket.on('hold:start', () => show('hold', true))
socket.on('hold:stop', stopHold)
socket.on('cue', ({ name, payload }) => cues[name]?.(payload))
