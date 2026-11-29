import { msg } from './messages.js';
import { escapeHtml, qs } from './utils.js';

export const PIXEL_COLORS = [
  { id: 'black', hex: '#000000' },
  { id: 'white', hex: '#ffffff' },
  { id: 'red', hex: '#ff0000' },
  { id: 'green', hex: '#00ff00' },
  { id: 'blue', hex: '#0000ff' },
  { id: 'cyan', hex: '#00ffff' },
  { id: 'magenta', hex: '#ff00ff' },
  { id: 'yellow', hex: '#ffff00' },
];

const state = {
  root: null,
  overlay: null,
  hud: null,
  hudTimer: null,
  colorIndex: 0,
  isTesting: false,
  enteredFullscreen: false,
  onStatusUpdate: null,
};

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function exitBrowserFullscreen() {
  if (!getFullscreenElement()) return;
  if (document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  } else if (document.webkitExitFullscreen) {
    document.webkitExitFullscreen();
  }
}

function updateOverlayColor() {
  if (!state.overlay) return;
  const color = PIXEL_COLORS[state.colorIndex];
  const colorInfo = msg('pixelColors')[color.id];
  state.overlay.style.backgroundColor = color.hex;

  if (state.hud) {
    const label = colorInfo?.name || color.id;
    state.hud.textContent = `${label} (${color.hex}) · ${state.colorIndex + 1}/${PIXEL_COLORS.length} · ${msg('pixelHudHint')}`;
  }
}

function showHudTemporarily() {
  if (!state.hud) return;
  state.hud.classList.remove('is-hidden');
  clearTimeout(state.hudTimer);
  state.hudTimer = setTimeout(() => {
    state.hud?.classList.add('is-hidden');
  }, 2500);
}

function nextColor() {
  state.colorIndex = (state.colorIndex + 1) % PIXEL_COLORS.length;
  updateOverlayColor();
}

function prevColor() {
  state.colorIndex = (state.colorIndex - 1 + PIXEL_COLORS.length) % PIXEL_COLORS.length;
  updateOverlayColor();
}

function onOverlayKeyDown(e) {
  if (!state.isTesting) return;

  if (e.code === 'Escape') {
    e.preventDefault();
    endTest();
    return;
  }

  if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'Enter') {
    e.preventDefault();
    nextColor();
    return;
  }

  if (e.code === 'ArrowLeft') {
    e.preventDefault();
    prevColor();
  }
}

function onFullscreenChange() {
  if (!state.isTesting) return;
  const fsEl = getFullscreenElement();
  if (fsEl) {
    state.enteredFullscreen = true;
  } else if (state.enteredFullscreen) {
    // Browser exited fullscreen (e.g. Esc pressed by user)
    endTest();
  }
}

function startTest(startIndex = 0) {
  if (state.isTesting) {
    endTest();
  }

  state.colorIndex = startIndex;
  state.isTesting = true;
  state.enteredFullscreen = false;

  const overlay = document.createElement('div');
  overlay.className = 'pixel-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Fullscreen Dead Pixel Test');

  const hud = document.createElement('div');
  hud.className = 'pixel-overlay__hud';

  overlay.appendChild(hud);
  document.body.appendChild(overlay);

  state.overlay = overlay;
  state.hud = hud;

  updateOverlayColor();
  showHudTemporarily();

  overlay.addEventListener('click', nextColor);
  document.addEventListener('keydown', onOverlayKeyDown);
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);

  if (typeof state.onStatusUpdate === 'function') {
    state.onStatusUpdate(msg('badgeLive'));
  }

  // Request fullscreen synchronously inside click gesture, with CSS fixed overlay fallback.
  try {
    const req = overlay.requestFullscreen?.() ?? overlay.webkitRequestFullscreen?.();
    if (req && typeof req.then === 'function') {
      req.catch(() => {
        // Fallback overlay remains active fullscreen across viewport.
      });
    }
  } catch {
    // Fallback overlay remains active fullscreen across viewport.
  }
}

function endTest() {
  if (!state.isTesting && !state.overlay) return;

  clearTimeout(state.hudTimer);
  state.hudTimer = null;
  state.isTesting = false;
  state.enteredFullscreen = false;

  document.removeEventListener('keydown', onOverlayKeyDown);
  document.removeEventListener('fullscreenchange', onFullscreenChange);
  document.removeEventListener('webkitfullscreenchange', onFullscreenChange);

  exitBrowserFullscreen();

  if (state.overlay) {
    state.overlay.removeEventListener('click', nextColor);
    state.overlay.remove();
    state.overlay = null;
    state.hud = null;
  }

  if (typeof state.onStatusUpdate === 'function') {
    state.onStatusUpdate(msg('badgeReady'));
  }
}

function renderMarkup() {
  const colorDefs = msg('pixelColors');
  const swatchesHtml = PIXEL_COLORS.map((color, idx) => {
    const info = colorDefs[color.id] || { name: color.id, purpose: '' };
    return `
      <button type="button" class="color-swatch" data-color-index="${idx}" title="${escapeHtml(info.purpose)}">
        <span class="color-swatch__chip" style="background: ${color.hex};"></span>
        <span>
          <span class="color-swatch__name">${escapeHtml(info.name)}</span>
          <span class="color-swatch__hex">${escapeHtml(color.hex)} · ${escapeHtml(info.purpose)}</span>
        </span>
      </button>
    `;
  }).join('');

  const tipsHtml = msg('pixelTips')
    .map((tip) => `<li>${escapeHtml(tip)}</li>`)
    .join('');

  state.root.innerHTML = `
    <div class="panel-header">
      <div>
        <h2 class="panel-header__title">${escapeHtml(msg('pixelTitle'))}</h2>
        <p class="panel-header__subtitle">${escapeHtml(msg('pixelSubtitle'))}</p>
      </div>
      <div class="panel-actions">
        <button type="button" id="pixel-start" class="btn btn--primary">
          ${escapeHtml(msg('pixelStartBtn'))}
        </button>
      </div>
    </div>

    <div class="notice notice--info">
      <span>${escapeHtml(msg('pixelControlsNote'))}</span>
    </div>

    <div class="swatch-grid">
      ${swatchesHtml}
    </div>

    <div class="notice notice--warning">
      <span>${escapeHtml(msg('pixelIosNote'))}</span>
    </div>

    <div class="sub-card">
      <h3 class="sub-card__title">${escapeHtml(msg('pixelTipsTitle'))}</h3>
      <ul class="tips-list">
        ${tipsHtml}
      </ul>
    </div>
  `;
}

function bindEvents() {
  qs('#pixel-start', state.root).addEventListener('click', () => {
    startTest(0);
  });

  state.root.querySelectorAll('[data-color-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.colorIndex) || 0;
      startTest(idx);
    });
  });
}

export function init(rootElement, options = {}) {
  state.root = rootElement;
  state.onStatusUpdate = options.onStatusUpdate || null;

  renderMarkup();
  bindEvents();

  if (typeof state.onStatusUpdate === 'function') {
    state.onStatusUpdate(msg('badgeReady'));
  }
}

export function destroy() {
  endTest();
  if (state.root) {
    state.root.innerHTML = '';
  }
  state.root = null;
}
