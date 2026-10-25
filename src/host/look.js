import gsap from 'gsap'

// Everything the renderer reads. GSAP tweens these values directly.
export const look = {
  dread: 0, // hidden value from 0 (pastel) to 1 (bruised)
  mode: 'day', // 'day' | 'window' | 'closet' | 'dark'
  seek: 0, // 0 to 1, where the seeker's shadow is in the closet
  head: 0, // 0 to 1, something in the closet turns its head
  monster: 0, // scale of the big scare shape, 0 hides it
  flash: 0, // alpha of the white flash
  figure: 0, // alpha of the tall figure standing far behind Mimi in the day scene
  act: '', // name of the little gesture Mimi is doing after a vote ('' for none)
  actT: 0, // 0 to 1, progress of that gesture
  shake: 0, // 0 to 1, screen shake amplitude
  glitch: 0, // 0 to 1, glitch filter amount
  turn: 0, // 0 to 1, Mimi turning her head from the window to face us (window scene)
  approach: 0, // 0 to 1, how close the figure outside the window has come (window scene)
}

const pastel = { sky: '#bfe8ff', sun: '#fff3b0', far: '#d9ccff', mid: '#c6f1d3', near: '#a8e6b4', dress: '#ffb3d9', bow: '#ff6fb5', skin: '#ffe4d1', ink: '#6b4f6b', slat: '#fff6d6' }
const bruised = { sky: '#2b1d3f', sun: '#6b2d3a', far: '#1d1530', mid: '#2a2a1f', near: '#1c2a2a', dress: '#6d3a55', bow: '#8a1f3a', skin: '#b89a96', ink: '#0d0a12', slat: '#a87878' }

export const palette = { ...pastel }

gsap.ticker.add(() => {
  for (const key in pastel) palette[key] = gsap.utils.interpolate(pastel[key], bruised[key], look.dread)
})
