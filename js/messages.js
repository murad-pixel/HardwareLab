const LANG_STORAGE_KEY = 'hardwarelab-lang';

let currentLang = 'en';

export const MESSAGES = {
  en: {
    tagline: 'Browser-Based Hardware Diagnostics',
    privacyBadge: '100% Local · Zero Uploads',
    footerPrivacy:
      'All diagnostics execute locally in your browser using standard Web APIs. Audio and keystrokes never leave your device.',
    cardKeyboardTitle: 'Keyboard Tester',
    cardKeyboardDesc: '104-key layout, press counters, NKRO & chatter check',
    cardMicTitle: 'Microphone Tester',
    cardMicDesc: 'Live volume meter, waveform visualizer & 5s recording',
    cardPixelTitle: 'Dead Pixel Tester',
    cardPixelDesc: 'Fullscreen solid color inspection across 8 test patterns',

    badgeActive: 'Active',
    badgeStandby: 'Standby',
    badgeLive: 'Live',
    badgeReady: 'Ready',

    // Keyboard Tester
    kbTitle: 'Mechanical & Standard Keyboard Tester',
    kbSubtitle:
      'Press any key on your physical keyboard to verify switch actuation, release behavior, press counts, and rollover.',
    kbReset: 'Reset Keyboard',
    kbCaptureOn: 'Key Capture: ON',
    kbCaptureOff: 'Key Capture: OFF',
    kbCaptureHint: 'Prevents Tab/Space/F-keys from scrolling or moving focus while testing.',
    kbMobileNotice:
      'A physical keyboard is required for this test. Touch keyboards do not trigger standard hardware key codes.',
    kbOsNote:
      'Note: System-reserved shortcuts (Ctrl+W, Ctrl+T, Alt+F4, Win/Meta) and hardware-level Fn keys cannot be intercepted by browsers. PrintScreen may register on key release.',
    kbTestedLabel: 'Keys Tested',
    kbTotalPressesLabel: 'Total Presses',
    kbNkroLabel: 'Max Simultaneous (NKRO)',
    kbChatterLabel: 'Chatter Warnings',
    kbChatterThreshold: 'Chatter threshold (ms)',
    kbLegendIdle: 'Idle',
    kbLegendActive: 'Pressed',
    kbLegendTested: 'Tested',
    kbLegendChatter: 'Chatter Flagged',
    kbInspectorTitle: 'Last Key Event',
    kbEventLogTitle: 'Recent Key Events (Last 10)',
    kbNoEvents: 'Press any key to start logging events.',
    kbFieldKey: 'event.key',
    kbFieldCode: 'event.code',
    kbFieldKeyCode: 'event.keyCode (legacy)',
    kbFieldLocation: 'event.location',
    kbFieldCount: 'Key Press Count',
    kbFieldState: 'Event Type',
    kbLocStandard: '0 (Standard)',
    kbLocLeft: '1 (Left)',
    kbLocRight: '2 (Right)',
    kbLocNumpad: '3 (Numpad)',

    // Microphone Tester
    micTitle: 'Microphone & Audio Input Tester',
    micSubtitle:
      'Inspect raw microphone levels, real-time waveform/spectrum, and record a 5-second local playback clip.',
    micPrivacyNote:
      'Privacy Guarantee: Your audio is processed locally in your browser and is never uploaded to any server.',
    micFeedbackNote:
      'Live monitoring to speakers is disabled by default to prevent acoustic feedback.',
    micDeviceLabel: 'Input Device',
    micDefaultDevice: 'Default Microphone',
    micRawToggle: 'Raw Audio (Disable Browser Echo/Noise Filtering)',
    micStart: 'Start Microphone',
    micStop: 'Stop Microphone',
    micRecord: 'Record 5s Clip',
    micStopRecord: 'Stop Recording',
    micRecordingInProgress: 'Recording...',
    micModeWave: 'Waveform',
    micModeFreq: 'Frequency',
    micVolumeLabel: 'Live Input Level',
    micPeakLabel: 'Peak Level',
    micResetPeak: 'Reset Peak',
    micPlaybackLabel: 'Local Recording Playback',
    micDownloadClip: 'Save Clip (.webm)',
    micNoClip: 'Start microphone and click "Record 5s Clip" to test playback.',
    micErrDenied: 'Microphone permission denied. Click the lock icon next to the address bar and allow Microphone access.',
    micErrNotFound: 'No microphone detected. Connect a microphone and try again.',
    micErrNotReadable: 'Microphone is busy or unreadable. Close other apps (Zoom, Discord, OBS) and retry.',
    micErrSecurity: 'Microphone access requires a secure context (HTTPS or localhost).',
    micErrUnsupported: 'This browser does not support MediaDevices / Web Audio API.',
    micErrGeneric: 'Could not access microphone:',
    micRecorderUnsupported: 'MediaRecorder is not supported in this browser.',

    // Dead Pixel Tester
    pixelTitle: 'Monitor Dead & Stuck Pixel Tester',
    pixelSubtitle:
      'Fill your entire display with pure solid colors to spot dead pixels, stuck sub-pixels, dust, or backlight bleed.',
    pixelStartBtn: 'Start Fullscreen Test',
    pixelControlsNote:
      'Controls during test: Click / Tap / Space / → for Next Color · ← for Previous Color · Esc to Exit.',
    pixelHudHint: 'Click or press Space / → for next color · ← previous · Esc to exit',
    pixelIosNote:
      'Note: Mobile Safari (iOS) limits the Fullscreen API; a full-viewport overlay fallback will be used automatically.',
    pixelTipsTitle: 'Inspection Tips',
    pixelTips: [
      'Set your browser zoom to 100% before starting.',
      'Dim room lights to spot stuck/hot pixels and backlight bleed on Black.',
      'Wipe dust off your screen first so dust specks are not mistaken for dead pixels.',
      'Dead pixels stay completely black on all colors; stuck pixels remain lit in one color (red, green, or blue).',
      'This is a visual inspection test — browsers cannot automatically detect physical panel defects.',
    ],
    pixelColors: {
      black: { name: 'Black', purpose: 'Stuck/hot pixels & backlight bleed' },
      white: { name: 'White', purpose: 'Dead pixels, dust & color uniformity' },
      red: { name: 'Red', purpose: 'Red sub-pixel inspection' },
      green: { name: 'Green', purpose: 'Green sub-pixel inspection' },
      blue: { name: 'Blue', purpose: 'Blue sub-pixel inspection' },
      cyan: { name: 'Cyan', purpose: 'Green + Blue sub-pixels' },
      magenta: { name: 'Magenta', purpose: 'Red + Blue sub-pixels' },
      yellow: { name: 'Yellow', purpose: 'Red + Green sub-pixels' },
    },
  },
  bn: {
    tagline: 'ব্রাউজার-ভিত্তিক হার্ডওয়্যার ডায়াগনস্টিকস',
    privacyBadge: '১০০% লোকাল · কোনো আপলোড নয়',
    footerPrivacy:
      'সব টেস্ট আপনার ব্রাউজারেই চলে। অডিও বা কী-স্ট্রোক কখনোই সার্ভারে পাঠানো হয় না।',
    cardKeyboardTitle: 'কিবোর্ড টেস্টার',
    cardKeyboardDesc: '১০৪-কী লেআউট, প্রেস কাউন্টার, NKRO ও চ্যাটার চেক',
    cardMicTitle: 'মাইক্রোফোন টেস্টার',
    cardMicDesc: 'লাইভ ভলিউম মিটার, ওয়েভফর্ম ও ৫ সেকেন্ড রেকর্ডিং',
    cardPixelTitle: 'ডেড পিক্সেল টেস্টার',
    cardPixelDesc: '৮টি সলিড কালারে ফুলস্ক্রিন ডিসপ্লে যাচাই',

    badgeActive: 'চালু',
    badgeStandby: 'প্রস্তুত',
    badgeLive: 'লাইভ',
    badgeReady: 'রেডি',

    // Keyboard Tester
    kbTitle: 'মেকানিক্যাল ও স্ট্যান্ডার্ড কিবোর্ড টেস্টার',
    kbSubtitle:
      'কিবোর্ডের প্রতিটি কী চেপে সুইচের রেসপন্স, প্রেস কাউন্ট ও একসাথে কতগুলো কী ধরে তা পরীক্ষা করুন।',
    kbReset: 'রিসেট করুন',
    kbCaptureOn: 'কী ক্যাপচার: চালু',
    kbCaptureOff: 'কী ক্যাপচার: বন্ধ',
    kbCaptureHint: 'টেস্ট করার সময় Tab/Space/F-কী চাপলে পেজ স্ক্রল বা ফোকাস বদলাবে না।',
    kbMobileNotice:
      'এই টেস্টের জন্য ফিজিক্যাল কিবোর্ড লাগবে। টাচ স্ক্রিন কিবোর্ড স্ট্যান্ডার্ড হার্ডওয়্যার কী-কোড পাঠায় না।',
    kbOsNote:
      'নোট: Ctrl+W, Ctrl+T, Alt+F4, Win/Meta এবং হার্ডওয়্যার Fn কী ব্রাউজার আটকাতে পারে না। কিছু OS-এ PrintScreen শুধু keyup-এ কাজ করে।',
    kbTestedLabel: 'টেস্টেড কী',
    kbTotalPressesLabel: 'মোট প্রেস',
    kbNkroLabel: 'সর্বোচ্চ একসাথে (NKRO)',
    kbChatterLabel: 'চ্যাটার সতর্কতা',
    kbChatterThreshold: 'চ্যাটার থ্রেশহোল্ড (ms)',
    kbLegendIdle: 'আইডল',
    kbLegendActive: 'চাপা আছে',
    kbLegendTested: 'টেস্টেড',
    kbLegendChatter: 'চ্যাটার সন্দেহ',
    kbInspectorTitle: 'সর্বশেষ কী ইভেন্ট',
    kbEventLogTitle: 'সাম্প্রতিক কী লগ (শেষ ১০টি)',
    kbNoEvents: 'লগ দেখতে যেকোনো কী চাপুন।',
    kbFieldKey: 'event.key',
    kbFieldCode: 'event.code',
    kbFieldKeyCode: 'event.keyCode (ডেপ্রিকেটেড)',
    kbFieldLocation: 'event.location',
    kbFieldCount: 'কী প্রেস সংখ্যা',
    kbFieldState: 'ইভেন্ট ধরন',
    kbLocStandard: '০ (Standard)',
    kbLocLeft: '১ (Left)',
    kbLocRight: '২ (Right)',
    kbLocNumpad: '৩ (Numpad)',

    // Microphone Tester
    micTitle: 'মাইক্রোফোন ও অডিও ইনপুট টেস্টার',
    micSubtitle:
      'মাইকের র-সিগন্যাল, লাইভ ভলিউম বার, ওয়েভফর্ম/ফ্রিকোয়েন্সি দেখুন এবং ৫ সেকেন্ড রেকর্ড করে শুনুন।',
    micPrivacyNote:
      'প্রাইভেসি নিশ্চয়তা: আপনার অডিও কোথাও আপলোড হয় না — সবকিছু শুধু ব্রাউজারেই প্রসেস হয়।',
    micFeedbackNote:
      'স্পিকারে ফিডব্যাক (চিঁ-ই শব্দ) এড়াতে লাইভ মনিটরিং ডিফল্টে বন্ধ রাখা হয়েছে।',
    micDeviceLabel: 'ইনপুট ডিভাইস',
    micDefaultDevice: 'ডিফল্ট মাইক্রোফোন',
    micRawToggle: 'র অডিও (Echo/Noise ফিল্টার বন্ধ)',
    micStart: 'মাইক চালু করুন',
    micStop: 'মাইক বন্ধ করুন',
    micRecord: '৫ সেকেন্ড রেকর্ড',
    micStopRecord: 'রেকর্ড থামান',
    micRecordingInProgress: 'রেকর্ড হচ্ছে...',
    micModeWave: 'ওয়েভফর্ম',
    micModeFreq: 'ফ্রিকোয়েন্সি',
    micVolumeLabel: 'লাইভ ইনপুট লেভেল',
    micPeakLabel: 'পিক লেভেল',
    micResetPeak: 'পিক রিসেট',
    micPlaybackLabel: 'লোকাল রেকর্ডিং প্লেব্যাক',
    micDownloadClip: 'ক্লিপ সেভ (.webm)',
    micNoClip: 'মাইক চালু করে "৫ সেকেন্ড রেকর্ড" বাটনে ক্লিক করুন।',
    micErrDenied: 'ব্রাউজারের অ্যাড্রেস বারের পাশের লক আইকনে ক্লিক করে মাইক Allow করুন।',
    micErrNotFound: 'কোনো মাইক্রোফোন সংযুক্ত নেই।',
    micErrNotReadable: 'অন্য কোনো অ্যাপ (Zoom, Discord) বন্ধ করে আবার চেষ্টা করুন।',
    micErrSecurity: 'মাইক ব্যবহার করতে HTTPS বা localhost লাগবে।',
    micErrUnsupported: 'এই ব্রাউজারে MediaDevices বা Web Audio API সাপোর্ট নেই।',
    micErrGeneric: 'মাইক্রোফোন চালু করা যায়নি:',
    micRecorderUnsupported: 'এই ব্রাউজারে MediaRecorder সাপোর্ট নেই।',

    // Dead Pixel Tester
    pixelTitle: 'মনিটর ডেড ও স্টাক পিক্সেল টেস্টার',
    pixelSubtitle:
      'পুরো স্ক্রিন সলিড কালারে ভরে ডেড পিক্সেল, স্টাক সাব-পিক্সেল, ধুলো বা ব্যাকলাইট ব্লিড পরীক্ষা করুন।',
    pixelStartBtn: 'ফুলস্ক্রিন টেস্ট শুরু করুন',
    pixelControlsNote:
      'টেস্টের সময়: ক্লিক / টাচ / Space / → = পরের রঙ · ← = আগের রঙ · Esc = বের হন।',
    pixelHudHint: 'ক্লিক বা Space / → = পরের রঙ · ← আগের রঙ · Esc = বের হন',
    pixelIosNote:
      'নোট: iOS Safari-তে ফুলস্ক্রিন API সীমিত — সেক্ষেত্রে ফুল-ভিউপোর্ট ওভারলে ফলব্যাক হিসেবে কাজ করবে।',
    pixelTipsTitle: 'পরীক্ষার টিপস',
    pixelTips: [
      'ব্রাউজার জুম 100% রাখুন।',
      'রুম একটু অন্ধকার করলে কালো স্ক্রিনে স্টাক পিক্সেল ও ব্যাকলাইট ব্লিড সহজে দেখা যায়।',
      'স্ক্রিন পরিষ্কার করে নিন — ধুলোকে ডেড পিক্সেল ভেবে ভুল হতে পারে।',
      'ডেড পিক্সেল সব রঙে কালো থাকে; স্টাক পিক্সেল সবসময় একটি রঙে জ্বলে।',
      'এটি চোখে দেখার ভিজুয়াল টেস্ট — ব্রাউজার নিজে থেকে প্যানেলের ত্রুটি ধরতে পারে না।',
    ],
    pixelColors: {
      black: { name: 'কালো (Black)', purpose: 'স্টাক/হট পিক্সেল ও ব্যাকলাইট ব্লিড' },
      white: { name: 'সাদা (White)', purpose: 'ডেড পিক্সেল, ধুলো ও রঙের অসমতা' },
      red: { name: 'লাল (Red)', purpose: 'লাল সাব-পিক্সেল পরীক্ষা' },
      green: { name: 'সবুজ (Green)', purpose: 'সবুজ সাব-পিক্সেল পরীক্ষা' },
      blue: { name: 'নীল (Blue)', purpose: 'নীল সাব-পিক্সেল পরীক্ষা' },
      cyan: { name: 'সায়ান (Cyan)', purpose: 'সবুজ + নীল সাব-পিক্সেল' },
      magenta: { name: 'ম্যাজেন্টা (Magenta)', purpose: 'লাল + নীল সাব-পিক্সেল' },
      yellow: { name: 'হলুদ (Yellow)', purpose: 'লাল + সবুজ সাব-পিক্সেল' },
    },
  },
};

export function initLanguage() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'bn') {
      currentLang = saved;
    }
  } catch {
    // Ignore storage access issues in restricted modes.
  }
  return currentLang;
}

export function getLang() {
  return currentLang;
}

export function toggleLang() {
  currentLang = currentLang === 'en' ? 'bn' : 'en';
  try {
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  } catch {
    // Ignore storage access issues.
  }
  return currentLang;
}

export function msg(key) {
  return MESSAGES[currentLang][key] ?? MESSAGES.en[key] ?? key;
}
