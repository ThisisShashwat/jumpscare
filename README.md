# Pinky Promise (`jumpscare`)


![Pinky Promise host lobby](screenshot.png)

An interactive crowd-participation horror show for a big screen and mobile phone controllers.

Audience members scan the lobby QR code to join on their phones, vote on story choices in real time, and hold a button to stay hidden when the seeker approaches. If enough of the room lets go before the timer runs out, everyone gets hit with a synced audiovisual scare and phone vibration.

**Content warning:** contains a loud jumpscare, flashing lights, and phone vibration.

## Live Demo

- **Big screen show (standalone):** https://thisisshashwat.github.io/jumpscare/
- **Phone controller view:** https://thisisshashwat.github.io/jumpscare/play.html

> **Note on static demo vs. full multiplayer:** The big-screen show (`index.html`) plays end-to-end in any browser on GitHub Pages (press `Space` to start, `N` to skip to the next beat, `S` to trigger the scare immediately). Without the Node.js Socket.IO backend (`server.js`), live phone voting and hold-meter input are unavailable, so votes default to the first option and the hiding sequence triggers the scare ending after the 6-second grace period.

## Running Locally (Full Multiplayer)

Requires Node.js (v20+).

```bash
npm install
npm run build
HOST_KEY=mimi npm start
```

Or run in development mode (Vite + Node server):

```bash
npm run dev
```

Open the big screen at `http://localhost:3000/#dev` (or replace `dev` with your `HOST_KEY`), and have players scan the QR code or open `/play.html` on their phones.

## Host Controls

- `Space`: Start the show
- `N`: Skip to the next beat
- `S`: Fire the scare immediately

## Tech Stack

- **Big screen:** PixiJS v8, pixi-filters (bloom, CRT, glitch), GSAP, Tone.js, QRCode
- **Phone controller:** Vanilla JS, ZzFX, WebHaptics / `navigator.vibrate`, Wake Lock API
- **Server:** Express + Socket.IO (`server.js`)
