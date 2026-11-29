// Full-size 104-key ANSI layout divided into Main, Navigation, and Numpad zones.
// Each item is either:
// - { type: 'key', code, label, span, rowSpan? }
// - { type: 'spacer', span }
// - { type: 'leds', span }

export const KEYBOARD_ZONES = {
  main: [
    // Row 0: Function row (60 cols)
    [
      { type: 'key', code: 'Escape', label: 'Esc', span: 4 },
      { type: 'spacer', span: 4 },
      { type: 'key', code: 'F1', label: 'F1', span: 4 },
      { type: 'key', code: 'F2', label: 'F2', span: 4 },
      { type: 'key', code: 'F3', label: 'F3', span: 4 },
      { type: 'key', code: 'F4', label: 'F4', span: 4 },
      { type: 'spacer', span: 2 },
      { type: 'key', code: 'F5', label: 'F5', span: 4 },
      { type: 'key', code: 'F6', label: 'F6', span: 4 },
      { type: 'key', code: 'F7', label: 'F7', span: 4 },
      { type: 'key', code: 'F8', label: 'F8', span: 4 },
      { type: 'spacer', span: 2 },
      { type: 'key', code: 'F9', label: 'F9', span: 4 },
      { type: 'key', code: 'F10', label: 'F10', span: 4 },
      { type: 'key', code: 'F11', label: 'F11', span: 4 },
      { type: 'key', code: 'F12', label: 'F12', span: 4 },
    ],
    // Row 1: Number row (60 cols)
    [
      { type: 'key', code: 'Backquote', label: '` ~', span: 4 },
      { type: 'key', code: 'Digit1', label: '1', span: 4 },
      { type: 'key', code: 'Digit2', label: '2', span: 4 },
      { type: 'key', code: 'Digit3', label: '3', span: 4 },
      { type: 'key', code: 'Digit4', label: '4', span: 4 },
      { type: 'key', code: 'Digit5', label: '5', span: 4 },
      { type: 'key', code: 'Digit6', label: '6', span: 4 },
      { type: 'key', code: 'Digit7', label: '7', span: 4 },
      { type: 'key', code: 'Digit8', label: '8', span: 4 },
      { type: 'key', code: 'Digit9', label: '9', span: 4 },
      { type: 'key', code: 'Digit0', label: '0', span: 4 },
      { type: 'key', code: 'Minus', label: '- _', span: 4 },
      { type: 'key', code: 'Equal', label: '= +', span: 4 },
      { type: 'key', code: 'Backspace', label: 'Backspace', span: 8 },
    ],
    // Row 2: QWERTY row (60 cols)
    [
      { type: 'key', code: 'Tab', label: 'Tab', span: 6 },
      { type: 'key', code: 'KeyQ', label: 'Q', span: 4 },
      { type: 'key', code: 'KeyW', label: 'W', span: 4 },
      { type: 'key', code: 'KeyE', label: 'E', span: 4 },
      { type: 'key', code: 'KeyR', label: 'R', span: 4 },
      { type: 'key', code: 'KeyT', label: 'T', span: 4 },
      { type: 'key', code: 'KeyY', label: 'Y', span: 4 },
      { type: 'key', code: 'KeyU', label: 'U', span: 4 },
      { type: 'key', code: 'KeyI', label: 'I', span: 4 },
      { type: 'key', code: 'KeyO', label: 'O', span: 4 },
      { type: 'key', code: 'KeyP', label: 'P', span: 4 },
      { type: 'key', code: 'BracketLeft', label: '[', span: 4 },
      { type: 'key', code: 'BracketRight', label: ']', span: 4 },
      { type: 'key', code: 'Backslash', label: '\\ |', span: 6 },
    ],
    // Row 3: Home row (60 cols)
    [
      { type: 'key', code: 'CapsLock', label: 'Caps', span: 7 },
      { type: 'key', code: 'KeyA', label: 'A', span: 4 },
      { type: 'key', code: 'KeyS', label: 'S', span: 4 },
      { type: 'key', code: 'KeyD', label: 'D', span: 4 },
      { type: 'key', code: 'KeyF', label: 'F', span: 4 },
      { type: 'key', code: 'KeyG', label: 'G', span: 4 },
      { type: 'key', code: 'KeyH', label: 'H', span: 4 },
      { type: 'key', code: 'KeyJ', label: 'J', span: 4 },
      { type: 'key', code: 'KeyK', label: 'K', span: 4 },
      { type: 'key', code: 'KeyL', label: 'L', span: 4 },
      { type: 'key', code: 'Semicolon', label: ';', span: 4 },
      { type: 'key', code: 'Quote', label: "'", span: 4 },
      { type: 'key', code: 'Enter', label: 'Enter', span: 9 },
    ],
    // Row 4: Shift row (60 cols)
    [
      { type: 'key', code: 'ShiftLeft', label: 'L Shift', span: 9 },
      { type: 'key', code: 'KeyZ', label: 'Z', span: 4 },
      { type: 'key', code: 'KeyX', label: 'X', span: 4 },
      { type: 'key', code: 'KeyC', label: 'C', span: 4 },
      { type: 'key', code: 'KeyV', label: 'V', span: 4 },
      { type: 'key', code: 'KeyB', label: 'B', span: 4 },
      { type: 'key', code: 'KeyN', label: 'N', span: 4 },
      { type: 'key', code: 'KeyM', label: 'M', span: 4 },
      { type: 'key', code: 'Comma', label: ',', span: 4 },
      { type: 'key', code: 'Period', label: '.', span: 4 },
      { type: 'key', code: 'Slash', label: '/', span: 4 },
      { type: 'key', code: 'ShiftRight', label: 'R Shift', span: 11 },
    ],
    // Row 5: Bottom modifier row (60 cols)
    [
      { type: 'key', code: 'ControlLeft', label: 'L Ctrl', span: 5 },
      { type: 'key', code: 'MetaLeft', label: 'Win', span: 5 },
      { type: 'key', code: 'AltLeft', label: 'L Alt', span: 5 },
      { type: 'key', code: 'Space', label: 'Space', span: 25 },
      { type: 'key', code: 'AltRight', label: 'R Alt', span: 5 },
      { type: 'key', code: 'MetaRight', label: 'Win', span: 5 },
      { type: 'key', code: 'ContextMenu', label: 'Menu', span: 5 },
      { type: 'key', code: 'ControlRight', label: 'R Ctrl', span: 5 },
    ],
  ],

  nav: [
    // Row 0
    [
      { type: 'key', code: 'PrintScreen', label: 'PrtSc', span: 4 },
      { type: 'key', code: 'ScrollLock', label: 'ScrLk', span: 4 },
      { type: 'key', code: 'Pause', label: 'Pause', span: 4 },
    ],
    // Row 1
    [
      { type: 'key', code: 'Insert', label: 'Ins', span: 4 },
      { type: 'key', code: 'Home', label: 'Home', span: 4 },
      { type: 'key', code: 'PageUp', label: 'PgUp', span: 4 },
    ],
    // Row 2
    [
      { type: 'key', code: 'Delete', label: 'Del', span: 4 },
      { type: 'key', code: 'End', label: 'End', span: 4 },
      { type: 'key', code: 'PageDown', label: 'PgDn', span: 4 },
    ],
    // Row 3
    [{ type: 'spacer', span: 12 }],
    // Row 4
    [
      { type: 'spacer', span: 4 },
      { type: 'key', code: 'ArrowUp', label: '↑', span: 4 },
      { type: 'spacer', span: 4 },
    ],
    // Row 5
    [
      { type: 'key', code: 'ArrowLeft', label: '←', span: 4 },
      { type: 'key', code: 'ArrowDown', label: '↓', span: 4 },
      { type: 'key', code: 'ArrowRight', label: '→', span: 4 },
    ],
  ],

  numpad: [
    // Row 0: Lock LEDs
    [{ type: 'leds', span: 16 }],
    // Row 1
    [
      { type: 'key', code: 'NumLock', label: 'Num', span: 4 },
      { type: 'key', code: 'NumpadDivide', label: '/', span: 4 },
      { type: 'key', code: 'NumpadMultiply', label: '*', span: 4 },
      { type: 'key', code: 'NumpadSubtract', label: '-', span: 4 },
    ],
    // Row 2
    [
      { type: 'key', code: 'Numpad7', label: '7', span: 4 },
      { type: 'key', code: 'Numpad8', label: '8', span: 4 },
      { type: 'key', code: 'Numpad9', label: '9', span: 4 },
      { type: 'key', code: 'NumpadAdd', label: '+', span: 4, rowSpan: 2 },
    ],
    // Row 3 (NumpadAdd continues in cols 13-16)
    [
      { type: 'key', code: 'Numpad4', label: '4', span: 4 },
      { type: 'key', code: 'Numpad5', label: '5', span: 4 },
      { type: 'key', code: 'Numpad6', label: '6', span: 4 },
    ],
    // Row 4
    [
      { type: 'key', code: 'Numpad1', label: '1', span: 4 },
      { type: 'key', code: 'Numpad2', label: '2', span: 4 },
      { type: 'key', code: 'Numpad3', label: '3', span: 4 },
      { type: 'key', code: 'NumpadEnter', label: 'Ent', span: 4, rowSpan: 2 },
    ],
    // Row 5 (NumpadEnter continues in cols 13-16)
    [
      { type: 'key', code: 'Numpad0', label: '0', span: 8 },
      { type: 'key', code: 'NumpadDecimal', label: '.', span: 4 },
    ],
  ],
};

export const ALL_LAYOUT_CODES = new Set(
  Object.values(KEYBOARD_ZONES)
    .flat(2)
    .filter((item) => item.type === 'key')
    .map((item) => item.code)
);

export const TOTAL_KEYS = ALL_LAYOUT_CODES.size;
