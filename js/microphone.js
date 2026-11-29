import { msg } from './messages.js';
import { escapeHtml, qs } from './utils.js';

const RECORD_DURATION_MS = 5000;

const state = {
  root: null,
  isRunning: false,
  isRecording: false,
  mode: 'wave',
  rawAudio: true,
  selectedDeviceId: '',
  stream: null,
  ctx: null,
  source: null,
  analyser: null,
  rafId: null,
  mediaRecorder: null,
  recordedChunks: [],
  recordTimeoutId: null,
  recordIntervalId: null,
  recordEndTime: 0,
  objectUrl: null,
  recordedMimeType: 'audio/webm',
  peakLevel: 0,
  onStatusUpdate: null,
};

function getSupportedMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function showError(message) {
  if (!state.root) return;
  const box = qs('#mic-error', state.root);
  if (!box) return;
  box.textContent = message;
  box.hidden = false;
}

function clearError() {
  if (!state.root) return;
  const box = qs('#mic-error', state.root);
  if (!box) return;
  box.textContent = '';
  box.hidden = true;
}

function mapMicError(err) {
  if (!err) return msg('micErrGeneric');
  switch (err.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return msg('micErrDenied');
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return msg('micErrNotFound');
    case 'NotReadableError':
    case 'TrackStartError':
      return msg('micErrNotReadable');
    case 'SecurityError':
      return msg('micErrSecurity');
    default:
      return `${msg('micErrGeneric')} ${err.message || err.name}`;
  }
}

function updateControlsUI() {
  if (!state.root) return;
  const startBtn = qs('#mic-toggle', state.root);
  const recordBtn = qs('#mic-record', state.root);
  const deviceSelect = qs('#mic-device', state.root);
  const rawCheckbox = qs('#mic-raw-audio', state.root);

  if (startBtn) {
    startBtn.textContent = state.isRunning ? msg('micStop') : msg('micStart');
    startBtn.classList.toggle('btn--primary', !state.isRunning);
    startBtn.classList.toggle('btn--danger', state.isRunning);
  }

  if (recordBtn) {
    recordBtn.disabled = !state.isRunning || typeof MediaRecorder === 'undefined';
    if (!state.isRecording) {
      recordBtn.textContent = msg('micRecord');
      recordBtn.classList.remove('btn--danger');
    } else {
      recordBtn.classList.add('btn--danger');
    }
  }

  if (deviceSelect) {
    deviceSelect.disabled = state.isRecording;
  }

  if (rawCheckbox) {
    rawCheckbox.disabled = state.isRecording;
  }

  if (typeof state.onStatusUpdate === 'function') {
    state.onStatusUpdate(state.isRunning ? msg('badgeLive') : msg('badgeStandby'));
  }
}

async function populateDevices() {
  if (!state.root || !navigator.mediaDevices?.enumerateDevices) return;
  const select = qs('#mic-device', state.root);
  if (!select) return;

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioInputs = devices.filter((d) => d.kind === 'audioinput');
    const previous = state.selectedDeviceId;

    select.innerHTML = `<option value="">${escapeHtml(msg('micDefaultDevice'))}</option>`;
    audioInputs.forEach((device, idx) => {
      const option = document.createElement('option');
      option.value = device.deviceId;
      option.textContent = device.label || `Microphone ${idx + 1}`;
      select.appendChild(option);
    });

    if (previous && audioInputs.some((d) => d.deviceId === previous)) {
      select.value = previous;
    } else {
      state.selectedDeviceId = '';
      select.value = '';
    }
  } catch {
    // Device enumeration may be limited before permission is granted.
  }
}

function sizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(300, Math.floor(rect.width * dpr));
  const height = Math.max(140, Math.floor(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height, dpr };
}

function drawIdleCanvas() {
  if (!state.root) return;
  const canvas = qs('#mic-canvas', state.root);
  if (!canvas) return;
  const ctx2d = canvas.getContext('2d');
  const { width, height, dpr } = sizeCanvas(canvas);

  ctx2d.clearRect(0, 0, width, height);
  ctx2d.strokeStyle = 'rgba(139, 147, 161, 0.25)';
  ctx2d.lineWidth = 1.5 * dpr;
  ctx2d.beginPath();
  ctx2d.moveTo(0, height / 2);
  ctx2d.lineTo(width, height / 2);
  ctx2d.stroke();
}

function drawMeter(volumeRatio) {
  if (!state.root) return;
  const pct = Math.min(100, Math.round(volumeRatio * 100));
  if (pct > state.peakLevel) {
    state.peakLevel = pct;
  }

  const bar = qs('#mic-meter-bar', state.root);
  const pctEl = qs('#mic-level-pct', state.root);
  const peakEl = qs('#mic-peak-pct', state.root);

  if (bar) {
    bar.style.width = `${pct}%`;
    bar.classList.toggle('meter__bar--warn', pct > 50 && pct <= 80);
    bar.classList.toggle('meter__bar--hot', pct > 80);
  }
  if (pctEl) {
    const db = volumeRatio > 0.0001 ? Math.max(-60, Math.round(20 * Math.log10(volumeRatio))) : -60;
    pctEl.textContent = `${pct}% (${db} dBFS)`;
  }
  if (peakEl) {
    peakEl.textContent = `${state.peakLevel}%`;
  }
}

function drawWaveform(data, canvas) {
  const ctx2d = canvas.getContext('2d');
  const { width, height, dpr } = sizeCanvas(canvas);

  ctx2d.clearRect(0, 0, width, height);

  // Subtle center reference line
  ctx2d.strokeStyle = 'rgba(139, 147, 161, 0.18)';
  ctx2d.lineWidth = 1 * dpr;
  ctx2d.beginPath();
  ctx2d.moveTo(0, height / 2);
  ctx2d.lineTo(width, height / 2);
  ctx2d.stroke();

  ctx2d.strokeStyle = '#38bdf8';
  ctx2d.lineWidth = 2 * dpr;
  ctx2d.beginPath();

  const sliceWidth = width / data.length;
  let x = 0;
  for (let i = 0; i < data.length; i += 1) {
    const v = data[i] / 128.0;
    const y = (v * height) / 2;
    if (i === 0) {
      ctx2d.moveTo(x, y);
    } else {
      ctx2d.lineTo(x, y);
    }
    x += sliceWidth;
  }
  ctx2d.stroke();
}

function drawFrequency(freqData, canvas) {
  const ctx2d = canvas.getContext('2d');
  const { width, height } = sizeCanvas(canvas);

  ctx2d.clearRect(0, 0, width, height);

  const barCount = 64;
  const step = Math.max(1, Math.floor(freqData.length / 2 / barCount));
  const barWidth = width / barCount;

  for (let i = 0; i < barCount; i += 1) {
    const value = freqData[i * step] || 0;
    const ratio = value / 255;
    const barHeight = Math.max(2, ratio * (height - 8));
    const x = i * barWidth;
    const y = height - barHeight;

    ctx2d.fillStyle = ratio > 0.8 ? '#f87171' : ratio > 0.5 ? '#fbbf24' : '#4ade80';
    ctx2d.fillRect(x + 1, y, Math.max(2, barWidth - 3), barHeight);
  }
}

function renderFrame() {
  if (!state.isRunning || !state.analyser || !state.root) return;

  const timeData = new Uint8Array(state.analyser.fftSize);
  state.analyser.getByteTimeDomainData(timeData);

  // Compute normalized RMS amplitude for the live meter
  let sumSquares = 0;
  for (let i = 0; i < timeData.length; i += 1) {
    const normalized = (timeData[i] - 128) / 128;
    sumSquares += normalized * normalized;
  }
  const rms = Math.sqrt(sumSquares / timeData.length);
  // Scale slightly so normal speech maps clearly across 0–100%
  const visualVolume = Math.min(1, rms * 2.4);
  drawMeter(visualVolume);

  const canvas = qs('#mic-canvas', state.root);
  if (canvas) {
    if (state.mode === 'freq') {
      const freqData = new Uint8Array(state.analyser.frequencyBinCount);
      state.analyser.getByteFrequencyData(freqData);
      drawFrequency(freqData, canvas);
    } else {
      drawWaveform(timeData, canvas);
    }
  }

  state.rafId = requestAnimationFrame(renderFrame);
}

async function startMic() {
  clearError();

  if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    showError(msg('micErrSecurity'));
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia || !(window.AudioContext || window.webkitAudioContext)) {
    showError(msg('micErrUnsupported'));
    return;
  }

  stopMic();

  const audioConstraints = {
    echoCancellation: !state.rawAudio,
    noiseSuppression: !state.rawAudio,
    autoGainControl: !state.rawAudio,
  };
  if (state.selectedDeviceId) {
    audioConstraints.deviceId = { exact: state.selectedDeviceId };
  }

  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
  } catch (err) {
    // Retry without exact deviceId if selected device disappeared
    if (err?.name === 'OverconstrainedError' && state.selectedDeviceId) {
      state.selectedDeviceId = '';
      try {
        state.stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: !state.rawAudio,
            noiseSuppression: !state.rawAudio,
            autoGainControl: !state.rawAudio,
          },
        });
      } catch (retryErr) {
        showError(mapMicError(retryErr));
        return;
      }
    } else {
      showError(mapMicError(err));
      return;
    }
  }

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    state.ctx = new AudioCtx();
    await state.ctx.resume();

    state.source = state.ctx.createMediaStreamSource(state.stream);
    state.analyser = state.ctx.createAnalyser();
    state.analyser.fftSize = 2048;
    state.analyser.smoothingTimeConstant = 0.8;

    // Never connect source -> ctx.destination to avoid speaker feedback.
    state.source.connect(state.analyser);

    state.isRunning = true;
    state.peakLevel = 0;
    await populateDevices();
    updateControlsUI();
    renderFrame();
  } catch (err) {
    stopMic();
    showError(mapMicError(err));
  }
}

function clearRecordingTimers() {
  if (state.recordTimeoutId) {
    clearTimeout(state.recordTimeoutId);
    state.recordTimeoutId = null;
  }
  if (state.recordIntervalId) {
    clearInterval(state.recordIntervalId);
    state.recordIntervalId = null;
  }
}

function stopRecording() {
  clearRecordingTimers();
  if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
    try {
      state.mediaRecorder.stop();
    } catch {
      // Ignore already stopped recorder.
    }
  }
  state.isRecording = false;
  updateControlsUI();
}

function startRecording() {
  if (!state.isRunning || !state.stream) return;
  if (typeof MediaRecorder === 'undefined') {
    showError(msg('micRecorderUnsupported'));
    return;
  }

  clearError();
  state.recordedChunks = [];

  const mimeType = getSupportedMimeType();
  try {
    state.mediaRecorder = mimeType
      ? new MediaRecorder(state.stream, { mimeType })
      : new MediaRecorder(state.stream);
    state.recordedMimeType = state.mediaRecorder.mimeType || mimeType || 'audio/webm';
  } catch (err) {
    showError(mapMicError(err));
    return;
  }

  state.mediaRecorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      state.recordedChunks.push(e.data);
    }
  };

  state.mediaRecorder.onstop = () => {
    clearRecordingTimers();
    state.isRecording = false;

    if (!state.root || state.recordedChunks.length === 0) {
      updateControlsUI();
      return;
    }

    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = null;
    }

    const blob = new Blob(state.recordedChunks, { type: state.recordedMimeType });
    state.objectUrl = URL.createObjectURL(blob);

    const audioEl = qs('#mic-playback', state.root);
    const placeholderEl = qs('#mic-no-clip', state.root);
    const downloadEl = qs('#mic-download', state.root);

    if (audioEl) {
      audioEl.src = state.objectUrl;
      audioEl.hidden = false;
    }
    if (placeholderEl) {
      placeholderEl.hidden = true;
    }
    if (downloadEl) {
      const ext = state.recordedMimeType.includes('mp4') ? 'm4a' : 'webm';
      downloadEl.href = state.objectUrl;
      downloadEl.download = `hardwarelab-mic-test.${ext}`;
      downloadEl.hidden = false;
    }

    updateControlsUI();
  };

  state.isRecording = true;
  state.recordEndTime = Date.now() + RECORD_DURATION_MS;
  state.mediaRecorder.start();

  const updateCountdown = () => {
    if (!state.root || !state.isRecording) return;
    const remainingSec = Math.max(0, Math.ceil((state.recordEndTime - Date.now()) / 1000));
    const btn = qs('#mic-record', state.root);
    if (btn) {
      btn.textContent = `${msg('micStopRecord')} (${remainingSec}s)`;
    }
  };

  updateCountdown();
  state.recordIntervalId = setInterval(updateCountdown, 250);
  state.recordTimeoutId = setTimeout(() => {
    stopRecording();
  }, RECORD_DURATION_MS);

  updateControlsUI();
}

function stopMic() {
  stopRecording();

  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }

  if (state.source) {
    try {
      state.source.disconnect();
    } catch {
      // Ignore disconnect errors.
    }
    state.source = null;
  }

  if (state.stream) {
    state.stream.getTracks().forEach((track) => track.stop());
    state.stream = null;
  }

  if (state.ctx) {
    state.ctx.close().catch(() => {});
    state.ctx = null;
  }

  state.analyser = null;
  state.isRunning = false;

  drawMeter(0);
  drawIdleCanvas();
  updateControlsUI();
}

function renderMarkup() {
  state.root.innerHTML = `
    <div class="panel-header">
      <div>
        <h2 class="panel-header__title">${escapeHtml(msg('micTitle'))}</h2>
        <p class="panel-header__subtitle">${escapeHtml(msg('micSubtitle'))}</p>
      </div>
      <div class="panel-actions">
        <button type="button" id="mic-toggle" class="btn btn--primary">
          ${escapeHtml(msg('micStart'))}
        </button>
        <button type="button" id="mic-record" class="btn" disabled>
          ${escapeHtml(msg('micRecord'))}
        </button>
      </div>
    </div>

    <div class="notice notice--success">
      <span>${escapeHtml(msg('micPrivacyNote'))}</span>
    </div>

    <div class="notice notice--info">
      <span>${escapeHtml(msg('micFeedbackNote'))}</span>
    </div>

    <div id="mic-error" class="notice notice--danger" role="alert" hidden></div>

    <div class="mic-controls">
      <label class="inline-setting">
        <span>${escapeHtml(msg('micDeviceLabel'))}:</span>
        <select id="mic-device" class="select-input">
          <option value="">${escapeHtml(msg('micDefaultDevice'))}</option>
        </select>
      </label>

      <label class="inline-setting">
        <input type="checkbox" id="mic-raw-audio" ${state.rawAudio ? 'checked' : ''}>
        <span>${escapeHtml(msg('micRawToggle'))}</span>
      </label>
    </div>

    <div class="meter-box">
      <div class="meter__header">
        <strong>${escapeHtml(msg('micVolumeLabel'))}: <span id="mic-level-pct" class="mono">0% (-60 dBFS)</span></strong>
        <div class="panel-actions">
          <span>${escapeHtml(msg('micPeakLabel'))}: <strong id="mic-peak-pct" class="mono">0%</strong></span>
          <button type="button" id="mic-reset-peak" class="btn btn--ghost btn--sm">
            ${escapeHtml(msg('micResetPeak'))}
          </button>
        </div>
      </div>
      <div class="meter__track" aria-hidden="true">
        <div id="mic-meter-bar" class="meter__bar"></div>
      </div>
      <div class="meter__scale">
        <span>0% (Quiet)</span>
        <span>50% (Normal)</span>
        <span>80% (Hot)</span>
        <span>100% (Clip)</span>
      </div>
    </div>

    <div class="canvas-wrap">
      <div class="canvas-wrap__header">
        <strong>${escapeHtml(state.mode === 'freq' ? msg('micModeFreq') : msg('micModeWave'))}</strong>
        <div class="panel-actions">
          <button type="button" id="mic-mode-wave" class="btn btn--sm ${state.mode === 'wave' ? 'btn--primary' : ''}">
            ${escapeHtml(msg('micModeWave'))}
          </button>
          <button type="button" id="mic-mode-freq" class="btn btn--sm ${state.mode === 'freq' ? 'btn--primary' : ''}">
            ${escapeHtml(msg('micModeFreq'))}
          </button>
        </div>
      </div>
      <canvas id="mic-canvas" class="mic-canvas" aria-label="Live microphone audio visualizer"></canvas>
    </div>

    <div class="recorder-box">
      <div>
        <strong>${escapeHtml(msg('micPlaybackLabel'))}</strong>
        <p id="mic-no-clip" class="stat-card__sub">${escapeHtml(msg('micNoClip'))}</p>
      </div>
      <div class="panel-actions">
        <audio id="mic-playback" controls hidden></audio>
        <a id="mic-download" class="btn btn--sm" hidden>${escapeHtml(msg('micDownloadClip'))}</a>
      </div>
    </div>
  `;
}

function bindEvents() {
  qs('#mic-toggle', state.root).addEventListener('click', () => {
    if (state.isRunning) {
      stopMic();
    } else {
      startMic();
    }
  });

  qs('#mic-record', state.root).addEventListener('click', () => {
    if (state.isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  });

  qs('#mic-reset-peak', state.root).addEventListener('click', () => {
    state.peakLevel = 0;
    const peakEl = qs('#mic-peak-pct', state.root);
    if (peakEl) peakEl.textContent = '0%';
  });

  qs('#mic-device', state.root).addEventListener('change', (e) => {
    state.selectedDeviceId = e.target.value;
    if (state.isRunning) {
      startMic();
    }
  });

  qs('#mic-raw-audio', state.root).addEventListener('change', (e) => {
    state.rawAudio = e.target.checked;
    if (state.isRunning) {
      startMic();
    }
  });

  const waveBtn = qs('#mic-mode-wave', state.root);
  const freqBtn = qs('#mic-mode-freq', state.root);
  const modeTitle = qs('.canvas-wrap__header strong', state.root);

  waveBtn.addEventListener('click', () => {
    state.mode = 'wave';
    waveBtn.classList.add('btn--primary');
    freqBtn.classList.remove('btn--primary');
    if (modeTitle) modeTitle.textContent = msg('micModeWave');
  });

  freqBtn.addEventListener('click', () => {
    state.mode = 'freq';
    freqBtn.classList.add('btn--primary');
    waveBtn.classList.remove('btn--primary');
    if (modeTitle) modeTitle.textContent = msg('micModeFreq');
  });
}

function onDeviceChange() {
  populateDevices();
}

function onPageHide() {
  stopMic();
}

export function init(rootElement, options = {}) {
  state.root = rootElement;
  state.onStatusUpdate = options.onStatusUpdate || null;

  renderMarkup();
  bindEvents();
  drawIdleCanvas();
  populateDevices();
  updateControlsUI();

  navigator.mediaDevices?.addEventListener?.('devicechange', onDeviceChange);
  window.addEventListener('pagehide', onPageHide);
}

export function destroy() {
  navigator.mediaDevices?.removeEventListener?.('devicechange', onDeviceChange);
  window.removeEventListener('pagehide', onPageHide);

  stopMic();

  if (state.objectUrl) {
    URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = null;
  }

  if (state.root) {
    state.root.innerHTML = '';
  }
  state.root = null;
}
