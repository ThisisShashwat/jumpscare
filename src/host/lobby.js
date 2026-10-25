import QRCode from 'qrcode'
import { socket } from './net.js'
import { setCount, show } from './hud.js'

const url = `${location.origin}/play.html`

socket.on('phones', setCount)

export function showLobby() {
  QRCode.toCanvas(document.getElementById('qr'), url, { width: 300, margin: 2 })
  document.getElementById('url').textContent = url.replace(/^https?:\/\//, '')
  show('lobby')
}

export const hideLobby = () => show('lobby', false)
