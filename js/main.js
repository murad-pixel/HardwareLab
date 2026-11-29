import * as keyboard from './keyboard.js';
import * as microphone from './microphone.js';
import * as pixel from './pixel.js';
import { initLanguage, msg, toggleLang } from './messages.js';
import { qsa, qs } from './utils.js';

const MODULES = {
  keyboard,
  microphone,
  pixel,
};

const TAB_ORDER = ['keyboard', 'microphone', 'pixel'];

let activeTab = null;

function updateCardBadge(tabName, text) {
  const badge = qs(`[data-status-badge="${tabName}"]`);
  if (badge) {
    badge.textContent = text;
  }
}

function applyStaticTranslations() {
  qsa('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = msg(key);
  });

  if (activeTab !== 'keyboard') updateCardBadge('keyboard', msg('badgeStandby'));
  if (activeTab !== 'microphone') updateCardBadge('microphone', msg('badgeStandby'));
  if (activeTab !== 'pixel') updateCardBadge('pixel', msg('badgeReady'));
}

function switchTab(name, { updateHash = true } = {}) {
  if (!MODULES[name] || name === activeTab) return;

  if (activeTab) {
    MODULES[activeTab].destroy();
    const prevPanel = qs(`#${activeTab}`);
    if (prevPanel) prevPanel.hidden = true;
  }

  qsa('[role="tab"]').forEach((tabBtn) => {
    const isSelected = tabBtn.dataset.tab === name;
    tabBtn.setAttribute('aria-selected', String(isSelected));
    tabBtn.tabIndex = isSelected ? 0 : -1;
  });

  const nextPanel = qs(`#${name}`);
  if (nextPanel) {
    nextPanel.hidden = false;
    updateCardBadge(name, name === 'pixel' ? msg('badgeReady') : msg('badgeActive'));
    MODULES[name].init(nextPanel, {
      onStatusUpdate: (statusText) => updateCardBadge(name, statusText),
    });
  }

  activeTab = name;
  applyStaticTranslations();

  if (updateHash && location.hash !== `#${name}`) {
    history.replaceState(null, '', `#${name}`);
  }
}

function onTabListKeyDown(e) {
  const currentTab = e.target.closest('[role="tab"]');
  if (!currentTab) return;

  const idx = TAB_ORDER.indexOf(currentTab.dataset.tab);
  if (idx === -1) return;

  let nextIdx = null;
  if (e.key === 'ArrowRight') {
    nextIdx = (idx + 1) % TAB_ORDER.length;
  } else if (e.key === 'ArrowLeft') {
    nextIdx = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
  } else if (e.key === 'Home') {
    nextIdx = 0;
  } else if (e.key === 'End') {
    nextIdx = TAB_ORDER.length - 1;
  }

  if (nextIdx === null) return;
  e.preventDefault();
  const nextName = TAB_ORDER[nextIdx];
  const nextBtn = qs(`[data-tab="${nextName}"]`);
  nextBtn?.focus();
  switchTab(nextName);
}

function resolveInitialTab() {
  const hashName = location.hash.replace('#', '').trim();
  return MODULES[hashName] ? hashName : 'keyboard';
}

function bootstrap() {
  initLanguage();
  applyStaticTranslations();

  const tabList = qs('[role="tablist"]');
  tabList?.addEventListener('click', (e) => {
    const btn = e.target.closest('[role="tab"]');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });
  tabList?.addEventListener('keydown', onTabListKeyDown);

  qs('#lang-toggle')?.addEventListener('click', () => {
    toggleLang();
    applyStaticTranslations();
    if (activeTab) {
      const current = activeTab;
      MODULES[current].destroy();
      const panel = qs(`#${current}`);
      MODULES[current].init(panel, {
        onStatusUpdate: (statusText) => updateCardBadge(current, statusText),
      });
    }
  });

  window.addEventListener('hashchange', () => {
    const target = resolveInitialTab();
    if (target !== activeTab) {
      switchTab(target, { updateHash: false });
    }
  });

  switchTab(resolveInitialTab(), { updateHash: false });
}

bootstrap();
