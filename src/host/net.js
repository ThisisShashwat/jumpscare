import { io } from 'socket.io-client'

// the host key lives in the URL hash so it never reaches server logs: https://your.tunnel/#KEY
export const socket = io({ auth: { role: 'host', key: location.hash.slice(1) } })

export const cue = (name, payload) => socket.emit('cue', { name, payload })
