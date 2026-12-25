/* SpineSafe Pro v3 — Zero-Jump In-Place Gym Engine, Wall-Clock Timers, English Set Tracker & Auto-Advance */
(function () {
  const STORE_KEY = 'spinesafe_state_v2';
  const DATA = window.TRAINING_DATA;

  const defaultState = {
    selectedDayId: 'day1',
    openExId: null,
    openGuides: {},      // { [exId]: boolean } -> extra text tips
    hideVideo: false,    // false = live short form video is ALWAYS visible on open exercise!
    soundOn: true,
    lightMode: false,
    todayPain: 1,
    completedSets: {},   // { [exId]: [true, false, ...] }
    setLogs: {},         // { [exId]: [{ w: '45', r: '10' }, ...] }
    customSetCounts: {}, // { [exId]: number }
    lastSession: {},     // { [exId]: { date, sets: [{w, r}], pain } }
    prs: {},             // { [exId]: { maxWeight, bestRepsAtMax, est1RM } }
    history: [],         // [{ date, dayId, dayTitle, durationSec, doneSets, totalVolume, pain }]
    dailyNutrition: {},  // { 'YYYY-MM-DD': { protein: 0, waterL: 0 } }
    healthLogs: [],      // [{ date, weight, pain }]
    calcWeight: DATA.profile.weightKg,
    calcHeight: DATA.profile.heightCm,
    calcAge: DATA.profile.age
  };

  // Convert any Persian/Arabic digits (۰-۹ / ٠-٩) into standard English digits (0-9)
  function toEnDigits(val) {
    return String(val ?? '')
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/٫/g, '.');
  }

  function cleanNumStr(val, allowDecimal = true) {
    const en = toEnDigits(val).replace(',', '.');
    if (!allowDecimal) return en.replace(/[^0-9]/g, '');
    const parts = en.replace(/[^0-9.]/g, '').split('.');
    return parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : parts[0];
  }

  function parseNum(v, fallback = 0) {
    const n = parseFloat(toEnDigits(v).replace(',', '.'));
    return Number.isFinite(n) ? n : fallback;
  }

  function roundHalf(num) {
    return Math.round(num * 2) / 2;
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function cloneObj(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return cloneObj(defaultState);
      return { ...cloneObj(defaultState), ...JSON.parse(raw) };
    } catch {
      return cloneObj(defaultState);
    }
  }

  let state = loadState();
  const activePlayers = new Map(); // exId -> ExercisePlayer

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {}
  }

  // --- Toast ---
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  // --- Dual-Engine Gym Alarm Sound (Loud Multi-Harmonic Web Audio + Pre-Unlocked Offline WAV Audio!) ---
  let audioCtx = null;
  let alarmAudioEl = null;
  let audioPrimed = false;

  // Generate an offline PCM WAV alarm bell data URI (3 crisp rising gym chimes, 100% offline!)
  function buildAlarmWavUri() {
    try {
      const sr = 22050;
      const durSec = 1.25;
      const numSamples = Math.floor(sr * durSec);
      const buf = new ArrayBuffer(44 + numSamples * 2);
      const view = new DataView(buf);
      const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + numSamples * 2, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sr, true);
      view.setUint32(28, sr * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, 'data');
      view.setUint32(40, numSamples * 2, true);

      // 3 crisp gym bell chimes at 0.00s (880Hz), 0.32s (1175Hz), 0.64s (1568Hz)
      const notes = [
        { t0: 0.00, len: 0.28, f: 880 },
        { t0: 0.30, len: 0.28, f: 1174.66 },
        { t0: 0.60, len: 0.60, f: 1567.98 }
      ];
      for (let i = 0; i < numSamples; i++) {
        const t = i / sr;
        let val = 0;
        for (const n of notes) {
          if (t >= n.t0 && t < n.t0 + n.len) {
            const lt = t - n.t0;
            const env = Math.min(1, lt * 120) * Math.exp(-lt * 5.2);
            val += (Math.sin(2 * Math.PI * n.f * lt) * 0.65
                  + Math.sin(2 * Math.PI * n.f * 2 * lt) * 0.25
                  + Math.sin(2 * Math.PI * n.f * 3 * lt) * 0.10) * env;
          }
        }
        const clamped = Math.max(-1, Math.min(1, val * 0.92));
        view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
      }
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 4096) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 4096));
      }
      return 'data:audio/wav;base64,' + btoa(bin);
    } catch {
      return null;
    }
  }

  function ensureAudio() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (!alarmAudioEl) {
        const uri = buildAlarmWavUri();
        if (uri) {
          alarmAudioEl = new Audio(uri);
          alarmAudioEl.preload = 'auto';
          alarmAudioEl.volume = 1.0;
        }
      }
      // Prime HTML5 Audio silently on a direct user gesture so iOS/Android allows playing when timer finishes!
      if (alarmAudioEl && !audioPrimed) {
        audioPrimed = true;
        alarmAudioEl.muted = true;
        const p = alarmAudioEl.play();
        if (p && p.then) {
          p.then(() => {
            alarmAudioEl.pause();
            alarmAudioEl.currentTime = 0;
            alarmAudioEl.muted = false;
          }).catch(() => {
            alarmAudioEl.muted = false;
            audioPrimed = false;
          });
        }
      }
    } catch {}
  }
  document.addEventListener('pointerdown', ensureAudio, { passive: true });

  function beep(freq = 880, dur = 0.16, type = 'triangle', vol = 0.6) {
    if (!state.soundOn) return;
    try {
      ensureAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {}
  }

  function playFinishChime() {
    if (!state.soundOn) {
      if (navigator.vibrate) navigator.vibrate([250, 100, 250, 100, 350]);
      return;
    }
    // 1. Play pre-unlocked loud offline WAV gym bell (works best on iOS/Android!)
    let playedWav = false;
    try {
      if (alarmAudioEl) {
        alarmAudioEl.muted = false;
        alarmAudioEl.volume = 1.0;
        alarmAudioEl.currentTime = 0;
        const p = alarmAudioEl.play();
        if (p && p.catch) p.catch(() => {});
        playedWav = true;
      }
    } catch {}

    // 2. Also fire Web Audio loud 3-note gym bell (fallback / crisp boost)
    if (!playedWav) {
      beep(880, 0.24, 'triangle', 0.85);
      setTimeout(() => beep(1174.66, 0.24, 'triangle', 0.85), 260);
      setTimeout(() => beep(1567.98, 0.55, 'triangle', 0.9), 520);
    } else {
      setTimeout(() => beep(1567.98, 0.35, 'sine', 0.45), 600);
    }
    if (navigator.vibrate) navigator.vibrate([260, 100, 260, 100, 400]);
  }

  function playBoxingBell() {
    if (!state.soundOn) return;
    beep(1046, 0.55, 'triangle', 0.85);
    setTimeout(() => beep(1568, 0.55, 'sine', 0.65), 25);
    if (navigator.vibrate) navigator.vibrate([260, 90, 260]);
  }

  function playHiitCue(isSprint) {
    if (!state.soundOn) return;
    if (isSprint) {
      beep(980, 0.2, 'sawtooth', 0.7);
      setTimeout(() => beep(1320, 0.32, 'sawtooth', 0.8), 200);
      if (navigator.vibrate) navigator.vibrate([240, 70, 240]);
    } else {
      beep(587, 0.3, 'triangle', 0.65);
      if (navigator.vibrate) navigator.vibrate([160]);
    }
  }

  // --- Wall-Clock Session Stopwatch (Never drifts when phone locks) ---
  let sessionStartedAt = null;
  let sessionAccumSec = 0;
  let sessionTickId = null;

  function getSessionElapsedSec() {
    if (!sessionStartedAt) return sessionAccumSec;
    return sessionAccumSec + Math.floor((Date.now() - sessionStartedAt) / 1000);
  }

  function startSessionIfIdle() {
    if (sessionStartedAt) return;
    sessionStartedAt = Date.now();
    if (!sessionTickId) {
      sessionTickId = setInterval(() => {
        const str = fmtTime(getSessionElapsedSec());
        document.getElementById('sessionClock').textContent = str;
        syncHeaderSub();
      }, 1000);
    }
  }

  function resetSessionClock() {
    if (sessionTickId) clearInterval(sessionTickId);
    sessionTickId = null;
    sessionStartedAt = null;
    sessionAccumSec = 0;
    document.getElementById('sessionClock').textContent = '00:00';
  }

  // --- Wall-Clock Rest / Work Countdown Timer (Starts immediately on tick!) ---
  let timerId = null;
  let timerEndAt = 0;
  let timerTotalSec = 60;
  let timerPresetSec = 60;
  let timerMode = 'rest';
  let timerLabel = 'REST';
  let lastBeepSec = -1;

  const topTimerBar = document.getElementById('topTimerBar');
  const ttLabel = document.getElementById('ttLabel');
  const ttClock = document.getElementById('ttClock');
  const ttProgress = document.getElementById('ttProgress');
  const mainRestClock = document.getElementById('mainRestClock');
  const mainRestStatus = document.getElementById('mainRestStatus');

  function getRemainingSec() {
    if (!timerEndAt) return 0;
    return Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
  }

  function renderActiveTimer() {
    const rem = getRemainingSec();
    const str = fmtTime(rem);
    ttClock.textContent = str;
    ttLabel.textContent = timerLabel;
    const pct = timerTotalSec > 0 ? Math.max(0, Math.min(100, ((timerEndAt - Date.now()) / (timerTotalSec * 1000)) * 100)) : 0;
    ttProgress.style.width = `${pct.toFixed(1)}%`;
    if (timerMode === 'rest') {
      mainRestClock.textContent = str;
    }
  }

  function startCountdown(seconds, label = 'REST', mode = 'rest') {
    ensureAudio();
    const dur = Math.max(5, Number(seconds) || 60);
    if (timerId) clearInterval(timerId);
    timerTotalSec = dur;
    timerEndAt = Date.now() + dur * 1000;
    timerLabel = label;
    timerMode = mode;
    lastBeepSec = -1;

    topTimerBar.classList.toggle('work-mode', mode === 'work');
    topTimerBar.classList.add('visible');
    mainRestStatus.textContent = mode === 'rest' ? `Resting (${dur}s)...` : label;
    renderActiveTimer();
    beep(660, 0.11, 'triangle', 0.5);

    timerId = setInterval(tickCountdown, 250);
  }

  function tickCountdown() {
    const rem = getRemainingSec();
    renderActiveTimer();

    if (rem > 0 && rem <= 3 && rem !== lastBeepSec) {
      lastBeepSec = rem;
      beep(880, 0.12, 'triangle', 0.65);
    }

    if (rem <= 0) {
      clearInterval(timerId);
      timerId = null;
      timerEndAt = 0;
      playFinishChime();
      ttClock.textContent = '00:00';
      ttLabel.textContent = timerMode === 'rest' ? 'GO NEXT SET! 💪' : 'DONE! ✓';
      ttProgress.style.width = '0%';
      mainRestStatus.textContent = 'Rest complete — Ready for next set! 💪';
      showToast(timerMode === 'rest' ? '⏱️ استراحت تمام شد — برو ست بعدی! 💪' : '✅ زمان حرکت تمام شد!');
      setTimeout(() => {
        if (!timerId) topTimerBar.classList.remove('visible');
      }, 3200);
    }
  }

  function adjustCountdown(deltaSec) {
    if (timerId && timerEndAt) {
      const nextRem = Math.max(3, getRemainingSec() + deltaSec);
      timerEndAt = Date.now() + nextRem * 1000;
      timerTotalSec = Math.max(timerTotalSec, nextRem);
      renderActiveTimer();
    } else {
      timerPresetSec = Math.max(10, timerPresetSec + deltaSec);
      mainRestClock.textContent = fmtTime(timerPresetSec);
    }
  }

  function stopCountdown() {
    if (timerId) clearInterval(timerId);
    timerId = null;
    timerEndAt = 0;
    topTimerBar.classList.remove('visible');
    mainRestClock.textContent = fmtTime(timerPresetSec);
    mainRestStatus.textContent = 'Timer stopped';
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && timerId) tickCountdown();
  });

  document.getElementById('ttMinus').addEventListener('click', () => adjustCountdown(-15));
  document.getElementById('ttPlus').addEventListener('click', () => adjustCountdown(15));
  document.getElementById('ttSkip').addEventListener('click', stopCountdown);

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      timerPresetSec = Number(btn.dataset.rest);
      if (!timerId) mainRestClock.textContent = fmtTime(timerPresetSec);
    });
  });

  document.getElementById('btnStartRest').addEventListener('click', () => startCountdown(timerPresetSec, 'REST TIMER', 'rest'));
  document.getElementById('btnAddRest').addEventListener('click', () => adjustCountdown(15));
  document.getElementById('btnSubRest').addEventListener('click', () => adjustCountdown(-15));
  document.getElementById('btnResetRest').addEventListener('click', stopCountdown);
  document.getElementById('btnTestAlarm').addEventListener('click', () => {
    ensureAudio();
    if (!state.soundOn) {
      state.soundOn = true;
      saveState();
      syncTopButtons();
    }
    playFinishChime();
    showToast('🔔 زنگ پایان تایمر تست شد!');
  });

  // --- HIIT Bike & Boxing Timers (Wall-Clock Accurate) ---
  let hiitTimer = null;
  let hiitState = { running: false, round: 1, totalRounds: 8, isRest: false, phaseEndAt: 0, workSec: 30, restSec: 60 };

  function renderHiitUI() {
    const rem = hiitState.running ? Math.max(0, Math.ceil((hiitState.phaseEndAt - Date.now()) / 1000)) : hiitState.workSec;
    const clock = document.getElementById('hiitClock');
    const badge = document.getElementById('hiitPhaseBadge');
    clock.textContent = fmtTime(rem);
    if (!hiitState.running) {
      badge.textContent = `Ready — Round 1 / ${hiitState.totalRounds}`;
      clock.style.color = '#38bdf8';
    } else if (hiitState.isRest) {
      badge.textContent = `😌 EASY SPIN — Round ${hiitState.round} / ${hiitState.totalRounds}`;
      clock.style.color = '#4ade80';
    } else {
      badge.textContent = `🔥 SPRINT HARD! — Round ${hiitState.round} / ${hiitState.totalRounds}`;
      clock.style.color = '#fbbf24';
    }
  }

  document.getElementById('btnStartHiit').addEventListener('click', () => {
    if (hiitTimer) clearInterval(hiitTimer);
    hiitState.totalRounds = Number(document.getElementById('hiitRounds').value);
    hiitState.workSec = Number(document.getElementById('hiitWork').value);
    hiitState.restSec = Number(document.getElementById('hiitRest').value);
    hiitState.round = 1;
    hiitState.isRest = false;
    hiitState.running = true;
    hiitState.phaseEndAt = Date.now() + hiitState.workSec * 1000;
    playHiitCue(true);
    renderHiitUI();

    hiitTimer = setInterval(() => {
      const rem = Math.ceil((hiitState.phaseEndAt - Date.now()) / 1000);
      if (rem <= 0) {
        if (!hiitState.isRest) {
          if (hiitState.round >= hiitState.totalRounds) {
            clearInterval(hiitTimer);
            hiitTimer = null;
            hiitState.running = false;
            playFinishChime();
            document.getElementById('hiitPhaseBadge').textContent = 'HIIT Complete! 🔥';
            document.getElementById('hiitClock').textContent = '00:00';
            return;
          }
          hiitState.isRest = true;
          hiitState.phaseEndAt = Date.now() + hiitState.restSec * 1000;
          playHiitCue(false);
        } else {
          hiitState.isRest = false;
          hiitState.round++;
          hiitState.phaseEndAt = Date.now() + hiitState.workSec * 1000;
          playHiitCue(true);
        }
      }
      renderHiitUI();
    }, 250);
  });

  document.getElementById('btnStopHiit').addEventListener('click', () => {
    if (hiitTimer) clearInterval(hiitTimer);
    hiitTimer = null;
    hiitState.running = false;
    hiitState.totalRounds = Number(document.getElementById('hiitRounds').value);
    hiitState.workSec = Number(document.getElementById('hiitWork').value);
    renderHiitUI();
  });

  let boxTimer = null;
  let boxState = { running: false, round: 1, totalRounds: 3, isRest: false, phaseEndAt: 0, workSec: 120, restSec: 60 };

  function renderBoxingUI() {
    const rem = boxState.running ? Math.max(0, Math.ceil((boxState.phaseEndAt - Date.now()) / 1000)) : boxState.workSec;
    const clock = document.getElementById('boxClock');
    const badge = document.getElementById('boxPhaseBadge');
    clock.textContent = fmtTime(rem);
    if (!boxState.running) {
      badge.textContent = `Ready — Round 1 / ${boxState.totalRounds}`;
      clock.style.color = '#fbbf24';
    } else if (boxState.isRest) {
      badge.textContent = `Rest — Next: Round ${boxState.round + 1}`;
      clock.style.color = '#4ade80';
    } else {
      badge.textContent = `🥊 ROUND ${boxState.round} / ${boxState.totalRounds}`;
      clock.style.color = '#fbbf24';
    }
  }

  document.getElementById('btnStartBox').addEventListener('click', () => {
    if (boxTimer) clearInterval(boxTimer);
    boxState.totalRounds = Number(document.getElementById('boxRounds').value);
    boxState.workSec = Number(document.getElementById('boxWork').value);
    boxState.round = 1;
    boxState.isRest = false;
    boxState.running = true;
    boxState.phaseEndAt = Date.now() + boxState.workSec * 1000;
    playBoxingBell();
    renderBoxingUI();

    boxTimer = setInterval(() => {
      const rem = Math.ceil((boxState.phaseEndAt - Date.now()) / 1000);
      if (rem <= 0) {
        playBoxingBell();
        if (!boxState.isRest) {
          if (boxState.round >= boxState.totalRounds) {
            clearInterval(boxTimer);
            boxTimer = null;
            boxState.running = false;
            document.getElementById('boxPhaseBadge').textContent = 'Boxing Complete! 🔥';
            document.getElementById('boxClock').textContent = '00:00';
            return;
          }
          boxState.isRest = true;
          boxState.phaseEndAt = Date.now() + boxState.restSec * 1000;
        } else {
          boxState.isRest = false;
          boxState.round++;
          boxState.phaseEndAt = Date.now() + boxState.workSec * 1000;
        }
      }
      renderBoxingUI();
    }, 250);
  });

  document.getElementById('btnStopBox').addEventListener('click', () => {
    if (boxTimer) clearInterval(boxTimer);
    boxTimer = null;
    boxState.running = false;
    boxState.totalRounds = Number(document.getElementById('boxRounds').value);
    boxState.workSec = Number(document.getElementById('boxWork').value);
    renderBoxingUI();
  });

  // --- Program, Set & Smart Progressive Overload Helpers ---
  function getAllPrograms() {
    return [DATA.warmup, ...DATA.days];
  }

  function getCurrentProgram() {
    return getAllPrograms().find((p) => p.id === state.selectedDayId) || DATA.days[0];
  }

  function getSetCount(ex) {
    return state.customSetCounts[ex.id] || ex.sets;
  }

  function getDoneCount(ex) {
    const cnt = getSetCount(ex);
    const arr = state.completedSets[ex.id] || [];
    let c = 0;
    for (let i = 0; i < cnt; i++) if (arr[i]) c++;
    return c;
  }

  function isExDone(ex) {
    return getDoneCount(ex) >= getSetCount(ex);
  }

  function getSetEntry(ex, idx) {
    const logs = state.setLogs[ex.id] || [];
    const fallbackW = ex.defaultWeight != null ? String(ex.defaultWeight) : '';
    const fallbackR = ex.timed
      ? (ex.workSeconds >= 120 && ex.workSeconds % 60 === 0 ? `${ex.workSeconds / 60}m` : `${ex.workSeconds}s`)
      : String(ex.minReps || 10);
    const rawW = logs[idx]?.w !== undefined ? toEnDigits(logs[idx].w) : fallbackW;
    const rawR = logs[idx]?.r !== undefined ? toEnDigits(logs[idx].r) : fallbackR;
    return { w: rawW, r: rawR };
  }

  function computeOverloadAdvice(ex) {
    if (ex.defaultWeight == null || ex.timed) return null;

    const minR = ex.minReps || 8;
    const maxR = ex.maxReps || 12;
    const step = ex.stepKg || 2.5;
    const setCount = getSetCount(ex);

    const last = state.lastSession[ex.id];
    const currentLogs = [];
    const checks = state.completedSets[ex.id] || [];
    let allCheckedToday = true;
    for (let i = 0; i < setCount; i++) {
      const e = getSetEntry(ex, i);
      currentLogs.push({ w: parseNum(e.w, ex.defaultWeight), r: parseNum(e.r, minR) });
      if (!checks[i]) allCheckedToday = false;
    }

    const activeWeight = currentLogs[0]?.w || ex.defaultWeight;
    const refSets = allCheckedToday ? currentLogs : (last?.sets?.length ? last.sets : currentLogs);
    const refWeight = refSets[0]?.w || activeWeight;
    const allHitMax = refSets.length >= ex.sets && refSets.every((s) => s.r >= maxR && s.w >= refWeight);
    const anyBelowMin = refSets.some((s) => s.r > 0 && s.r < minR);

    if (state.todayPain >= 4) {
      const safeW = Math.max(2, roundHalf(activeWeight * 0.85));
      return {
        mode: 'deload',
        badge: `🛡️ Spine Safe Mode (-15% → ${safeW} kg)`,
        desc: `درد کمر امروز بالاست — با ${safeW} kg و کنترل آهسته بزن تا کمر تحریک نشود.`,
        targetWeight: safeW,
        targetReps: minR,
        btnLabel: `Use ${safeW} kg`
      };
    }

    if (allHitMax && (last || allCheckedToday)) {
      const nextW = roundHalf(refWeight + step);
      return {
        mode: 'levelup',
        badge: `⬆️ LEVEL UP READY: ${nextW} kg (+${step} kg)`,
        desc: `همه ست‌ها به سقف ${maxR} تکرار رسید! برای جلسه بعد وزنه را روی ${nextW} kg بگذار و از ${minR} تکرار شروع کن.`,
        targetWeight: nextW,
        targetReps: minR,
        btnLabel: `Apply ${nextW} kg`
      };
    }

    if (anyBelowMin && (last || allCheckedToday)) {
      const dropW = Math.max(2, roundHalf(refWeight - step));
      return {
        mode: 'deload',
        badge: `⚖️ Form Check (${minR}–${maxR} reps)`,
        desc: `تکرار زیر ${minR} بود — یا وزنه را روی ${dropW} kg تنظیم کن یا همین وزنه را تا ${minR} تکرار تثبیت کن.`,
        targetWeight: dropW,
        targetReps: minR,
        btnLabel: `Set ${dropW} kg`
      };
    }

    return {
      mode: 'build',
      badge: `🎯 Goal: ${activeWeight} kg × ${maxR} reps (all sets) → +${step} kg`,
      desc: `با ${activeWeight} kg همه ست‌ها را به ${maxR} تکرار تمیز برسان تا اپ خودکار +${step} kg اضافه کند.`,
      targetWeight: null,
      targetReps: null,
      btnLabel: null
    };
  }

  // --- Summary & Header Updates (Zero DOM Rebuild!) ---
  function computeDayStats(prog) {
    let totalSets = 0;
    let doneSets = 0;
    let totalVol = 0;

    prog.exercises.forEach((ex) => {
      const cnt = getSetCount(ex);
      totalSets += cnt;
      const checks = state.completedSets[ex.id] || [];
      for (let i = 0; i < cnt; i++) {
        if (checks[i]) {
          doneSets++;
          if (ex.defaultWeight != null) {
            const e = getSetEntry(ex, i);
            const reps = ex.timed ? 1 : parseNum(e.r, 0);
            totalVol += parseNum(e.w, 0) * reps;
          }
        }
      }
    });
    return { totalSets, doneSets, totalVol: Math.round(totalVol) };
  }

  function syncHeaderSub() {
    const prog = getCurrentProgram();
    const { totalSets, doneSets } = computeDayStats(prog);
    const dayTag = prog.id === 'warmup' ? 'Warmup' : `Day ${prog.dayNum}`;
    document.getElementById('headerSub').textContent = `${dayTag} • ${doneSets}/${totalSets} Sets • ${fmtTime(getSessionElapsedSec())}`;
  }

  function syncOverviewUI() {
    const prog = getCurrentProgram();
    const { totalSets, doneSets, totalVol } = computeDayStats(prog);
    const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;

    document.getElementById('dayTitle').textContent = prog.title;
    document.getElementById('dayFocus').textContent = prog.focus || prog.subtitle || '';
    document.getElementById('sessionSets').textContent = `${doneSets} / ${totalSets}`;
    document.getElementById('sessionVol').textContent = `${totalVol.toLocaleString('en-US')} kg`;
    document.getElementById('dayProgressFill').style.width = `${pct}%`;

    const allDone = totalSets > 0 && doneSets >= totalSets;
    document.getElementById('dayDoneBanner').classList.toggle('visible', allDone);
    syncHeaderSub();
    return { totalSets, doneSets, totalVol, allDone };
  }

  // --- Animation Lifecycle (Auto-plays live form video on the currently open exercise!) ---
  function stopPlayer(exId) {
    const p = activePlayers.get(exId);
    if (p) {
      p.destroy();
      activePlayers.delete(exId);
    }
  }

  function stopAllPlayers() {
    activePlayers.forEach((p) => p.destroy());
    activePlayers.clear();
  }

  function syncPlayerForCard(card, ex, progColor) {
    const vbox = card.querySelector('.video-box');
    if (vbox) vbox.classList.toggle('minimized', !!state.hideVideo);
    const shouldPlay = card.classList.contains('open') && !state.hideVideo;
    if (!shouldPlay) {
      stopPlayer(ex.id);
      return;
    }
    if (activePlayers.has(ex.id)) return;
    const canvas = card.querySelector('.video-canvas');
    const phaseEl = card.querySelector('.phase-label');
    if (!canvas) return;
    const player = new window.ExercisePlayer(canvas, ex.anim, progColor || '#22c55e', (txt) => {
      if (phaseEl) phaseEl.textContent = txt;
    });
    activePlayers.set(ex.id, player);
  }

  // --- Open/Close Exercise Cards IN-PLACE (Zero scroll reset!) ---
  function setOpenCard(targetExId, smoothScroll = false) {
    state.openExId = targetExId;
    saveState();
    const prog = getCurrentProgram();

    document.querySelectorAll('#exerciseList .ex-card').forEach((card) => {
      const cid = card.dataset.exId;
      const isOpen = cid === targetExId;
      card.classList.toggle('open', isOpen);
      const ex = prog.exercises.find((e) => e.id === cid);
      if (ex) syncPlayerForCard(card, ex, prog.color);
    });

    if (smoothScroll && targetExId) {
      const targetCard = document.querySelector(`#exerciseList .ex-card[data-ex-id="${targetExId}"]`);
      if (targetCard) {
        requestAnimationFrame(() => {
          const headerH = document.getElementById('topHeader').offsetHeight + 10;
          const top = targetCard.getBoundingClientRect().top + window.scrollY - headerH;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        });
      }
    }
  }

  // --- Render Overload Strip Inside a Card In-Place ---
  function renderOverloadStripInCard(card, ex) {
    const wrap = card.querySelector('.overload-slot');
    if (!wrap) return;
    const overload = computeOverloadAdvice(ex);
    if (!overload) {
      wrap.innerHTML = '';
      return;
    }
    const last = state.lastSession[ex.id];
    const pr = state.prs[ex.id];
    const firstW = parseNum(getSetEntry(ex, 0).w, ex.defaultWeight || 0);
    const exIdx = Number(card.dataset.idx || 0);
    const warmupTxt = (exIdx < 2 && state.selectedDayId !== 'warmup' && firstW >= 12)
      ? ` • Warm-up: ${roundHalf(firstW * 0.4)}kg×12, ${roundHalf(firstW * 0.65)}kg×6`
      : '';
    const lastTxt = last?.sets?.length
      ? `Last: ${last.sets[0].w}kg × [${last.sets.map((s) => s.r).join(', ')}]`
      : 'First session';
    const prTxt = pr?.maxWeight ? ` • 🏆 PR: ${pr.maxWeight}kg×${pr.bestRepsAtMax}` : '';

    wrap.innerHTML = `
      <div class="overload-strip ${overload.mode}">
        <div class="ov-row">
          <span class="ov-badge">${overload.badge}</span>
          ${overload.btnLabel ? `<button type="button" class="btn sm primary btn-apply-ov">${overload.btnLabel}</button>` : ''}
        </div>
        <div class="ov-sub">${overload.desc}</div>
        <div class="ov-stats">${lastTxt}${prTxt}${warmupTxt}</div>
      </div>
    `;

    const applyBtn = wrap.querySelector('.btn-apply-ov');
    if (applyBtn && overload.targetWeight != null) {
      applyBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const cnt = getSetCount(ex);
        state.setLogs[ex.id] = [];
        for (let s = 0; s < cnt; s++) {
          state.setLogs[ex.id][s] = { w: String(overload.targetWeight), r: String(overload.targetReps || ex.minReps || 10) };
        }
        saveState();
        beep(920, 0.11);
        showToast(`✅ Weight updated to ${overload.targetWeight} kg!`);
        rebuildSetsInCard(card, ex);
        renderOverloadStripInCard(card, ex);
        syncOverviewUI();
      });
    }
  }

  // --- Sync Card Badges & Highlight Next Set In-Place ---
  function syncCardProgressInPlace(card, ex, idx) {
    const cnt = getSetCount(ex);
    const doneCnt = getDoneCount(ex);
    const done = doneCnt >= cnt;

    card.classList.toggle('completed', done);
    const numEl = card.querySelector('.ex-num');
    if (numEl) numEl.textContent = done ? '✓' : String(idx + 1);
    const pillEl = card.querySelector('.ex-progress-pill');
    if (pillEl) pillEl.textContent = done ? `✓ ${cnt}/${cnt}` : `${doneCnt}/${cnt} Sets`;

    const checks = state.completedSets[ex.id] || [];
    let markedNext = false;
    card.querySelectorAll('.set-row').forEach((row, sIdx) => {
      const isSetDone = !!checks[sIdx];
      row.classList.toggle('done', isSetDone);
      const isNext = !isSetDone && !markedNext;
      row.classList.toggle('next-up', isNext);
      if (isNext) markedNext = true;
      const chkBtn = row.querySelector('.set-check');
      if (chkBtn) chkBtn.textContent = isSetDone ? '✓' : '✓';
    });

    renderOverloadStripInCard(card, ex);
  }

  // --- Build / Rebuild Only the Set Rows of a Single Card (No Scroll Jump!) ---
  function rebuildSetsInCard(card, ex) {
    const idx = Number(card.dataset.idx || 0);
    const cnt = getSetCount(ex);
    const stepKg = ex.stepKg || 2.5;
    const hasWeight = ex.defaultWeight != null;
    const checks = state.completedSets[ex.id] || [];
    const rowsContainer = card.querySelector('.sets-rows-slot');
    if (!rowsContainer) return;

    let html = '';
    for (let s = 0; s < cnt; s++) {
      const isSetDone = !!checks[s];
      const entry = getSetEntry(ex, s);
      const weightCol = hasWeight
        ? `<div class="w-stepper">
             <button type="button" class="step-btn btn-w-minus" aria-label="Decrease weight">−</button>
             <input class="set-input inp-w" type="text" inputmode="decimal" lang="en" dir="ltr" value="${entry.w}" />
             <button type="button" class="step-btn btn-w-plus" aria-label="Increase weight">+</button>
           </div>`
        : `<div class="bw-badge">${ex.timed ? 'TIMED' : 'BODY'}</div>`;

      html += `
        <div class="set-row${isSetDone ? ' done' : ''}" data-set="${s}">
          <span class="set-label">SET ${s + 1}</span>
          ${weightCol}
          <input class="set-input inp-r" type="text" inputmode="${ex.timed ? 'text' : 'numeric'}" lang="en" dir="ltr" value="${entry.r}" />
          <button type="button" class="set-check" aria-label="Complete Set ${s + 1}">✓</button>
        </div>
      `;
    }
    rowsContainer.innerHTML = html;

    // Show/hide "- Remove Set" button
    const remBtn = card.querySelector('.btn-rem-set');
    if (remBtn) remBtn.style.display = cnt > 1 ? 'inline-flex' : 'none';

    // Wire events on each set row
    rowsContainer.querySelectorAll('.set-row').forEach((row) => {
      const setIdx = Number(row.dataset.set);
      const inpW = row.querySelector('.inp-w');
      const inpR = row.querySelector('.inp-r');
      const chk = row.querySelector('.set-check');
      const btnMinus = row.querySelector('.btn-w-minus');
      const btnPlus = row.querySelector('.btn-w-plus');

      const persistRow = () => {
        if (!state.setLogs[ex.id]) state.setLogs[ex.id] = [];
        const prev = getSetEntry(ex, setIdx);
        const wClean = inpW ? cleanNumStr(inpW.value, true) : prev.w;
        const rClean = inpR ? (ex.timed ? toEnDigits(inpR.value) : cleanNumStr(inpR.value, false)) : prev.r;
        if (inpW && inpW.value !== wClean && wClean !== '') inpW.value = wClean;
        if (inpR && inpR.value !== rClean && rClean !== '') inpR.value = rClean;
        state.setLogs[ex.id][setIdx] = {
          w: wClean !== '' ? wClean : prev.w,
          r: rClean !== '' ? rClean : prev.r
        };
        saveState();
        syncOverviewUI();
      };

      // Auto-select full number on tap so user can overwrite weight in 1 tap!
      [inpW, inpR].forEach((inp) => {
        if (!inp) return;
        inp.addEventListener('focus', () => {
          setTimeout(() => { try { inp.select(); } catch {} }, 10);
        });
        inp.addEventListener('input', () => {
          const converted = toEnDigits(inp.value);
          if (inp.value !== converted) inp.value = converted;
          if (!state.setLogs[ex.id]) state.setLogs[ex.id] = [];
          const prev = getSetEntry(ex, setIdx);
          state.setLogs[ex.id][setIdx] = {
            w: inpW ? toEnDigits(inpW.value) : prev.w,
            r: inpR ? toEnDigits(inpR.value) : prev.r
          };
          saveState();
          syncOverviewUI();
        });
        inp.addEventListener('blur', () => {
          persistRow();
          renderOverloadStripInCard(card, ex);
        });
      });

      if (btnMinus && inpW) {
        btnMinus.addEventListener('click', (ev) => {
          ev.preventDefault();
          const cur = parseNum(inpW.value, ex.defaultWeight || 0);
          inpW.value = String(Math.max(0, roundHalf(cur - stepKg)));
          persistRow();
          renderOverloadStripInCard(card, ex);
        });
      }

      if (btnPlus && inpW) {
        btnPlus.addEventListener('click', (ev) => {
          ev.preventDefault();
          const cur = parseNum(inpW.value, ex.defaultWeight || 0);
          inpW.value = String(roundHalf(cur + stepKg));
          persistRow();
          renderOverloadStripInCard(card, ex);
        });
      }

      // Use pointerdown preventDefault ONLY from stealing blur layout shift, then handle toggle cleanly!
      chk.addEventListener('pointerdown', (ev) => {
        // Prevent keyboard blur layout jump from swallowing the tap on mobile!
        ev.preventDefault();
      });

      chk.addEventListener('click', () => {
        if (document.activeElement && document.activeElement.tagName === 'INPUT') {
          document.activeElement.blur();
        }
        startSessionIfIdle();
        persistRow();

        if (!state.completedSets[ex.id]) state.completedSets[ex.id] = [];
        const nowDone = !state.completedSets[ex.id][setIdx];
        state.completedSets[ex.id][setIdx] = nowDone;
        saveState();

        // Update card & overview IN-PLACE (zero jump!)
        syncCardProgressInPlace(card, ex, idx);
        const dayStats = syncOverviewUI();

        if (nowDone) {
          const totalForEx = getSetCount(ex);
          const doneForEx = getDoneCount(ex);
          const finishedExercise = doneForEx >= totalForEx;

          // ALWAYS start the Rest Timer immediately when ticking a set!
          const restSec = ex.restSeconds || 60;
          const restLabel = finishedExercise
            ? `REST → NEXT EXERCISE`
            : `REST • SET ${setIdx + 1}/${totalForEx}`;
          startCountdown(restSec, restLabel, 'rest');

          // If ALL sets of this exercise are done -> auto-advance to NEXT incomplete exercise!
          if (finishedExercise) {
            const prog = getCurrentProgram();
            let nextEx = null;
            for (let k = idx + 1; k < prog.exercises.length; k++) {
              if (!isExDone(prog.exercises[k])) { nextEx = prog.exercises[k]; break; }
            }
            if (!nextEx) {
              for (let k = 0; k < idx; k++) {
                if (!isExDone(prog.exercises[k])) { nextEx = prog.exercises[k]; break; }
              }
            }

            if (nextEx) {
              showToast(`✅ Done! Moving to: ${nextEx.nameEn}`);
              setTimeout(() => {
                setOpenCard(nextEx.id, true);
              }, 340);
            } else if (dayStats.allDone) {
              playFinishChime();
              showToast('🎉 All exercises complete! Tap Save Session.');
              setTimeout(() => {
                document.getElementById('dayDoneBanner').scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 340);
            }
          }
        }
      });
    });

    syncCardProgressInPlace(card, ex, idx);
  }

  // --- Render Day Strip & Full Exercise List ONLY When Switching Days ---
  function renderDayStrip() {
    const strip = document.getElementById('dayStrip');
    strip.innerHTML = '';
    getAllPrograms().forEach((prog) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-pill' + (prog.id === state.selectedDayId ? ' active' : '');
      const top = prog.id === 'warmup' ? '🔥 Warmup' : `Day ${prog.dayNum}`;
      const sub = prog.id === 'warmup' ? '8m + 90/90' : prog.weekday;
      btn.innerHTML = `<span class="dp-top">${top}</span><span class="dp-sub">${sub}</span>`;
      btn.addEventListener('click', () => {
        if (state.selectedDayId === prog.id) return;
        state.selectedDayId = prog.id;
        const firstIncomplete = prog.exercises.find((e) => !isExDone(e)) || prog.exercises[0];
        state.openExId = firstIncomplete ? firstIncomplete.id : null;
        saveState();
        buildDayView();
      });
      strip.appendChild(btn);
    });
  }

  function buildDayView() {
    stopAllPlayers();
    renderDayStrip();
    renderPainPills();

    const prog = getCurrentProgram();
    // Only pick default open card if openExId doesn't belong to this day (and isn't intentionally null)
    const belongsToDay = prog.exercises.some((e) => e.id === state.openExId);
    if (state.openExId !== null && !belongsToDay) {
      const firstIncomplete = prog.exercises.find((e) => !isExDone(e)) || prog.exercises[0];
      state.openExId = firstIncomplete ? firstIncomplete.id : null;
    }

    syncOverviewUI();

    const list = document.getElementById('exerciseList');
    list.innerHTML = '';

    prog.exercises.forEach((ex, idx) => {
      const isOpen = state.openExId === ex.id;
      const guideOpen = !!state.openGuides[ex.id];
      const card = document.createElement('article');
      card.className = `ex-card${isOpen ? ' open' : ''}`;
      card.dataset.exId = ex.id;
      card.dataset.idx = String(idx);

      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.nameEn + ' proper form tutorial')}`;
      const musclesHtml = ex.muscles.map((m) => `<span class="chip">${m}</span>`).join('');
      const supersetEn = ex.superset ? ex.superset.replace('سوپرست', 'Superset') : '';
      const supersetBadge = supersetEn ? `<span class="chip purple">${supersetEn}</span>` : '';
      const repSummaryEn = ex.timed
        ? (ex.workSeconds >= 120 && ex.workSeconds % 60 === 0 ? `${ex.workSeconds / 60} min` : `${ex.workSeconds} sec`)
        : (ex.minReps && ex.maxReps
            ? (ex.minReps === ex.maxReps ? `${ex.maxReps} reps` : `${ex.minReps}-${ex.maxReps} reps`)
            : toEnDigits(ex.reps));

      card.innerHTML = `
        <div class="ex-head">
          <div class="ex-num">${idx + 1}</div>
          <div class="ex-info">
            <div class="ex-top-badges">
              ${supersetBadge}
              <span class="chip blue">${getSetCount(ex)} × ${repSummaryEn} • Rest ${ex.restSeconds}s</span>
            </div>
            <h3 class="ex-title-en-main">${ex.nameEn}</h3>
            <p class="ex-title-fa-sub">${ex.nameFa}</p>
          </div>
          <span class="ex-progress-pill">0/${getSetCount(ex)} Sets</span>
        </div>

        <div class="ex-body">
          <div class="video-box${state.hideVideo ? ' minimized' : ''}">
            <canvas class="video-canvas" width="360" height="210"></canvas>
            <div class="video-controls">
              <span class="phase-label">Form guide ready...</span>
              <div class="vc-btns">
                <button type="button" class="vc-btn btn-play active" title="Play/Pause">⏸</button>
                <button type="button" class="vc-btn btn-slow" title="Slow motion">0.5x</button>
                <a class="vc-btn" href="${ytUrl}" target="_blank" rel="noopener" title="YouTube Form">YT</a>
                <button type="button" class="vc-btn btn-hide-vid" title="Hide/Show Video">${state.hideVideo ? 'Show' : 'Hide'}</button>
              </div>
            </div>
          </div>

          <div class="overload-slot"></div>

          <div class="sets-box">
            <div class="sets-head">
              <span>SET</span>
              <span>${ex.defaultWeight != null ? 'WEIGHT (KG)' : 'TYPE'}</span>
              <span>${ex.timed ? 'TIME' : 'REPS'}</span>
              <span>TICK</span>
            </div>
            <div class="sets-rows-slot"></div>
            <div class="sets-toolbar">
              ${ex.defaultWeight != null ? `<button type="button" class="btn sm btn-copy-s1">📋 Copy Set 1</button>` : ''}
              <button type="button" class="btn sm btn-add-set">+ Add Set</button>
              <button type="button" class="btn sm btn-rem-set">− Set</button>
              ${ex.timed ? `<button type="button" class="btn sm amber btn-work-timer">▶ Timer (${fmtTime(ex.workSeconds)})</button>` : ''}
              <button type="button" class="btn sm primary btn-complete-ex">✓ Finish & Next →</button>
            </div>
          </div>

          <div class="spine-tip">
            <strong>🛡️ ایمنی کمر:</strong> ${ex.spineTip}
          </div>

          <button type="button" class="btn btn-toggle-guide">
            ${guideOpen ? '🔼 بستن مراحل اجرا' : '📋 مراحل اجرای حرکت و عضلات درگیر'}
          </button>

          <div class="guide-drawer${guideOpen ? ' open' : ''}">
            <div class="meta-chips">${musclesHtml}</div>
            <ol class="steps-list">
              ${ex.steps.map((st) => `<li>${st}</li>`).join('')}
            </ol>
          </div>
        </div>
      `;

      // Header click -> toggle ONLY this card open/closed in-place (never jumps back to card 1!)
      card.querySelector('.ex-head').addEventListener('click', () => {
        const nextOpen = state.openExId === ex.id ? null : ex.id;
        setOpenCard(nextOpen, false);
      });

      // Copy Set 1 button
      const copyBtn = card.querySelector('.btn-copy-s1');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          const cnt = getSetCount(ex);
          const s0 = getSetEntry(ex, 0);
          state.setLogs[ex.id] = [];
          for (let i = 0; i < cnt; i++) {
            state.setLogs[ex.id][i] = { w: s0.w, r: s0.r };
          }
          saveState();
          rebuildSetsInCard(card, ex);
          syncOverviewUI();
          showToast(`📋 Copied ${s0.w} kg × ${s0.r} to all sets`);
        });
      }

      // Add / Remove Set buttons (in-place!)
      card.querySelector('.btn-add-set').addEventListener('click', () => {
        const cur = getSetCount(ex);
        if (cur >= 8) return;
        state.customSetCounts[ex.id] = cur + 1;
        const prev = getSetEntry(ex, cur - 1);
        if (!state.setLogs[ex.id]) state.setLogs[ex.id] = [];
        state.setLogs[ex.id][cur] = { w: prev.w, r: prev.r };
        saveState();
        rebuildSetsInCard(card, ex);
        syncOverviewUI();
      });

      card.querySelector('.btn-rem-set').addEventListener('click', () => {
        const cur = getSetCount(ex);
        if (cur <= 1) return;
        state.customSetCounts[ex.id] = cur - 1;
        saveState();
        rebuildSetsInCard(card, ex);
        syncOverviewUI();
      });

      // Timed exercise hold timer
      const workBtn = card.querySelector('.btn-work-timer');
      if (workBtn) {
        workBtn.addEventListener('click', () => {
          startSessionIfIdle();
          startCountdown(ex.workSeconds, `HOLD • ${ex.nameEn}`, 'work');
        });
      }

      // 1-Tap "Finish & Next ->" button: marks all sets of this exercise done, starts Rest Timer, and advances to next exercise!
      const completeExBtn = card.querySelector('.btn-complete-ex');
      if (completeExBtn) {
        completeExBtn.addEventListener('click', () => {
          startSessionIfIdle();
          const cnt = getSetCount(ex);
          if (!state.completedSets[ex.id]) state.completedSets[ex.id] = [];
          if (!state.setLogs[ex.id]) state.setLogs[ex.id] = [];
          card.querySelectorAll('.set-row').forEach((r, sIdx) => {
            const wEl = r.querySelector('.inp-w');
            const rEl = r.querySelector('.inp-r');
            const prev = getSetEntry(ex, sIdx);
            state.setLogs[ex.id][sIdx] = {
              w: wEl ? (cleanNumStr(wEl.value, true) || prev.w) : prev.w,
              r: rEl ? (toEnDigits(rEl.value) || prev.r) : prev.r
            };
          });
          for (let i = 0; i < cnt; i++) state.completedSets[ex.id][i] = true;
          saveState();
          syncCardProgressInPlace(card, ex, idx);
          const dayStats = syncOverviewUI();

          startCountdown(ex.restSeconds || 60, 'REST → NEXT EXERCISE', 'rest');

          let nextEx = null;
          for (let k = idx + 1; k < prog.exercises.length; k++) {
            if (!isExDone(prog.exercises[k])) { nextEx = prog.exercises[k]; break; }
          }
          if (!nextEx) {
            for (let k = 0; k < idx; k++) {
              if (!isExDone(prog.exercises[k])) { nextEx = prog.exercises[k]; break; }
            }
          }
          if (nextEx) {
            showToast(`✅ Done! Next: ${nextEx.nameEn}`);
            setTimeout(() => setOpenCard(nextEx.id, true), 260);
          } else if (dayStats.allDone) {
            playFinishChime();
            showToast('🎉 All exercises complete! Tap Save Session.');
            setTimeout(() => {
              document.getElementById('dayDoneBanner').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 260);
          }
        });
      }

      // Toggle Text Steps Drawer in-place
      const guideBtn = card.querySelector('.btn-toggle-guide');
      const drawer = card.querySelector('.guide-drawer');
      guideBtn.addEventListener('click', () => {
        const openNow = !state.openGuides[ex.id];
        state.openGuides[ex.id] = openNow;
        saveState();
        drawer.classList.toggle('open', openNow);
        guideBtn.textContent = openNow ? '🔼 بستن مراحل اجرا' : '📋 مراحل اجرای حرکت و عضلات درگیر';
      });

      // Animation Play/Slow/Hide buttons
      const btnPlay = card.querySelector('.btn-play');
      const btnSlow = card.querySelector('.btn-slow');
      const btnHideVid = card.querySelector('.btn-hide-vid');
      btnPlay.addEventListener('click', () => {
        const player = activePlayers.get(ex.id);
        if (!player) return;
        const next = !player.playing;
        player.setPlaying(next);
        btnPlay.textContent = next ? '⏸' : '▶';
        btnPlay.classList.toggle('active', next);
      });
      btnSlow.addEventListener('click', () => {
        const player = activePlayers.get(ex.id);
        if (!player) return;
        const slow = player.speed === 1;
        player.setSpeed(slow ? 0.5 : 1);
        btnSlow.classList.toggle('active', slow);
      });
      btnHideVid.addEventListener('click', () => {
        state.hideVideo = !state.hideVideo;
        saveState();
        document.querySelectorAll('#exerciseList .ex-card').forEach((c) => {
          const b = c.querySelector('.btn-hide-vid');
          if (b) b.textContent = state.hideVideo ? 'Show' : 'Hide';
          const exItem = prog.exercises.find((e) => e.id === c.dataset.exId);
          if (exItem) syncPlayerForCard(c, exItem, prog.color);
        });
      });

      list.appendChild(card);
      rebuildSetsInCard(card, ex);
      syncPlayerForCard(card, ex, prog.color);
    });
  }

  // --- Pain Guard Pills (In-Place Update!) ---
  function renderPainPills() {
    document.querySelectorAll('#painPills .pg-pill').forEach((btn) => {
      const val = Number(btn.dataset.pain);
      const isActive = (val === 0 && state.todayPain === 0)
        || (val === 1 && (state.todayPain === 1 || state.todayPain === 2))
        || (val === 3 && state.todayPain === 3)
        || (val === 5 && state.todayPain >= 4);
      btn.classList.toggle('active', isActive);
    });
  }

  document.querySelectorAll('#painPills .pg-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.todayPain = Number(btn.dataset.pain);
      saveState();
      renderPainPills();
      const prog = getCurrentProgram();
      document.querySelectorAll('#exerciseList .ex-card').forEach((card) => {
        const ex = prog.exercises.find((e) => e.id === card.dataset.exId);
        if (ex) renderOverloadStripInCard(card, ex);
      });
      showToast(state.todayPain >= 4 ? '🛡️ Spine Safe Mode (-15% weight)' : '✅ Back pain level updated');
    });
  });

  // --- Finish & Archive Workout Session ---
  function finishCurrentSession() {
    const prog = getCurrentProgram();
    const { doneSets, totalVol } = computeDayStats(prog);
    if (doneSets === 0) {
      showToast('Tick at least 1 set before saving!');
      return;
    }

    const d = todayKey();
    prog.exercises.forEach((ex) => {
      const cnt = getSetCount(ex);
      const checks = state.completedSets[ex.id] || [];
      const doneEntries = [];
      for (let i = 0; i < cnt; i++) {
        if (checks[i]) {
          const e = getSetEntry(ex, i);
          doneEntries.push({ w: parseNum(e.w, 0), r: parseNum(e.r, 0) });
        }
      }
      if (doneEntries.length && ex.defaultWeight != null && !ex.timed) {
        state.lastSession[ex.id] = { date: d, sets: doneEntries, pain: state.todayPain };
        const prevPR = state.prs[ex.id] || { maxWeight: 0, bestRepsAtMax: 0, est1RM: 0 };
        doneEntries.forEach((s) => {
          if (s.w > 0 && s.r > 0) {
            const est = Math.round(s.w * (1 + s.r / 30));
            if (est > prevPR.est1RM) prevPR.est1RM = est;
            if (s.w > prevPR.maxWeight || (s.w === prevPR.maxWeight && s.r > prevPR.bestRepsAtMax)) {
              prevPR.maxWeight = s.w;
              prevPR.bestRepsAtMax = s.r;
            }
          }
        });
        state.prs[ex.id] = prevPR;
      }
    });

    state.history.push({
      date: d,
      dayId: prog.id,
      dayTitle: prog.id === 'warmup' ? 'Warm-Up (8m)' : `Day ${prog.dayNum} — ${prog.weekday}`,
      durationSec: getSessionElapsedSec(),
      doneSets,
      totalVolume: totalVol,
      pain: state.todayPain
    });

    prog.exercises.forEach((ex) => { delete state.completedSets[ex.id]; });
    state.openExId = prog.exercises[0]?.id || null;

    resetSessionClock();
    stopCountdown();
    saveState();
    playFinishChime();
    showToast(`🏆 Saved! ${doneSets} sets • ${totalVol} kg`);
    buildDayView();
    renderHistory();
  }

  document.getElementById('btnFinishSession').addEventListener('click', finishCurrentSession);
  document.getElementById('btnFinishBanner').addEventListener('click', finishCurrentSession);

  // --- Nutrition & Macro Tracker ---
  function getTodayNutr() {
    const k = todayKey();
    if (!state.dailyNutrition[k]) state.dailyNutrition[k] = { protein: 0, waterL: 0 };
    return state.dailyNutrition[k];
  }

  function getMacroTargets() {
    const w = parseNum(document.getElementById('calcWeight').value, DATA.profile.weightKg);
    const h = parseNum(document.getElementById('calcHeight').value, DATA.profile.heightCm);
    const age = parseNum(document.getElementById('calcAge').value, DATA.profile.age);
    const bmr = 10 * w + 6.25 * h - 5 * age + 5;
    const tdee = bmr * 1.52;
    const cutCal = Math.round((tdee - 750) / 10) * 10;
    const protein = Math.round(Math.min(185, Math.max(140, w * 1.65)));
    const water = Number(Math.max(3.0, w * 0.036).toFixed(1));
    return { w, h, age, cutCal, protein, water };
  }

  function renderNutrition() {
    const targets = getMacroTargets();
    const nutr = getTodayNutr();
    const pPct = Math.min(100, Math.round((nutr.protein / targets.protein) * 100));
    const wPct = Math.min(100, Math.round((nutr.waterL / targets.water) * 100));

    document.getElementById('protText').textContent = `${nutr.protein} / ${targets.protein} g (${pPct}%)`;
    document.getElementById('protBar').style.width = `${pPct}%`;
    document.getElementById('waterText').textContent = `${nutr.waterL.toFixed(1)} / ${targets.water} L (${wPct}%)`;
    document.getElementById('waterBar').style.width = `${wPct}%`;

    const grid = document.getElementById('quickFoodGrid');
    grid.innerHTML = '';
    DATA.quickFoods.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qf-btn';
      btn.innerHTML = `${f.label}<span>+${f.protein}g protein</span>`;
      btn.addEventListener('click', () => {
        nutr.protein += f.protein;
        saveState();
        beep(840, 0.08);
        showToast(`+${f.protein}g Protein 💪`);
        renderNutrition();
      });
      grid.appendChild(btn);
    });
  }

  document.getElementById('btnAddWater').addEventListener('click', () => {
    const nutr = getTodayNutr();
    nutr.waterL = Number((nutr.waterL + 0.5).toFixed(1));
    saveState();
    beep(740, 0.08);
    renderNutrition();
  });
  document.getElementById('btnAddCustomProt').addEventListener('click', () => {
    const nutr = getTodayNutr();
    nutr.protein += 10;
    saveState();
    beep(840, 0.08);
    renderNutrition();
  });
  document.getElementById('btnResetDailyFood').addEventListener('click', () => {
    state.dailyNutrition[todayKey()] = { protein: 0, waterL: 0 };
    saveState();
    renderNutrition();
  });

  // --- Weight & Pain Logs ---
  ['inpWeight', 'inpPain', 'calcWeight', 'calcHeight', 'calcAge'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      const c = toEnDigits(el.value);
      if (el.value !== c) el.value = c;
    });
  });

  function renderHealthLogs() {
    const list = document.getElementById('logList');
    const chartWrap = document.getElementById('chartWrap');
    const logs = state.healthLogs.slice(-14);

    if (!logs.length) {
      chartWrap.innerHTML = '';
      list.innerHTML = '<div class="muted-sub" style="padding:8px;">هنوز وزنی ثبت نشده — وزن امروز را بالا وارد کن.</div>';
      return;
    }

    if (logs.length >= 2) {
      const weights = logs.map((l) => l.weight);
      const minW = Math.min(...weights) - 0.8;
      const maxW = Math.max(...weights) + 0.8;
      const W = 320, H = 96;
      const wPts = logs.map((l, i) => {
        const x = 16 + (i / (logs.length - 1)) * (W - 32);
        const y = H - 20 - ((l.weight - minW) / (maxW - minW || 1)) * (H - 36);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      const pPts = logs.map((l, i) => {
        const x = 16 + (i / (logs.length - 1)) * (W - 32);
        const y = H - 20 - (l.pain / 10) * (H - 36);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');

      chartWrap.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:var(--bg);border-radius:10px;border:1px solid var(--border);">
          <polyline fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="4 3" points="${pPts}" />
          <polyline fill="none" stroke="#22c55e" stroke-width="2.6" points="${wPts}" />
          ${logs.map((l, i) => {
            const x = 16 + (i / (logs.length - 1)) * (W - 32);
            const y = H - 20 - ((l.weight - minW) / (maxW - minW || 1)) * (H - 36);
            return `<circle cx="${x}" cy="${y}" r="3.5" fill="#38bdf8" />`;
          }).join('')}
          <text x="14" y="13" fill="#4ade80" font-size="9" font-family="sans-serif">Green: Weight (kg)</text>
          <text x="125" y="13" fill="#fbbf24" font-size="9" font-family="sans-serif">Amber: Pain (0-10)</text>
        </svg>
      `;
    } else {
      chartWrap.innerHTML = '';
    }

    list.innerHTML = logs.slice().reverse().map((l) => `
      <div class="log-row" dir="ltr">
        <span>📅 ${l.date}</span>
        <strong>⚖️ ${l.weight} kg</strong>
        <span class="chip ${l.pain <= 2 ? 'green' : l.pain <= 4 ? 'amber' : ''}">Pain: ${l.pain}/10</span>
      </div>
    `).join('');
  }

  document.getElementById('btnSaveLog').addEventListener('click', () => {
    const w = parseNum(document.getElementById('inpWeight').value, NaN);
    const p = parseNum(document.getElementById('inpPain').value, NaN);
    if (!Number.isFinite(w) || w <= 0) {
      showToast('Please enter a valid weight (e.g. 98)');
      return;
    }
    const painVal = !Number.isFinite(p) ? state.todayPain : Math.max(0, Math.min(10, Math.round(p)));
    const d = todayKey();
    const idx = state.healthLogs.findIndex((x) => x.date === d);
    if (idx >= 0) state.healthLogs[idx] = { date: d, weight: w, pain: painVal };
    else state.healthLogs.push({ date: d, weight: w, pain: painVal });
    state.todayPain = painVal;
    saveState();
    beep(880, 0.11);
    showToast('✅ Weight & back pain saved');
    renderHealthLogs();
    renderPainPills();
  });

  function renderHistory() {
    const totalSessions = state.history.length;
    const totalSetsAll = state.history.reduce((a, h) => a + (h.doneSets || 0), 0);
    const totalTons = (state.history.reduce((a, h) => a + (h.totalVolume || 0), 0) / 1000).toFixed(1);

    document.getElementById('historySummary').innerHTML = `
      <div class="stat-box"><div class="stat-val">${totalSessions}</div><div class="stat-lbl">SESSIONS</div></div>
      <div class="stat-box"><div class="stat-val">${totalSetsAll}</div><div class="stat-lbl">TOTAL SETS</div></div>
      <div class="stat-box"><div class="stat-val">${totalTons} t</div><div class="stat-lbl">VOLUME</div></div>
    `;

    const list = document.getElementById('historyList');
    if (!state.history.length) {
      list.innerHTML = '<div class="muted-sub" style="padding:6px;">بعد از هر جلسه «✅ ثبت جلسه» را بزن تا سابقه تمرین ذخیره شود.</div>';
      return;
    }

    list.innerHTML = state.history.slice(-12).reverse().map((h) => `
      <div class="log-row" dir="ltr">
        <span><strong>${h.dayTitle}</strong><br><small style="color:var(--muted)">${h.date} • ${fmtTime(h.durationSec)}</small></span>
        <span>${h.doneSets} sets</span>
        <strong style="color:var(--accent)">${h.totalVolume} kg</strong>
      </div>
    `).join('');
  }

  function renderMacros() {
    const t = getMacroTargets();
    state.calcWeight = t.w;
    state.calcHeight = t.h;
    state.calcAge = t.age;
    saveState();

    document.getElementById('macroStats').innerHTML = `
      <div class="stat-box"><div class="stat-val">${t.cutCal}</div><div class="stat-lbl">KCAL / DAY</div></div>
      <div class="stat-box"><div class="stat-val">${t.protein}g</div><div class="stat-lbl">PROTEIN</div></div>
      <div class="stat-box"><div class="stat-val">${t.water}L</div><div class="stat-lbl">WATER</div></div>
    `;
    renderNutrition();
  }

  document.getElementById('calcWeight').value = state.calcWeight;
  document.getElementById('calcHeight').value = state.calcHeight;
  document.getElementById('calcAge').value = state.calcAge;
  ['calcWeight', 'calcHeight', 'calcAge'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderMacros);
  });

  function renderForbidden() {
    document.getElementById('forbiddenList').innerHTML = DATA.forbidden
      .map((f) => `<div class="forbid-item"><h4>⛔ ${f.name}</h4><p>${f.why}</p></div>`)
      .join('');
  }

  // --- Backup & Reset ---
  document.getElementById('btnExportData').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spinesafe-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('💾 Backup downloaded');
  });

  document.getElementById('btnImportData').addEventListener('click', () => {
    document.getElementById('importFile').click();
  });

  document.getElementById('importFile').addEventListener('change', (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        state = { ...cloneObj(defaultState), ...parsed };
        saveState();
        showToast('✅ Backup restored!');
        initAll();
      } catch {
        showToast('❌ Invalid backup file');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('btnResetWeek').addEventListener('click', () => {
    if (confirm('Reset set checkmarks for a new week? (Your weights & history are kept)')) {
      state.completedSets = {};
      const prog = getCurrentProgram();
      state.openExId = prog.exercises[0]?.id || null;
      saveState();
      buildDayView();
      showToast('↺ Fresh week ready!');
    }
  });

  // --- Navigation & Top Buttons ---
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${target}`).classList.add('active');
      if (target !== 'workout') stopAllPlayers();
      if (target === 'workout') {
        const prog = getCurrentProgram();
        document.querySelectorAll('#exerciseList .ex-card').forEach((card) => {
          const ex = prog.exercises.find((e) => e.id === card.dataset.exId);
          if (ex) syncPlayerForCard(card, ex, prog.color);
        });
      }
      if (target === 'progress') {
        renderMacros();
        renderHealthLogs();
        renderHistory();
      }
    });
  });

  const soundBtn = document.getElementById('soundToggle');
  const themeBtn = document.getElementById('themeToggle');

  function syncTopButtons() {
    soundBtn.textContent = state.soundOn ? '🔊' : '🔇';
    document.body.classList.toggle('light', state.lightMode);
    themeBtn.textContent = state.lightMode ? '🌙' : '☀️';
  }

  soundBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    saveState();
    syncTopButtons();
    if (state.soundOn) {
      ensureAudio();
      playFinishChime();
      showToast('🔊 صدای زنگ تایمر روشن شد');
    } else {
      showToast('🔇 صدا خاموش شد');
    }
  });

  themeBtn.addEventListener('click', () => {
    state.lightMode = !state.lightMode;
    saveState();
    syncTopButtons();
  });

  // Service worker with automatic immediate update activation
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js?v=5').then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  }

  function initAll() {
    syncTopButtons();
    const prog = getCurrentProgram();
    if (state.openExId === null || !prog.exercises.some((e) => e.id === state.openExId)) {
      const firstInc = prog.exercises.find((e) => !isExDone(e)) || prog.exercises[0];
      state.openExId = firstInc ? firstInc.id : null;
    }
    buildDayView();
    renderHiitUI();
    renderBoxingUI();
    renderMacros();
    renderHealthLogs();
    renderHistory();
    renderForbidden();
  }

  initAll();
})();
