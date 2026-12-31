import { defineConfig } from 'vite'

const port = process.env.PORT || 3000

export default defineConfig({
  base: './',
  server: {
    host: true,
    allowedHosts: true,
    proxy: { '/socket.io': { target: `http://localhost:${port}`, ws: true } },
  },
  build: { rolldownOptions: { input: ['index.html', 'play.html'] } },
})
