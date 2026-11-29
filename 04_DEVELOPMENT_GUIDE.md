# 04 — Development Guide, Roadmap & Deployment (ডেভেলপমেন্ট গাইড)

> কীভাবে ধাপে ধাপে বানাবে, কোডিং নিয়ম কী, কীভাবে টেস্ট ও ডিপ্লয় করবে।

---

## ১. কোডিং নিয়ম (Coding Rules)

1. **সরল রাখো।** ক্লাস, জটিল প্যাটার্ন বা অতিরিক্ত অ্যাবস্ট্রাকশন নয় — ছোট ফাংশন, পরিষ্কার নাম।
2. **একটি ফাংশন = একটি কাজ।** ২০–৩০ লাইনের বেশি হলে ভাঙো।
3. **কোনো বাইরের লাইব্রেরি নয়।** সব কাজ ব্রাউজারের নেটিভ API দিয়ে।
4. **`const` ডিফল্ট**, দরকার হলে `let`; `var` কখনোই না।
5. **নামকরণ:** ভ্যারিয়েবল/ফাংশন `camelCase`, কনস্ট্যান্ট `UPPER_SNAKE_CASE`, CSS ক্লাস `kebab-case`।
6. **কমেন্ট** লেখো "কেন" বোঝাতে, "কী" নয়। (বাংলা কমেন্ট চলবে।)
7. **ইউজার-মুখী বার্তা** (এরর, নির্দেশনা) এক জায়গায় রাখো, যাতে পরে ভাষা বদলানো সহজ হয়:

```js
// js/messages.js (ঐচ্ছিক)
export const MSG = {
  micDenied: 'ব্রাউজারে মাইক Allow করুন।',
  micNotFound: 'কোনো মাইক্রোফোন পাওয়া যায়নি।',
};
```

8. **রিসোর্স পরিষ্কার করো:** `addEventListener` করলে `removeEventListener` করো; `getUserMedia` করলে `track.stop()` করো; `requestAnimationFrame` করলে `cancelAnimationFrame` করো।
9. **`try/catch`** শুধু ঝুঁকিপূর্ণ জায়গায় (`getUserMedia`, `requestFullscreen`, `MediaRecorder`)।
10. **অ্যাক্সেসিবিলিটি:** বাটনে স্পষ্ট টেক্সট/`aria-label`, ফোকাস আউটলাইন মুছো না।

---

## ২. ডেভেলপমেন্ট রোডম্যাপ (ধাপে ধাপে)

### 🔹 ধাপ ০ — সেটআপ (৩০ মিনিট)
- [ ] ফোল্ডার ও ফাইল বানাও (`02_ARCHITECTURE.md` অনুযায়ী)
- [ ] VS Code + Live Server চালু করো
- [ ] GitHub রেপো বানাও, প্রথম commit করো

### 🔹 ধাপ ১ — স্কেলেটন ও থিম (১–২ ঘণ্টা)
- [ ] `index.html`-এ header, tabs, তিনটি `<section>`
- [ ] CSS variables, ডার্ক থিম, রেসপন্সিভ গ্রিড
- [ ] `main.js`-এ ট্যাব সুইচ (`init/destroy` প্যাটার্ন, ফাঁকা মডিউল দিয়ে)
- ✅ **চেকপয়েন্ট:** ট্যাব বদলালে সেকশন বদলায়, কনসোলে এরর নেই

### 🔹 ধাপ ২ — Dead Pixel Tester (সবচেয়ে সহজ, ১ ঘণ্টা)
- [ ] ফুলস্ক্রিন ওভারলে + ৫টি রঙ
- [ ] ক্লিক/Space/Arrow কন্ট্রোল, `Esc` এক্সিট
- ✅ **চেকপয়েন্ট:** সব রঙ ঠিকঠাক, বের হলে পেজ স্বাভাবিক

### 🔹 ধাপ ৩ — Keyboard Tester (২–৩ ঘণ্টা)
- [ ] `keyboard-layout.js`-এ ডেটা, `keyboard.js`-এ রেন্ডারার
- [ ] `keydown/keyup` হ্যান্ডলার, তিনটি স্টেট (idle/active/tested)
- [ ] ইনফো প্যানেল, কাউন্টার, রিসেট বাটন
- ✅ **চেকপয়েন্ট:** প্রতিটি কী চাপলে সঠিক ঘর জ্বলে

### 🔹 ধাপ ৪ — Microphone Tester (২–৩ ঘণ্টা)
- [ ] `getUserMedia` + ভলিউম বার
- [ ] ওয়েভফর্ম ক্যানভাস
- [ ] এরর বার্তা, `stopMic()` ক্লিনআপ
- [ ] রেকর্ড ও প্লেব্যাক
- ✅ **চেকপয়েন্ট:** ট্যাব বদলালে মাইক-ইন্ডিকেটর নিভে যায়

### 🔹 ধাপ ৫ — পলিশ ও ডিপ্লয় (১–২ ঘণ্টা)
- [ ] README, স্ক্রিনশট, `<title>`/meta description
- [ ] নিচের টেস্ট চেকলিস্ট চালাও
- [ ] GitHub Pages-এ ডিপ্লয়

### 🔹 ধাপ ৬ — Phase 2 (ঐচ্ছিক)
- [ ] Chattering ও NKRO টেস্ট
- [ ] মাইক ডিভাইস সিলেক্টর
- [ ] টেস্ট রিপোর্ট ডাউনলোড (Canvas → PNG)
- [ ] PWA (Service Worker) অফলাইন সাপোর্ট
- [ ] বাংলা/English ভাষা টগল

> **নিয়ম:** একটা ধাপ শেষ না করে পরেরটায় যেও না। প্রতিটি ধাপ শেষে `git commit` করো।

---

## ৩. টেস্টিং চেকলিস্ট (ম্যানুয়াল)

### সব ফিচার
- [ ] Chrome, Firefox, Edge-এ খুলে দেখেছি
- [ ] কনসোলে কোনো এরর/ওয়ার্নিং নেই
- [ ] ট্যাব বারবার বদলালে কিছু ভাঙে না

### Keyboard
- [ ] A–Z, 0–9, F1–F12, Arrow, Numpad সব হাইলাইট হয়
- [ ] বাম/ডান Shift, Ctrl, Alt আলাদা আলাদা ধরা পড়ে
- [ ] কী চেপে ধরে রাখলে কাউন্টার বাড়ে না (repeat ইগনোর)
- [ ] রিসেট বাটন কাজ করে
- [ ] Tab/Space চাপলে পেজ স্ক্রল/ফোকাস বদলায় না

### Microphone
- [ ] পারমিশন Allow করলে ভলিউম বার নড়ে
- [ ] পারমিশন Block করলে বাংলা এরর বার্তা দেখায়
- [ ] Stop চাপলে বা ট্যাব বদলালে মাইক ইন্ডিকেটর নিভে যায়
- [ ] রেকর্ড করা অডিও প্লে হয়
- [ ] স্পিকারে ফিডব্যাক হয় না

### Dead Pixel
- [ ] ৫টি রঙ ক্রমান্বয়ে আসে
- [ ] Esc চাপলে ওভারলে মুছে যায় এবং কিবোর্ড লিসেনার বন্ধ হয়
- [ ] মোবাইলে টাচে রঙ বদলায়

### রেসপন্সিভ ও পারফরম্যান্স
- [ ] Chrome DevTools → Device Toolbar-এ মোবাইল ভিউ ঠিক আছে
- [ ] Lighthouse স্কোর: Performance ও Accessibility ৯০+

---

## ৪. কমন বাগ ও সমাধান

| বাগ | সম্ভাব্য কারণ | সমাধান |
|---|---|---|
| `Failed to load module script` | `file://` দিয়ে খুলেছ | Live Server / local server ব্যবহার করো |
| `navigator.mediaDevices` undefined | HTTP (নন-লোকালহোস্ট) | HTTPS বা localhost |
| মাইক অ্যানালাইজার সবসময় ০ | `AudioContext` suspended | ইউজার ক্লিকের পর `ctx.resume()` |
| কী চাপলে পেজ স্ক্রল করে | `preventDefault()` নেই | `keydown`-এ `e.preventDefault()` |
| ফুলস্ক্রিন কাজ করে না | ইউজার-ইন্টারঅ্যাকশন ছাড়া কল | বাটন ক্লিক হ্যান্ডলারের ভেতরে কল করো |
| ট্যাব বদলের পর কী-হাইলাইট অন্য ট্যাবে চলছে | `destroy()`-এ লিসেনার সরানো হয়নি | `removeEventListener` যোগ করো |
| একই ফাংশন রেফারেন্স ছাড়া `removeEventListener` কাজ করে না | অ্যানোনিমাস ফাংশন | নামযুক্ত ফাংশন ব্যবহার করো |

---

## ৫. ডিপ্লয়মেন্ট (ফ্রি)

### অপশন A: GitHub Pages (সবচেয়ে সহজ)
1. কোড GitHub রেপোতে push করো
2. **Settings → Pages → Branch: `main` / root** → Save
3. কয়েক মিনিট পর লিংক: `https://<username>.github.io/<repo>/`
4. এটি স্বয়ংক্রিয়ভাবে HTTPS — মাইক টেস্ট কাজ করবে

### অপশন B: Netlify / Cloudflare Pages
- রেপো কানেক্ট করো, বিল্ড কমান্ড **খালি**, publish directory `/` — হয়ে গেল।
- কাস্টম ডোমেইন যোগ করা সহজ।

### ডিপ্লয়ের আগে
- [ ] `<title>` ও `<meta name="description">` দিয়েছি
- [ ] favicon আছে
- [ ] Open Graph ট্যাগ (শেয়ার করলে প্রিভিউ আসবে)
- [ ] README-তে লাইভ লিংক ও স্ক্রিনশট

---

## ৬. README.md-এর কাঠামো (GitHub-এর জন্য)

```md
# HardwareLab
ব্রাউজারেই কিবোর্ড, মাইক্রোফোন ও ডেড পিক্সেল টেস্ট — কোনো ইন্সটল ছাড়া।

🔗 Live Demo: <লিংক>

## Features
- 🎹 Keyboard Tester  - 🎤 Microphone Tester  - 🖥️ Dead Pixel Tester

## Tech Stack
HTML5 · CSS3 · JavaScript (ES Modules) · Web Audio API · Fullscreen API

## Run Locally
VS Code → Live Server  অথবা  `python -m http.server 8000`

## Privacy
সব প্রসেসিং আপনার ব্রাউজারেই হয়। কোনো অডিও/ডেটা আপলোড হয় না।

## License
MIT
```

---

## ৭. AI অ্যাসিস্ট্যান্টকে দেওয়ার জন্য প্রম্পট টেমপ্লেট

যখন কোনো ধাপের কোড লেখাতে চাইবে, এভাবে বলো:

```text
প্রজেক্ট: Browser-based Hardware Tester (HTML5, CSS, JS ES Modules, Web Audio API)
ফাইল গাইড: 01_PROJECT_OVERVIEW.md, 02_ARCHITECTURE.md, 03_FEATURE_SPECS.md, 04_DEVELOPMENT_GUIDE.md
এখন করতে চাই: ধাপ ৩ — Keyboard Tester
নিয়ম: init()/destroy() প্যাটার্ন মানো, কোনো বাইরের লাইব্রেরি নয়, সহজ ও কমেন্টেড কোড।
আউটপুট: শুধু js/keyboard.js ও js/keyboard-layout.js
```

---

## ৮. রেফারেন্স (MDN-এ সার্চ করো)

- `KeyboardEvent.code` / `KeyboardEvent.key`
- `MediaDevices.getUserMedia()`
- `AudioContext`, `AnalyserNode`, `MediaRecorder`
- `Element.requestFullscreen()`
- `requestAnimationFrame()`
