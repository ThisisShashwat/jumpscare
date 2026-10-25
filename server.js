import { createServer } from 'node:http'
import { join } from 'node:path'
import express from 'express'
import { Server } from 'socket.io'

const PORT = process.env.PORT || 3000
const HOST_KEY = process.env.HOST_KEY || 'dev'
const TICK_MS = 200 // all streams to the host run at 5 per second
const MAX_EVENTS_PER_TICK = 8 // per socket, extra events are dropped
const VOTE_GRACE_MS = 500 // backstop only, the host normally closes the vote itself

const app = express().use(express.static(join(import.meta.dirname, 'dist')))
const http = createServer(app)
const io = new Server(http, { maxHttpBufferSize: 1e4 })

const phones = new Map() // clientId -> socket
const holding = new Set() // clientIds holding right now
const dirty = new Set() // streams with news for the host
const state = { vote: null, hold: null, phase: undefined }

const str = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi
const toHost = (...args) => io.to('host').emit(...args)
const toPhones = (...args) => io.to('phones').emit(...args)
const fraction = () => (phones.size ? holding.size / phones.size : 0)

function pickWinner(tally) {
  const max = Math.max(...tally)
  const top = tally.flatMap((n, i) => (n === max ? [i] : []))
  return max === 0 ? 0 : top[Math.floor(Math.random() * top.length)]
}

function openVote(msg) {
  const { id, options, seconds } = msg ?? {}
  if (!str(id, 32) || !Array.isArray(options) || !int(options.length, 2, 6)) return
  if (!options.every((o) => str(o, 40)) || !int(seconds, 1, 60)) return
  closeVote()
  const timer = setTimeout(closeVote, seconds * 1000 + VOTE_GRACE_MS)
  state.vote = { id, options, tally: options.map(() => 0), votes: new Map(), ends: Date.now() + seconds * 1000, timer }
  toPhones('vote:open', { id, options, seconds })
  dirty.add('tally')
}

function closeVote() {
  const v = state.vote
  if (!v) return
  clearTimeout(v.timer)
  state.vote = null
  io.emit('vote:result', { id: v.id, tally: v.tally, winner: pickWinner(v.tally) })
}

function sampleHold() {
  const h = state.hold
  if (!h) return
  const f = fraction()
  if (f > h.peak) h.peak = h.min = f // min is the lowest point after the peak
  else h.min = Math.min(h.min, f)
  dirty.add('hold')
}

function startHold() {
  holding.clear()
  state.hold = { peak: 0, min: 0, released: new Set() }
  toPhones('hold:start')
  dirty.add('hold')
}

function stopHold() {
  const h = state.hold
  if (!h) return null
  state.hold = null
  holding.clear()
  toPhones('hold:stop')
  return { peakFraction: h.peak, minFraction: h.min, releasedCount: h.released.size, phones: phones.size }
}

function relayCue(msg) {
  const { name, payload } = msg ?? {}
  if (!str(name, 24)) return
  if (name === 'phase') state.phase = payload
  toPhones('cue', { name, payload })
}

function onHost(socket) {
  socket.join('host')
  dirty.add('phones')
  socket.on('vote:open', openVote)
  socket.on('vote:close', () => closeVote())
  socket.on('hold:start', () => startHold())
  socket.on('hold:stop', (ack) => typeof ack === 'function' && ack(stopHold()))
  socket.on('cue', relayCue)
}

function welcome(socket, cid) {
  const v = state.vote
  if (v) socket.emit('vote:open', { id: v.id, options: v.options, seconds: Math.max(1, Math.ceil((v.ends - Date.now()) / 1000)) })
  if (v?.votes.has(cid)) socket.emit('vote:ack', { id: v.id, option: v.votes.get(cid) })
  if (state.hold) socket.emit('hold:start')
  if (state.phase !== undefined) socket.emit('cue', { name: 'phase', payload: state.phase })
}

function onPhone(socket) {
  const cid = socket.data.clientId
  phones.get(cid)?.disconnect(true) // same clientId in a second tab or after a refresh never counts twice
  phones.set(cid, socket)
  socket.join('phones')
  socket.data.hits = 0 // phones are rate limited, the authenticated host is not
  socket.use((_, next) => ++socket.data.hits <= MAX_EVENTS_PER_TICK && next())
  socket.on('vote', (msg) => {
    const v = state.vote
    if (!v || msg?.id !== v.id || !int(msg?.option, 0, v.options.length - 1)) return
    if (!v.votes.has(cid)) {
      v.votes.set(cid, msg.option)
      v.tally[msg.option]++
      dirty.add('tally')
    }
    socket.emit('vote:ack', { id: v.id, option: v.votes.get(cid) })
  })
  socket.on('hold', (msg) => {
    if (!state.hold || typeof msg?.down !== 'boolean') return
    if (msg.down) holding.add(cid)
    else if (holding.delete(cid)) state.hold.released.add(cid)
    sampleHold()
  })
  socket.on('disconnect', () => {
    if (phones.get(cid) !== socket) return
    phones.delete(cid)
    holding.delete(cid)
    dirty.add('phones')
    sampleHold()
  })
  dirty.add('phones')
  sampleHold()
  welcome(socket, cid)
}

io.use((socket, next) => {
  const { role, key, clientId } = socket.handshake.auth ?? {}
  if (role === 'host' && key === HOST_KEY) socket.data.role = 'host'
  else if (role === 'phone' && str(clientId, 64) && /^[\w-]{8,}$/.test(clientId)) Object.assign(socket.data, { role, clientId })
  else return next(new Error('rejected'))
  next()
})

io.on('connection', (socket) => {
  if (socket.data.role === 'host') onHost(socket)
  else onPhone(socket)
})

const flush = {
  phones: () => toHost('phones', phones.size),
  tally: () => state.vote && toHost('vote:tally', { id: state.vote.id, tally: state.vote.tally }),
  hold: () => state.hold && toHost('hold', fraction()),
}

setInterval(() => {
  for (const name of dirty) flush[name]()
  dirty.clear()
  for (const s of io.sockets.sockets.values()) s.data.hits = 0
}, TICK_MS)

http.listen(PORT, () => console.log(`http://localhost:${PORT}  host page: /#${HOST_KEY}`))
