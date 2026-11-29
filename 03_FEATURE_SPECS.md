# 03 — Feature Specifications (ফিচার স্পেসিফিকেশন)

> তিনটি টেস্টারের বিস্তারিত নকশা: কী করবে, কোন API দিয়ে, কী কী এজ-কেস আছে। কোড স্নিপেটগুলো গাইডলাইন — সম্পূর্ণ কোড নয়।

---

# 🎹 পর্ব ১: Keyboard Tester

## ১.১ লক্ষ্য
ইউজার প্রতিটি কী চাপবে → স্ক্রিনের ভিজুয়াল কিবোর্ডে সেই কী হাইলাইট হবে → চাপা কীগুলো "টেস্টেড" হিসেবে রঙ ধরে থাকবে। যে কী একবারও সাড়া দেয়নি সেটা সহজেই চোখে পড়বে (মানে সুইচ খারাপ হতে পারে)।

## ১.২ কোন প্রপার্টি ব্যবহার করবে

| প্রপার্টি | কাজ | উদাহরণ |
|---|---|---|
| `event.code` | **ফিজিক্যাল কী** (লেআউট-নিরপেক্ষ) — এটাই কী ম্যাচ করতে ব্যবহার করো | `KeyA`, `ShiftLeft`, `Numpad1` |
| `event.key` | কী-তে যা লেখা (শুধু ডিসপ্লের জন্য) | `a`, `Shift`, `1` |
| `event.repeat` | কী চেপে ধরে রাখলে `true` | রিপিট ইভেন্ট ইগনোর করতে |
| `event.location` | বাম/ডান/নামপ্যাড বোঝায় | 1=Left, 2=Right, 3=Numpad |
| `performance.now()` | মাইক্রো-টাইমিং (চ্যাটারিং ডিটেকশনে) | — |

> ⚠️ `event.keyCode` ডেপ্রিকেটেড — শুধু তথ্য হিসেবে দেখাও, লজিকে ব্যবহার করো না।

## ১.৩ মূল লজিক

```js
const state = { tested: new Set(), pressed: new Set() };

function onKeyDown(e) {
  e.preventDefault();                 // Tab, Space, F-কী ইত্যাদির ডিফল্ট আচরণ বন্ধ
  if (e.repeat) return;
  state.pressed.add(e.code);
  state.tested.add(e.code);
  highlight(e.code, 'active');
  updateInfoPanel(e);                 // key, code, keyCode দেখাও
  updateCounter(state.tested.size, TOTAL_KEYS);
}

function onKeyUp(e) {
  state.pressed.delete(e.code);
  highlight(e.code, 'tested');
}
```

## ১.৪ ইউআই কম্পোনেন্ট

1. **ভিজুয়াল কিবোর্ড** — `keyboard-layout.js`-এ ডেটা অ্যারে:

```js
export const LAYOUT = [
  // [code, label, widthUnits]
  [['Escape','Esc',1], ['F1','F1',1], /* … */],
  [['Backquote','`',1], ['Digit1','1',1], /* … */ ['Backspace','⌫',2]],
  // …
];
```

2. **ইনফো প্যানেল** — শেষ চাপা কী-র `key`, `code`, `keyCode`, `location`।
3. **কাউন্টার** — "টেস্টেড: 42 / 104"।
4. **রিসেট বাটন** — সব কী আবার "idle" করে দেয়।
5. **কী-ইভেন্ট লগ** (ঐচ্ছিক) — শেষ ১০টি ইভেন্ট টাইমস্ট্যাম্প সহ।

## ১.৫ এজ-কেস ও সীমাবদ্ধতা

| সমস্যা | সমাধান/নোট |
|---|---|
| `PrintScreen` শুধু `keyup` দেয় (কিছু OS-এ) | `keyup`-এও কী মার্ক করো |
| `Ctrl+W`, `Ctrl+T`, `Alt+F4`, Windows কী ব্রাউজার আটকাতে পারে না | ইউজারকে নোটে জানাও |
| Fn কী সাধারণত OS লেভেলে হ্যান্ডেল হয়, ব্রাউজারে ধরা যায় না | লেআউটে Fn রাখলে "N/A" লেবেল দাও |
| `CapsLock`/`NumLock` — টগল স্টেট | `e.getModifierState('CapsLock')` দিয়ে স্টেট দেখাও |
| ইনপুট ফোকাস না থাকলে ইভেন্ট আসে না | `window`/`document`-এ লিসেনার বসাও |

## ১.৬ Phase 2: উন্নত টেস্ট

**Chattering (একবার চাপলে দুবার রেজিস্টার):**
```js
const lastUp = {};
function onKeyDown(e) {
  const gap = performance.now() - (lastUp[e.code] ?? -Infinity);
  if (gap < 30) flagChatter(e.code, gap);   // ৩০ms-এর কম গ্যাপ = সন্দেহজনক
}
function onKeyUp(e) { lastUp[e.code] = performance.now(); }
```
> ৩০ms একটা শুরুর মান — ইউজার সেটিংসে বদলানোর অপশন দাও।

**N-Key Rollover (NKRO):** `state.pressed.size`-এর সর্বোচ্চ মান ট্র্যাক করো। ইউজার যত বেশি কী একসাথে চাপবে, তত বড় সংখ্যা। যদি ৬-এ আটকে যায় → সম্ভবত 6KRO।

---

# 🎤 পর্ব ২: Microphone Tester

## ২.১ লক্ষ্য
ইউজার "Start" চাপবে → ব্রাউজার মাইক পারমিশন চাইবে → লাইভ ভলিউম বার ও ওয়েভফর্ম নড়বে → ইচ্ছা হলে ৫ সেকেন্ড রেকর্ড করে শুনতে পারবে।

## ২.২ API পাইপলাইন

```
getUserMedia → MediaStream → AudioContext.createMediaStreamSource
                                       ↓
                                 AnalyserNode  → Canvas-এ আঁকা
                                       ↓ (আলাদা পথ)
                                 MediaRecorder → Blob → <audio> প্লেব্যাক
```

## ২.৩ কোড স্কেলেটন

```js
let stream, ctx, analyser, rafId;

export async function startMic() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    await ctx.resume();                         // ইউজার ক্লিকের পর, নাহলে suspended থাকতে পারে
    const source = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);                   // ⚠️ destination-এ কানেক্ট করো না (ফিডব্যাক হবে)
    draw();
  } catch (err) {
    showError(err);
  }
}

function draw() {
  const data = new Uint8Array(analyser.fftSize);
  analyser.getByteTimeDomainData(data);

  // RMS ভলিউম (০–১)
  let sum = 0;
  for (const v of data) { const n = (v - 128) / 128; sum += n * n; }
  const volume = Math.sqrt(sum / data.length);

  drawMeter(volume);
  drawWaveform(data);
  rafId = requestAnimationFrame(draw);
}

export function stopMic() {
  cancelAnimationFrame(rafId);
  stream?.getTracks().forEach(t => t.stop());   // মাইকের লাল ইন্ডিকেটর বন্ধ
  ctx?.close();
}
```

**কেন `echoCancellation: false`?** ডিফল্টে ব্রাউজার ইকো/নয়েজ ফিল্টার করে, ফলে মাইকের আসল আচরণ দেখা যায় না। হার্ডওয়্যার টেস্টে কাঁচা সিগন্যালই কাম্য।

## ২.৪ ইউআই

1. **Start/Stop বাটন**
2. **ভলিউম বার** — সবুজ → হলুদ → লাল (০–৫০% / ৫০–৮০% / ৮০%+)
3. **ওয়েভফর্ম ক্যানভাস** (`getByteTimeDomainData`) এবং ঐচ্ছিক **ফ্রিকোয়েন্সি বার** (`getByteFrequencyData`)
4. **রেকর্ড (৫ সেকেন্ড) + প্লে** — `MediaRecorder` ব্যবহার করে, `URL.createObjectURL(blob)` দিয়ে `<audio>`-তে
5. **পিক লেভেল** — সর্বোচ্চ ভলিউম মনে রেখে দেখাও

## ২.৫ এরর হ্যান্ডলিং (বাংলা বার্তাসহ)

| `err.name` | মানে | ইউজারকে বার্তা |
|---|---|---|
| `NotAllowedError` | পারমিশন দেয়নি | "ব্রাউজারের অ্যাড্রেস বারের পাশের লক আইকনে ক্লিক করে মাইক Allow করুন।" |
| `NotFoundError` | মাইক পাওয়া যায়নি | "কোনো মাইক্রোফোন সংযুক্ত নেই।" |
| `NotReadableError` | অন্য অ্যাপ মাইক ব্যবহার করছে | "অন্য কোনো অ্যাপ (Zoom, Discord) বন্ধ করে আবার চেষ্টা করুন।" |
| `SecurityError`/undefined | HTTPS নয় | "মাইক ব্যবহার করতে HTTPS বা localhost লাগবে।" |

## ২.৬ গুরুত্বপূর্ণ সতর্কতা

- হেডফোন ছাড়া স্পিকারে লাইভ মনিটরিং চালালে **ফিডব্যাক (চিঁ-ই শব্দ)** হয় — তাই লাইভ আউটপুট ডিফল্টে বন্ধ রাখো।
- UI-তে লিখে দাও: **"আপনার অডিও কোথাও আপলোড হয় না।"**
- ট্যাব বদলালে/পেজ ছাড়লে `stopMic()` ডাকতে হবে।

---

# 🖥️ পর্ব ৩: Dead Pixel Tester

## ৩.১ লক্ষ্য
পুরো স্ক্রিন একটি সলিড কালারে ভরে দেওয়া, যাতে ইউজার ভালো করে দেখে নিতে পারে কোনো পিক্সেল আলাদা রঙে জ্বলছে কি না।

## ৩.২ কেন কোন রঙ

| রঙ | কী ধরা পড়ে |
|---|---|
| ⬛ কালো | স্টাক/হট পিক্সেল (সবসময় জ্বলে থাকা), ব্যাকলাইট ব্লিড |
| ⬜ সাদা | ডেড পিক্সেল (কালো ফোঁটা), ডাস্ট, রঙের অসমতা |
| 🟥 লাল / 🟩 সবুজ / 🟦 নীল | নির্দিষ্ট সাব-পিক্সেল ডেড বা স্টাক |
| (ঐচ্ছিক) হলুদ, সায়ান, ম্যাজেন্টা, ধূসর | অতিরিক্ত যাচাই |

## ৩.৩ কোড স্কেলেটন

```js
const COLORS = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff'];
let index = 0;
let overlay;

export function startTest() {
  overlay = document.createElement('div');
  overlay.className = 'pixel-overlay';
  overlay.style.background = COLORS[index];
  document.body.appendChild(overlay);
  overlay.requestFullscreen?.() ?? overlay.webkitRequestFullscreen?.();

  overlay.addEventListener('click', next);
  document.addEventListener('keydown', onKey);
  document.addEventListener('fullscreenchange', onFsChange);
}

function next() {
  index = (index + 1) % COLORS.length;
  overlay.style.background = COLORS[index];
}

function onKey(e) {
  if (e.code === 'Space' || e.code === 'ArrowRight') next();
  if (e.code === 'ArrowLeft') { index = (index - 1 + COLORS.length) % COLORS.length; overlay.style.background = COLORS[index]; }
}

function onFsChange() {
  if (!document.fullscreenElement) endTest();     // Esc চাপলে ব্রাউজার নিজেই ফুলস্ক্রিন ছাড়ে
}

function endTest() {
  overlay?.remove();
  document.removeEventListener('keydown', onKey);
  document.removeEventListener('fullscreenchange', onFsChange);
}
```

```css
.pixel-overlay {
  position: fixed; inset: 0; z-index: 9999;
  cursor: none;            /* মাউস কার্সর লুকাও */
}
```

## ৩.৪ ইউআই ও আচরণ

1. টেস্ট শুরুর আগে **নির্দেশনা কার্ড**: "ক্লিক/Space = পরের রঙ, ← = আগের রঙ, Esc = বের হন।"
2. ফুলস্ক্রিনে ঢোকার পর ২-৩ সেকেন্ডের জন্য ছোট হিন্ট দেখিয়ে ফেড-আউট করো (ইচ্ছা করলে)।
3. মোবাইলে টাচ দিয়ে পরের রঙ (`click` ইভেন্টই যথেষ্ট)।

## ৩.৫ ইউজারের জন্য টিপস (পেজে দেখাও)

- ব্রাউজার জুম **100%** রাখুন।
- রুম একটু অন্ধকার করলে কালো স্ক্রিনে স্টাক পিক্সেল সহজে দেখা যায়।
- স্ক্রিন পরিষ্কার করে নিন — ধুলোকে ডেড পিক্সেল ভেবে ভুল হতে পারে।
- **ডেড পিক্সেল** = সবসময় কালো; **স্টাক পিক্সেল** = সবসময় একটি রঙে জ্বলে (কখনো কখনো নরম করে ঠিক করা যায়, তবে গ্যারান্টি নেই)।

## ৩.৬ সীমাবদ্ধতা

- iOS Safari-তে `requestFullscreen` সীমিত — fallback হিসেবে `position: fixed; inset: 0` ওভারলে ব্যবহার করো (টুলবার থেকে যেতে পারে, ইউজারকে জানাও)।
- টেস্টের ফলাফল ব্রাউজার ধরতে পারে না; এটি ইউজারের **চোখে দেখার টেস্ট**, স্বয়ংক্রিয় ডিটেকশন নয়।
