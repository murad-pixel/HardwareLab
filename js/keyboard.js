import { KEYBOARD_ZONES, ALL_LAYOUT_CODES, TOTAL_KEYS } from './keyboard-layout.js';
import { msg } from './messages.js';
import { createEl, escapeHtml, formatDisplayKey, formatTimeShort, qs } from './utils.js';

const CODE_ALIASES = {
  OSLeft: 'MetaLeft',
  OSRight: 'MetaRight',
};

const state = {
  root: null,
  keyEls: new Map(),
  tested: new Set(),
  pressed: new Set(),
  counts: new Map(),
  lastUp: new Map(),
  chattered: new Set(),
  chatterThresholdMs: 30,
  totalPresses: 0,
  maxSimultaneous: 0,
  captureKeys: true,
  eventLog: [],
  onStatusUpdate: null,
};

function normalizeCode(code) {
  return CODE_ALIASES[code] || code;
}

function getLocationLabel(location) {
  switch (location) {
    case 1:
      return msg('kbLocLeft');
    case 2:
      return msg('kbLocRight');
    case 3:
      return msg('kbLocNumpad');
    default:
      return msg('kbLocStandard');
  }
}

function renderZone(zoneName, rows) {
  const zone = createEl('div', { className: `kb-zone kb-zone--${zoneName}` });

  for (const row of rows) {
    for (const item of row) {
      if (item.type === 'spacer') {
        const spacer = createEl('div', { className: 'kb-spacer' });
        spacer.style.gridColumn = `span ${item.span}`;
        zone.appendChild(spacer);
        continue;
      }

      if (item.type === 'leds') {
        const leds = createEl('div', { className: 'kb-leds', 'aria-label': 'Modifier lock indicators' });
        leds.innerHTML = `
          <span class="kb-led" data-led="CapsLock"><span class="kb-led__dot"></span>Caps</span>
          <span class="kb-led" data-led="NumLock"><span class="kb-led__dot"></span>Num</span>
          <span class="kb-led" data-led="ScrollLock"><span class="kb-led__dot"></span>Scr</span>
        `;
        zone.appendChild(leds);
        continue;
      }

      const keyEl = createEl('div', {
        className: 'key',
        dataset: { code: item.code },
        title: `${item.code}`,
      });
      keyEl.style.gridColumn = `span ${item.span}`;
      if (item.rowSpan) {
        keyEl.style.gridRow = `span ${item.rowSpan}`;
      }

      const labelEl = createEl('span', { className: 'key__label' }, item.label);
      const countEl = createEl('span', { className: 'key__count' }, '');
      keyEl.append(labelEl, countEl);
      zone.appendChild(keyEl);

      state.keyEls.set(item.code, keyEl);
    }
  }

  return zone;
}

function renderMarkup() {
  state.root.innerHTML = `
    <div class="panel-header">
      <div>
        <h2 class="panel-header__title">${escapeHtml(msg('kbTitle'))}</h2>
        <p class="panel-header__subtitle">${escapeHtml(msg('kbSubtitle'))}</p>
      </div>
      <div class="panel-actions">
        <label class="inline-setting">
          <span>${escapeHtml(msg('kbChatterThreshold'))}</span>
          <input
            type="number"
            id="kb-chatter-ms"
            class="number-input"
            min="5"
            max="150"
            step="5"
            value="${state.chatterThresholdMs}"
          >
        </label>
        <button type="button" id="kb-capture-toggle" class="btn btn--sm" aria-pressed="${state.captureKeys}">
          ${escapeHtml(state.captureKeys ? msg('kbCaptureOn') : msg('kbCaptureOff'))}
        </button>
        <button type="button" id="kb-reset" class="btn btn--danger btn--sm">
          ${escapeHtml(msg('kbReset'))}
        </button>
      </div>
    </div>

    <div class="notice notice--warning mobile-kb-warning" role="status">
      <span>${escapeHtml(msg('kbMobileNotice'))}</span>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-card__label">${escapeHtml(msg('kbTestedLabel'))}</span>
        <span class="stat-card__value" id="kb-tested-count">0 / ${TOTAL_KEYS}</span>
        <span class="stat-card__sub" id="kb-tested-pct">0%</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__label">${escapeHtml(msg('kbTotalPressesLabel'))}</span>
        <span class="stat-card__value" id="kb-total-presses">0</span>
        <span class="stat-card__sub" id="kb-capture-hint">${escapeHtml(msg('kbCaptureHint'))}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__label">${escapeHtml(msg('kbNkroLabel'))}</span>
        <span class="stat-card__value" id="kb-nkro-max">0</span>
        <span class="stat-card__sub" id="kb-nkro-live">Live: 0</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__label">${escapeHtml(msg('kbChatterLabel'))}</span>
        <span class="stat-card__value" id="kb-chatter-count">0</span>
        <span class="stat-card__sub">&lt; ${state.chatterThresholdMs} ms</span>
      </div>
    </div>

    <div class="progress-track" aria-hidden="true">
      <div class="progress-fill" id="kb-progress-fill"></div>
    </div>

    <div class="legend-row">
      <span class="legend-item"><span class="legend-swatch legend-swatch--idle"></span>${escapeHtml(msg('kbLegendIdle'))}</span>
      <span class="legend-item"><span class="legend-swatch legend-swatch--active"></span>${escapeHtml(msg('kbLegendActive'))}</span>
      <span class="legend-item"><span class="legend-swatch legend-swatch--tested"></span>${escapeHtml(msg('kbLegendTested'))}</span>
      <span class="legend-item"><span class="legend-swatch legend-swatch--chatter"></span>${escapeHtml(msg('kbLegendChatter'))}</span>
    </div>

    <div class="keyboard-scroll">
      <div class="keyboard-board" id="kb-board" aria-label="Visual 104-key keyboard"></div>
    </div>

    <div class="notice notice--info">
      <span>${escapeHtml(msg('kbOsNote'))}</span>
    </div>

    <div class="two-col-grid">
      <div class="sub-card">
        <h3 class="sub-card__title">${escapeHtml(msg('kbInspectorTitle'))}</h3>
        <div class="inspector-grid">
          <div class="inspector-item">
            <span class="inspector-item__label">${escapeHtml(msg('kbFieldKey'))}</span>
            <span class="inspector-item__value" id="kb-info-key">—</span>
          </div>
          <div class="inspector-item">
            <span class="inspector-item__label">${escapeHtml(msg('kbFieldCode'))}</span>
            <span class="inspector-item__value" id="kb-info-code">—</span>
          </div>
          <div class="inspector-item">
            <span class="inspector-item__label">${escapeHtml(msg('kbFieldKeyCode'))}</span>
            <span class="inspector-item__value" id="kb-info-keycode">—</span>
          </div>
          <div class="inspector-item">
            <span class="inspector-item__label">${escapeHtml(msg('kbFieldLocation'))}</span>
            <span class="inspector-item__value" id="kb-info-location">—</span>
          </div>
          <div class="inspector-item">
            <span class="inspector-item__label">${escapeHtml(msg('kbFieldCount'))}</span>
            <span class="inspector-item__value" id="kb-info-count">0</span>
          </div>
          <div class="inspector-item">
            <span class="inspector-item__label">${escapeHtml(msg('kbFieldState'))}</span>
            <span class="inspector-item__value" id="kb-info-state">—</span>
          </div>
        </div>
      </div>

      <div class="sub-card">
        <h3 class="sub-card__title">${escapeHtml(msg('kbEventLogTitle'))}</h3>
        <ul class="event-log" id="kb-event-log">
          <li class="event-log__item">${escapeHtml(msg('kbNoEvents'))}</li>
        </ul>
      </div>
    </div>
  `;

  const board = qs('#kb-board', state.root);
  state.keyEls.clear();
  board.append(
    renderZone('main', KEYBOARD_ZONES.main),
    renderZone('nav', KEYBOARD_ZONES.nav),
    renderZone('numpad', KEYBOARD_ZONES.numpad)
  );
}

function syncKeyVisual(code) {
  const el = state.keyEls.get(code);
  if (!el) return;

  el.classList.toggle('key--active', state.pressed.has(code));
  el.classList.toggle('key--tested', state.tested.has(code) && !state.pressed.has(code));
  el.classList.toggle('key--chatter', state.chattered.has(code));

  const count = state.counts.get(code) || 0;
  const countEl = el.querySelector('.key__count');
  if (countEl) {
    countEl.textContent = count > 0 ? `×${count}` : '';
  }
}

function syncAllKeyVisuals() {
  for (const code of state.keyEls.keys()) {
    syncKeyVisual(code);
  }
}

function updateLockLeds(e) {
  if (!state.root || typeof e.getModifierState !== 'function') return;
  for (const lockName of ['CapsLock', 'NumLock', 'ScrollLock']) {
    const ledEl = state.root.querySelector(`[data-led="${lockName}"]`);
    if (ledEl) {
      ledEl.classList.toggle('is-on', e.getModifierState(lockName));
    }
  }
}

function updateStats() {
  if (!state.root) return;
  const testedCount = state.tested.size;
  const pct = Math.round((testedCount / TOTAL_KEYS) * 100);

  qs('#kb-tested-count', state.root).textContent = `${testedCount} / ${TOTAL_KEYS}`;
  qs('#kb-tested-pct', state.root).textContent = `${pct}%`;
  qs('#kb-total-presses', state.root).textContent = String(state.totalPresses);
  qs('#kb-nkro-max', state.root).textContent = String(state.maxSimultaneous);
  qs('#kb-nkro-live', state.root).textContent = `Live: ${state.pressed.size}`;
  qs('#kb-chatter-count', state.root).textContent = String(state.chattered.size);
  qs('#kb-progress-fill', state.root).style.width = `${pct}%`;

  if (typeof state.onStatusUpdate === 'function') {
    state.onStatusUpdate(`${testedCount}/${TOTAL_KEYS}`);
  }
}

function updateInspector(e, code, eventType) {
  if (!state.root) return;
  qs('#kb-info-key', state.root).textContent = formatDisplayKey(e.key);
  qs('#kb-info-code', state.root).textContent = code || 'Unidentified';
  qs('#kb-info-keycode', state.root).textContent = String(e.keyCode ?? '—');
  qs('#kb-info-location', state.root).textContent = getLocationLabel(e.location);
  qs('#kb-info-count', state.root).textContent = String(state.counts.get(code) || 0);
  qs('#kb-info-state', state.root).textContent = eventType;
}

function pushEventLog(entry) {
  state.eventLog.unshift(entry);
  if (state.eventLog.length > 10) {
    state.eventLog.length = 10;
  }
  renderEventLog();
}

function renderEventLog() {
  if (!state.root) return;
  const list = qs('#kb-event-log', state.root);
  if (!list) return;

  if (state.eventLog.length === 0) {
    list.innerHTML = `<li class="event-log__item">${escapeHtml(msg('kbNoEvents'))}</li>`;
    return;
  }

  list.innerHTML = state.eventLog
    .map((item) => {
      const cls = item.chatter ? 'event-log__item event-log__item--chatter' : 'event-log__item';
      const chatterTag = item.chatter ? ` · CHATTER (${Math.round(item.gap)}ms)` : '';
      return `
        <li class="${cls}">
          <span>${escapeHtml(item.type)} · <strong>${escapeHtml(item.code)}</strong> (${escapeHtml(item.key)})</span>
          <span>${escapeHtml(item.time)}${escapeHtml(chatterTag)}</span>
        </li>
      `;
    })
    .join('');
}

function recordPress(code) {
  const nextCount = (state.counts.get(code) || 0) + 1;
  state.counts.set(code, nextCount);
  state.totalPresses += 1;

  if (ALL_LAYOUT_CODES.has(code)) {
    state.tested.add(code);
  }
}

function onKeyDown(e) {
  // Allow editing the chatter threshold input cleanly.
  if (e.target && e.target.id === 'kb-chatter-ms') return;

  if (state.captureKeys) {
    e.preventDefault();
    e.stopPropagation();
  }

  updateLockLeds(e);
  if (e.repeat) return;

  const code = normalizeCode(e.code || `KeyCode_${e.keyCode}`);
  const now = performance.now();
  const prevUp = state.lastUp.get(code);
  const gap = prevUp !== undefined ? now - prevUp : Infinity;
  const isChatter = gap < state.chatterThresholdMs;

  if (isChatter) {
    state.chattered.add(code);
  }

  state.pressed.add(code);
  if (state.pressed.size > state.maxSimultaneous) {
    state.maxSimultaneous = state.pressed.size;
  }

  recordPress(code);
  syncKeyVisual(code);
  updateInspector(e, code, 'keydown');
  updateStats();
  pushEventLog({
    type: 'DOWN',
    code,
    key: formatDisplayKey(e.key),
    time: formatTimeShort(),
    chatter: isChatter,
    gap,
  });
}

function onKeyUp(e) {
  if (e.target && e.target.id === 'kb-chatter-ms') return;

  if (state.captureKeys) {
    e.preventDefault();
    e.stopPropagation();
  }

  updateLockLeds(e);
  const code = normalizeCode(e.code || `KeyCode_${e.keyCode}`);

  // PrintScreen on some OSes only emits keyup without a preceding keydown.
  if (!state.pressed.has(code) && (code === 'PrintScreen' || !state.tested.has(code))) {
    recordPress(code);
  }

  state.pressed.delete(code);
  state.lastUp.set(code, performance.now());

  syncKeyVisual(code);
  updateInspector(e, code, 'keyup');
  updateStats();
  pushEventLog({
    type: 'UP',
    code,
    key: formatDisplayKey(e.key),
    time: formatTimeShort(),
    chatter: false,
    gap: Infinity,
  });
}

function onWindowBlur() {
  if (state.pressed.size === 0) return;
  const releasedCodes = Array.from(state.pressed);
  state.pressed.clear();
  for (const code of releasedCodes) {
    syncKeyVisual(code);
  }
  updateStats();
}

function resetKeyboard() {
  state.tested.clear();
  state.pressed.clear();
  state.counts.clear();
  state.lastUp.clear();
  state.chattered.clear();
  state.totalPresses = 0;
  state.maxSimultaneous = 0;
  state.eventLog = [];

  syncAllKeyVisuals();
  updateStats();
  renderEventLog();

  if (state.root) {
    qs('#kb-info-key', state.root).textContent = '—';
    qs('#kb-info-code', state.root).textContent = '—';
    qs('#kb-info-keycode', state.root).textContent = '—';
    qs('#kb-info-location', state.root).textContent = '—';
    qs('#kb-info-count', state.root).textContent = '0';
    qs('#kb-info-state', state.root).textContent = '—';
  }
}

function bindControls() {
  const resetBtn = qs('#kb-reset', state.root);
  const captureBtn = qs('#kb-capture-toggle', state.root);
  const chatterInput = qs('#kb-chatter-ms', state.root);

  resetBtn.addEventListener('click', () => {
    resetKeyboard();
    resetBtn.blur();
  });

  captureBtn.addEventListener('click', () => {
    state.captureKeys = !state.captureKeys;
    captureBtn.setAttribute('aria-pressed', String(state.captureKeys));
    captureBtn.textContent = state.captureKeys ? msg('kbCaptureOn') : msg('kbCaptureOff');
    captureBtn.blur();
  });

  chatterInput.addEventListener('change', () => {
    const parsed = Number(chatterInput.value);
    state.chatterThresholdMs = Number.isFinite(parsed) ? Math.min(150, Math.max(5, parsed)) : 30;
    chatterInput.value = String(state.chatterThresholdMs);
    const sub = qs('#kb-chatter-count', state.root)?.parentElement?.querySelector('.stat-card__sub');
    if (sub) sub.textContent = `< ${state.chatterThresholdMs} ms`;
  });
}

export function init(rootElement, options = {}) {
  state.root = rootElement;
  state.onStatusUpdate = options.onStatusUpdate || null;

  renderMarkup();
  syncAllKeyVisuals();
  updateStats();
  renderEventLog();
  bindControls();

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', onWindowBlur);
}

export function destroy() {
  window.removeEventListener('keydown', onKeyDown, true);
  window.removeEventListener('keyup', onKeyUp, true);
  window.removeEventListener('blur', onWindowBlur);

  state.pressed.clear();
  if (state.root) {
    state.root.innerHTML = '';
  }
  state.keyEls.clear();
  state.root = null;
}
