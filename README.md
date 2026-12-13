# HardwareLab — Browser-Based Hardware Tester

Test mechanical keyboards, microphones, and monitor dead pixels directly in your browser — zero software installation, zero ads, and 100% local privacy.

## Features

- **Keyboard Tester (`js/keyboard.js`, `js/keyboard-layout.js`)**
  - Full 104-key ANSI visual layout (Main block, Navigation cluster, Numpad + Caps/Num/Scr Lock indicators)
  - Real-time active highlighting (`event.code` physical key matching) and persistent tested state
  - Individual key press counters (`×N` badge per key + inspector readout)
  - Live `event.key`, `event.code`, `event.keyCode` (informational), and `event.location` inspector
  - N-Key Rollover (NKRO) max simultaneous key tracking
  - Switch chattering detector (configurable millisecond threshold)
  - Last-10 key event log, key-capture toggle, and full reset
- **Microphone Tester (`js/microphone.js`)**
  - Explicit user-triggered permission request (`navigator.mediaDevices.getUserMedia`)
  - Input device selector and raw audio toggle (disables echo cancellation, noise suppression, auto gain by default)
  - Live RMS volume bar (green/yellow/red zones), dBFS readout, and Peak Level hold/reset
  - Real-time `<canvas>` Waveform (`getByteTimeDomainData`) & Frequency (`getByteFrequencyData`) visualizer
  - 5-second local `MediaRecorder` clip capture with `<audio>` playback and local file download
  - Strict privacy & feedback safety (never connects mic to speaker output; never uploads audio)
  - Full stream, AudioContext, animation frame, and object URL cleanup on stop or tab switch
- **Dead Pixel Tester (`js/pixel.js`)**
  - 8 full-screen solid color test patterns: Black, White, Red, Green, Blue, Cyan, Magenta, and Yellow
  - Quick-launch color swatches plus sequential cycling
  - Fullscreen API (`requestFullscreen` + `webkitRequestFullscreen`) with automatic fixed-viewport fallback for iOS Safari
  - Click / Tap / `Space` / `→` for next color, `←` for previous color, `Esc` to exit
- **Bilingual UI (`js/messages.js`)**
  - Instant `EN / বাংলা` toggle in the header

## Tech Stack

- HTML5 (`<header>`, `<nav role="tablist">`, `<section role="tabpanel">`, `<canvas>`, `<audio>`)
- CSS3 (CSS Variables, CSS Grid, Flexbox, responsive breakpoints)
- Vanilla JavaScript (ES6+ Modules, no frameworks or build tools)
- Web Audio API (`AudioContext`, `AnalyserNode`)
- MediaDevices & MediaRecorder APIs
- Fullscreen API

## Project Structure

```text
├── index.html
├── css/
│   ├── base.css
│   ├── layout.css
│   └── components.css
├── js/
│   ├── main.js
│   ├── keyboard.js
│   ├── keyboard-layout.js
│   ├── microphone.js
│   ├── pixel.js
│   ├── messages.js
│   └── utils.js
├── assets/
│   └── favicon.svg
└── README.md
```
<img width="1083" height="729" alt="Screenshot From 2026-11-29 21-26-15" src="https://github.com/user-attachments/assets/4df9707c-c648-497f-bb35-9d4f55e2b98c" />

## Run Locally

Because the app uses ES Modules (`<script type="module">`) and Microphone access requires a secure context (`localhost` or `https://`), serve the directory over HTTP rather than opening `index.html` via `file://`.

Using Python:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Privacy & Known Browser Limitations

- **100% Local Processing:** No backend, no analytics, and no audio or keystroke uploads.
- **Keyboard:** Browsers cannot intercept OS-reserved shortcuts (`Ctrl+W`, `Ctrl+T`, `Alt+F4`, `Win/Meta` combinations) or hardware-level `Fn` keys. Mobile touch keyboards do not emit standard physical key codes.
- **Microphone:** Requires `https://` or `http://localhost`. Raw audio constraints depend on browser/OS audio driver support.
- **Dead Pixel:** Visual inspection only; iOS Safari restricts `requestFullscreen`, so a full-viewport overlay fallback is used automatically.
- https://hardwarelab.netlify.app
