import { DOOR_THRESHOLD } from './config.js'

const $ = (id) => document.getElementById(id)
const el = (tag, className) => Object.assign(document.createElement(tag), { className })

export const show = (id, on = true) => ($(id).hidden = !on)
export const caption = (text) => ($('caption').textContent = text)
export const setCount = (n) => ($('count').textContent = n)
export const setMeter = (fraction) => ($('fill').style.width = `${fraction * 100}%`)

export function placeMeterMark() {
  $('mark').style.left = `${DOOR_THRESHOLD * 100}%`
}

export function renderBars(question, options) {
  $('question').textContent = question
  $('bars').replaceChildren(
    ...options.map((text) => {
      const row = el('div', 'row')
      row.append(Object.assign(el('span'), { textContent: text }), el('i'), el('b'))
      return row
    }),
  )
  show('tally')
}

export function setBars(tally) {
  const total = tally.reduce((a, b) => a + b, 0)
  ;[...$('bars').children].forEach((row, i) => {
    row.querySelector('i').style.width = `${total ? (100 * tally[i]) / total : 0}%`
    row.querySelector('b').textContent = tally[i]
  })
}

export function endCard(lines) {
  $('end').replaceChildren(...lines.map((text) => Object.assign(el('p'), { textContent: text })))
  show('end')
}
