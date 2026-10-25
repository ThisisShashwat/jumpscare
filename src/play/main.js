import { io } from 'socket.io-client'
import { zzfx, ZZFX } from 'zzfx'
import { WebHaptics } from 'web-haptics'

const $ = (id) => document.getElementById(id)
const show = (id, on) => ($(id).hidden = !on)
const haptics = new WebHaptics()

localStorage.cid ??= [...crypto.getRandomValues(new Uint32Array(4))].join('-')
const socket = io({ autoConnect: false, auth: { role: 'phone', clientId: localStorage.cid } })

let joined = false
let voteId = null
let voteOptions = []
let countdownTimer = null

async function keepAwake() {
  try { await navigator.wakeLock?.request('screen') } catch {} // unsupported or denied: the phone may sleep
}

async function join() {
  joined = true
  await ZZFX.audioContext.resume()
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
  $('phase').textContent = `The room chose: ${voteOptions[winner]}`
}

function release() {
  $('hold').classList.remove('down')
  socket.emit('hold', { down: false })
}

function press(e) {
  $('hold').releasePointerCapture(e.pointerId) // lets pointerleave fire when the finger slides off
  $('hold').classList.add('down')
  socket.emit('hold', { down: true })
}

function showEnd({ lines }) {
  show('vote', false)
  show('hold', false)
  $('end').replaceChildren(...lines.map((line) => Object.assign(document.createElement('p'), { textContent: line })))
  show('end', true)
}

function scare() {
  flash()
  haptics.trigger([200, 60, 400])
  zzfx(2, 0, 60, 0.01, 0.4, 0.8, 4, 3, -3, 0, 0, 0, 0, 2, 0, 0.4, 0.1, 0.9, 0.2)
  zzfx(2, 0, 66, 0.01, 0.4, 0.8, 2, 3, -3, 0, 0, 0, 0, 2, 0, 0.4, 0.1, 0.9, 0.2)
}

const cues = {
  phase: (text) => ($('phase').textContent = text),
  vibrate: (pattern) => haptics.trigger(pattern),
  flash,
  scare,
  end: showEnd,
}

$('join').onclick = join
$('hold').onpointerdown = press
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) $('hold').addEventListener(type, release)
$('hold').oncontextmenu = (e) => e.preventDefault()
document.addEventListener('visibilitychange', () => {
  if (document.hidden) release()
  else if (joined) keepAwake()
})

socket.on('connect', () => setStatus('connected'))
socket.on('disconnect', () => setStatus('reconnecting'))
socket.on('connect_error', () => setStatus('reconnecting'))
socket.on('vote:open', openVote)
socket.on('vote:ack', voteCounted)
socket.on('vote:result', voteResult)
socket.on('hold:start', () => show('hold', true))
socket.on('hold:stop', () => show('hold', false))
socket.on('cue', ({ name, payload }) => cues[name]?.(payload))
