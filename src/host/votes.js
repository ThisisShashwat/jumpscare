import { socket } from './net.js'
import { renderBars, setBars, show } from './hud.js'

const opened = {}
export const results = {} // vote id -> { question, options, tally, winner }, filled whenever the server answers

socket.on('vote:tally', ({ id, tally }) => opened[id] && setBars(tally))
socket.on('vote:result', ({ id, tally, winner }) => {
  if (opened[id]) results[id] = { ...opened[id], tally, winner }
  setBars(tally)
})

export function openVote(id, question, options, seconds) {
  opened[id] = { question, options }
  renderBars(question, options)
  socket.emit('vote:open', { id, options, seconds })
}

export function closeVote() {
  socket.emit('vote:close')
}

export function hideBars() {
  show('tally', false)
}

// the clock never waits for the server: no answer yet means option 0
export const winnerOf = (id) => results[id]?.winner ?? 0
