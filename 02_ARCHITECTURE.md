# 02 — Architecture & Folder Structure (আর্কিটেকচার)

> প্রজেক্ট কীভাবে সাজানো হবে, কোন ফাইলের কী কাজ, আর মডিউলগুলো কীভাবে একে অপরের সাথে কথা বলবে।

---

## ১. ফোল্ডার স্ট্রাকচার

```
hardware-tester/
├── index.html              # একমাত্র পেজ (ট্যাব-ভিত্তিক UI)
├── css/
│   ├── base.css            # reset, CSS variables, টাইপোগ্রাফি
│   ├── layout.css          # header, tabs, grid, responsive
│   └── components.css      # কী (key), বাটন, মিটার, কার্ড
├── js/
│   ├── main.js             # এন্ট্রি পয়েন্ট: ট্যাব সুইচ, মডিউল চালু/বন্ধ
│   ├── keyboard.js         # Keyboard Tester লজিক
│   ├── keyboard-layout.js  # কিবোর্ড লেআউট ডেটা (কী-র তালিকা)
│   ├── microphone.js       # Mic Tester + Web Audio API
│   ├── pixel.js            # Dead Pixel Tester + Fullscreen API
│   └── utils.js            # ছোট হেল্পার (DOM select, format ইত্যাদি)
├── assets/
│   └── favicon.svg
├── README.md               # GitHub-এর জন্য
└── docs/                   # এই ৪টি গাইড ফাইল
```

> **কেন ES Modules?** `<script type="module">` ব্যবহার করলে প্রতিটি ফাইল আলাদা স্কোপে থাকে, গ্লোবাল ভ্যারিয়েবলের ঝামেলা কমে। তবে `file://` দিয়ে খুললে module লোড হয় না — তাই VS Code-এর **Live Server** এক্সটেনশন বা `python -m http.server` দিয়ে চালাও। (মাইক্রোফোনের জন্যও `localhost` বা HTTPS লাগে, তাই এটা এমনিতেই দরকার।)

---

## ২. সামগ্রিক ডায়াগ্রাম

```
┌────────────────────────── index.html ──────────────────────────┐
│  Header  │  Tabs: [Keyboard] [Microphone] [Dead Pixel]          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  <section id="keyboard">  <section id="mic">  <section…>  │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────────┬─────────────────────────────────┘
                                │ import
                           ┌────▼────┐
                           │ main.js │  ← ট্যাব বদলালে init()/destroy() ডাকে
                           └─┬──┬──┬─┘
              ┌──────────────┘  │  └───────────────┐
        ┌─────▼──────┐   ┌──────▼───────┐   ┌──────▼─────┐
        │ keyboard.js│   │ microphone.js│   │  pixel.js  │
        └─────┬──────┘   └──────┬───────┘   └──────┬─────┘
              │                 │                  │
        KeyboardEvent     getUserMedia +      Fullscreen API
        (keydown/keyup)   AudioContext +      + সলিড কালার
                          AnalyserNode
```

---

## ৩. মডিউল চুক্তি (Module Contract)

প্রতিটি টেস্টার মডিউল **একই ইন্টারফেস** এক্সপোর্ট করবে। এতে `main.js` সহজ থাকে।

```js
// keyboard.js, microphone.js, pixel.js — তিনটাতেই এই দুটি ফাংশন থাকবে
export function init(rootElement) { /* ইভেন্ট লিসেনার বসাও, UI আঁকো */ }
export function destroy()         { /* লিসেনার সরাও, স্ট্রিম বন্ধ করো, মেমরি পরিষ্কার */ }
```

### main.js-এর কাজ (সংক্ষেপে)

```js
import * as keyboard   from './keyboard.js';
import * as microphone from './microphone.js';
import * as pixel      from './pixel.js';

const modules = { keyboard, microphone, pixel };
let active = null;

function switchTab(name) {
  if (active) modules[active].destroy();      // আগের টেস্ট পরিষ্কার
  modules[name].init(document.getElementById(name));
  active = name;
}
```

**গুরুত্বপূর্ণ:** ট্যাব বদলালে আগের মডিউলের `destroy()` অবশ্যই ডাকতে হবে — না হলে মাইক চালু থেকে যাবে, বা কিবোর্ড ইভেন্ট অন্য ট্যাবেও কাজ করবে।

---

## ৪. HTML স্ট্রাকচার (স্কেলেটন)

```html
<body>
  <header>…লোগো ও প্রাইভেসি নোট…</header>

  <nav role="tablist">
    <button role="tab" data-tab="keyboard"   aria-selected="true">Keyboard</button>
    <button role="tab" data-tab="microphone">Microphone</button>
    <button role="tab" data-tab="pixel">Dead Pixel</button>
  </nav>

  <main>
    <section id="keyboard"   role="tabpanel"></section>
    <section id="microphone" role="tabpanel" hidden></section>
    <section id="pixel"      role="tabpanel" hidden></section>
  </main>

  <footer>…</footer>
  <script type="module" src="js/main.js"></script>
</body>
```

---

## ৫. স্টেট ম্যানেজমেন্ট

কোনো লাইব্রেরি লাগবে না। প্রতিটি মডিউলের নিজস্ব `state` অবজেক্ট থাকবে, ফাইলের ভেতরেই:

```js
const state = {
  tested: new Set(),   // keyboard: যেসব কী টেস্ট হয়েছে
  pressed: new Set(),  // keyboard: এই মুহূর্তে চাপা কী
  stream: null,        // mic: MediaStream
  ctx: null,           // mic: AudioContext
};
```

মডিউলগুলোর মধ্যে ডেটা শেয়ার করার দরকার নেই (Phase 2-এ রিপোর্ট ফিচারের সময় দরকার হলে `CustomEvent` ব্যবহার করবে)।

---

## ৬. CSS আর্কিটেকচার

- সব রঙ ও মাপ `:root` ভ্যারিয়েবলে রাখো:

```css
:root {
  --bg: #0f1115;
  --surface: #1a1d24;
  --text: #e8eaed;
  --muted: #8b93a1;
  --accent: #4ade80;     /* টেস্ট পাস */
  --danger: #f87171;
  --key-idle: #262a33;
  --key-active: #38bdf8; /* এখন চাপা */
  --key-tested: #166534; /* আগে চাপা হয়েছে */
  --radius: 8px;
}
```

- ক্লাসের নাম BEM-সদৃশ: `.key`, `.key--active`, `.key--tested`, `.meter__bar`
- কিবোর্ড লেআউট **CSS Grid** দিয়ে (`grid-template-columns: repeat(60, 1fr)`; প্রতিটি কী `grid-column: span N`), যাতে Space/Shift-এর মতো চওড়া কী সহজে বানানো যায়।
- মোবাইলে (`max-width: 768px`) কিবোর্ড ট্যাবে বার্তা দেখাও: "এই টেস্টের জন্য ফিজিক্যাল কিবোর্ড লাগবে।"

---

## ৭. ডিজাইন সিদ্ধান্তের সারসংক্ষেপ

| সিদ্ধান্ত | কারণ |
|---|---|
| Single page + tabs | আলাদা পেজ লোড লাগে না, শেয়ার করা সহজ |
| Vanilla JS modules | শেখা ও ডিবাগ করা সহজ, বিল্ড স্টেপ নেই |
| `init/destroy` প্যাটার্ন | রিসোর্স লিক (মাইক, লিসেনার) আটকায় |
| কোনো ব্যাকএন্ড নেই | প্রাইভেসি + ফ্রি হোস্টিং |
| CSS Variables | থিম বদলানো সহজ (পরে লাইট মোড যোগ করা যাবে) |
