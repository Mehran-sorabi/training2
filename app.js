/* SpineSafe Pro v2 — Smart Set Counter, Timers, Double-Progression Overload Engine & Nutrition Tracker */
(function () {
  const STORE_KEY = 'spinesafe_state_v2';
  const DATA = window.TRAINING_DATA;

  const defaultState = {
    selectedDayId: 'day1',
    openExId: null,
    soundOn: true,
    lightMode: false,
    todayPain: 1,
    completedSets: {}, // { [exId]: [true, false, ...] }
    setLogs: {},       // { [exId]: [{ w: 45, r: 10 }, ...] }
    customSetCounts: {}, // { [exId]: number }
    lastSession: {},   // { [exId]: { date, sets: [{w, r}], pain } }
    prs: {},           // { [exId]: { maxWeight, bestRepsAtMax, est1RM } }
    history: [],       // [{ date, dayId, dayTitle, durationSec, doneSets, totalVolume, pain }]
    dailyNutrition: {}, // { 'YYYY-MM-DD': { protein: 0, waterL: 0 } }
    healthLogs: [],    // [{ date, weight, pain }]
    calcWeight: DATA.profile.weightKg,
    calcHeight: DATA.profile.heightCm,
    calcAge: DATA.profile.age
  };

  let state = loadState();
  let activePlayers = [];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return structuredCloneSafe(defaultState);
      return { ...structuredCloneSafe(defaultState), ...JSON.parse(raw) };
    } catch {
      return structuredCloneSafe(defaultState);
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {}
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function roundHalf(num) {
    return Math.round(num * 2) / 2;
  }

  function parseNum(v, fallback = 0) {
    const n = parseFloat(String(v ?? '').replace(',', '.'));
    return Number.isFinite(n) ? n : fallback;
  }

  // --- Toast ---
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // --- Web Audio API Synthesizer ---
  let audioCtx = null;
  function beep(freq = 880, dur = 0.13, type = 'sine', vol = 0.25) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  function playFinishChime() {
    beep(660, 0.14, 'triangle', 0.3);
    setTimeout(() => beep(880, 0.16, 'triangle', 0.3), 160);
    setTimeout(() => beep(1174, 0.28, 'triangle', 0.32), 340);
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
  }

  function playBoxingBell() {
    beep(1046, 0.45, 'triangle', 0.35);
    setTimeout(() => beep(1568, 0.45, 'sine', 0.22), 20);
    if (navigator.vibrate) navigator.vibrate([240, 90, 240]);
  }

  function playHiitCue(isSprint) {
    if (isSprint) {
      beep(980, 0.16, 'sawtooth', 0.25);
      setTimeout(() => beep(1320, 0.24, 'sawtooth', 0.28), 180);
      if (navigator.vibrate) navigator.vibrate([220, 60, 220]);
    } else {
      beep(520, 0.22, 'sine', 0.24);
      if (navigator.vibrate) navigator.vibrate([140]);
    }
  }

  // --- Live Active Session Stopwatch ---
  let sessionRunning = false;
  let sessionSeconds = 0;
  let sessionTimer = null;

  function updateSessionClockUI() {
    document.getElementById('sessionClock').textContent = fmtTime(sessionSeconds);
    const btn = document.getElementById('btnToggleSession');
    btn.textContent = sessionRunning ? '⏸ توقف موقت' : (sessionSeconds > 0 ? '▶ ادامه جلسه' : '▶ شروع جلسه');
  }

  function startSessionIfIdle() {
    if (sessionRunning) return;
    sessionRunning = true;
    sessionTimer = setInterval(() => {
      sessionSeconds++;
      updateSessionClockUI();
    }, 1000);
    updateSessionClockUI();
  }

  function toggleSession() {
    if (sessionRunning) {
      clearInterval(sessionTimer);
      sessionTimer = null;
      sessionRunning = false;
      updateSessionClockUI();
    } else {
      startSessionIfIdle();
      beep(740, 0.09);
    }
  }

  document.getElementById('btnToggleSession').addEventListener('click', toggleSession);

  // --- Global Rest / Work Countdown Timer ---
  let timerInterval = null;
  let timerRemaining = 60;
  let timerDefault = 60;
  let timerLabel = 'استراحت بین ست';
  let timerMode = 'rest';

  const floatingTimer = document.getElementById('floatingTimer');
  const ftLabel = document.getElementById('ftLabel');
  const ftTime = document.getElementById('ftTime');
  const mainRestClock = document.getElementById('mainRestClock');
  const mainRestStatus = document.getElementById('mainRestStatus');

  function updateTimerUI() {
    const str = fmtTime(timerRemaining);
    ftTime.textContent = str;
    ftLabel.textContent = timerLabel;
    if (timerMode === 'rest') mainRestClock.textContent = str;
    ftTime.style.color = timerMode === 'work' ? '#fbbf24' : '#4ade80';
  }

  function startCountdown(seconds, label = 'استراحت بین ست', mode = 'rest') {
    stopCountdown();
    timerRemaining = seconds;
    timerLabel = label;
    timerMode = mode;
    floatingTimer.classList.add('visible');
    mainRestStatus.textContent = mode === 'rest' ? 'در حال شمارش استراحت...' : label;
    updateTimerUI();
    beep(580, 0.09);

    timerInterval = setInterval(() => {
      timerRemaining--;
      if (timerRemaining > 0 && timerRemaining <= 3) beep(700, 0.08);
      if (timerRemaining <= 0) {
        timerRemaining = 0;
        updateTimerUI();
        clearInterval(timerInterval);
        timerInterval = null;
        playFinishChime();
        mainRestStatus.textContent = mode === 'rest' ? 'استراحت تمام شد! برو ست بعدی 💪' : 'زمان حرکت تمام شد ✓';
        setTimeout(() => {
          if (!timerInterval) floatingTimer.classList.remove('visible');
        }, 3500);
        return;
      }
      updateTimerUI();
    }, 1000);
  }

  function stopCountdown() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    floatingTimer.classList.remove('visible');
    mainRestStatus.textContent = 'تایمر متوقف شد';
  }

  document.getElementById('ftPlus').addEventListener('click', () => {
    timerRemaining += 15;
    updateTimerUI();
  });
  document.getElementById('ftMinus').addEventListener('click', () => {
    timerRemaining = Math.max(5, timerRemaining - 15);
    updateTimerUI();
  });
  document.getElementById('ftStop').addEventListener('click', stopCountdown);

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      timerDefault = Number(btn.dataset.rest);
      if (!timerInterval) {
        timerRemaining = timerDefault;
        mainRestClock.textContent = fmtTime(timerRemaining);
      }
    });
  });

  document.getElementById('btnStartRest').addEventListener('click', () => startCountdown(timerDefault, 'استراحت بین ست', 'rest'));
  document.getElementById('btnAddRest').addEventListener('click', () => {
    timerRemaining += 15;
    if (!timerInterval) timerDefault = timerRemaining;
    updateTimerUI();
  });
  document.getElementById('btnSubRest').addEventListener('click', () => {
    timerRemaining = Math.max(5, timerRemaining - 15);
    if (!timerInterval) timerDefault = timerRemaining;
    updateTimerUI();
  });
  document.getElementById('btnResetRest').addEventListener('click', () => {
    stopCountdown();
    timerRemaining = timerDefault;
    mainRestClock.textContent = fmtTime(timerDefault);
    mainRestStatus.textContent = 'آماده شروع استراحت';
  });

  // --- HIIT Bike Interval Timer ---
  let hiitTimer = null;
  let hiitState = { running: false, round: 1, totalRounds: 8, isRest: false, sec: 30, workSec: 30, restSec: 60 };
  const hiitClock = document.getElementById('hiitClock');
  const hiitPhaseBadge = document.getElementById('hiitPhaseBadge');

  function renderHiitUI() {
    hiitClock.textContent = fmtTime(hiitState.sec);
    if (!hiitState.running) {
      hiitPhaseBadge.textContent = `آماده برای دور ۱ از ${hiitState.totalRounds}`;
      hiitClock.style.color = '#38bdf8';
    } else if (hiitState.isRest) {
      hiitPhaseBadge.textContent = `😌 ریکاوری آرام — دور ${hiitState.round} از ${hiitState.totalRounds}`;
      hiitClock.style.color = '#4ade80';
    } else {
      hiitPhaseBadge.textContent = `🔥 اسپرینت سنگین! — دور ${hiitState.round} از ${hiitState.totalRounds}`;
      hiitClock.style.color = '#fbbf24';
    }
  }

  document.getElementById('btnStartHiit').addEventListener('click', () => {
    if (hiitTimer) clearInterval(hiitTimer);
    hiitState.totalRounds = Number(document.getElementById('hiitRounds').value);
    hiitState.workSec = Number(document.getElementById('hiitWork').value);
    hiitState.restSec = Number(document.getElementById('hiitRest').value);
    hiitState.round = 1;
    hiitState.isRest = false;
    hiitState.sec = hiitState.workSec;
    hiitState.running = true;
    playHiitCue(true);
    renderHiitUI();

    hiitTimer = setInterval(() => {
      hiitState.sec--;
      if (hiitState.sec > 0 && hiitState.sec <= 3) beep(760, 0.08);
      if (hiitState.sec <= 0) {
        if (!hiitState.isRest) {
          if (hiitState.round >= hiitState.totalRounds) {
            clearInterval(hiitTimer);
            hiitTimer = null;
            hiitState.running = false;
            playFinishChime();
            hiitPhaseBadge.textContent = 'HIIT تمام شد! عالی چربی سوزاندی 🔥';
            hiitClock.textContent = '00:00';
            return;
          }
          hiitState.isRest = true;
          hiitState.sec = hiitState.restSec;
          playHiitCue(false);
        } else {
          hiitState.isRest = false;
          hiitState.round++;
          hiitState.sec = hiitState.workSec;
          playHiitCue(true);
        }
      }
      renderHiitUI();
    }, 1000);
  });

  document.getElementById('btnStopHiit').addEventListener('click', () => {
    if (hiitTimer) clearInterval(hiitTimer);
    hiitTimer = null;
    hiitState.running = false;
    hiitState.totalRounds = Number(document.getElementById('hiitRounds').value);
    hiitState.sec = Number(document.getElementById('hiitWork').value);
    renderHiitUI();
  });

  // --- Boxing Round Timer ---
  let boxTimer = null;
  let boxState = { running: false, round: 1, totalRounds: 3, isRest: false, sec: 120, workSec: 120, restSec: 60 };
  const boxClock = document.getElementById('boxClock');
  const boxPhaseBadge = document.getElementById('boxPhaseBadge');

  function renderBoxingUI() {
    boxClock.textContent = fmtTime(boxState.sec);
    if (!boxState.running) {
      boxPhaseBadge.textContent = `آماده برای راند ۱ از ${boxState.totalRounds}`;
      boxClock.style.color = '#fbbf24';
    } else if (boxState.isRest) {
      boxPhaseBadge.textContent = `استراحت بین راند ${boxState.round} و ${boxState.round + 1}`;
      boxClock.style.color = '#4ade80';
    } else {
      boxPhaseBadge.textContent = `🥊 راند ${boxState.round} از ${boxState.totalRounds} — کمر صاف!`;
      boxClock.style.color = '#fbbf24';
    }
  }

  document.getElementById('btnStartBox').addEventListener('click', () => {
    if (boxTimer) clearInterval(boxTimer);
    boxState.totalRounds = Number(document.getElementById('boxRounds').value);
    boxState.workSec = Number(document.getElementById('boxWork').value);
    boxState.round = 1;
    boxState.isRest = false;
    boxState.sec = boxState.workSec;
    boxState.running = true;
    playBoxingBell();
    renderBoxingUI();

    boxTimer = setInterval(() => {
      boxState.sec--;
      if (boxState.sec > 0 && boxState.sec <= 3) beep(760, 0.08);
      if (boxState.sec <= 0) {
        playBoxingBell();
        if (!boxState.isRest) {
          if (boxState.round >= boxState.totalRounds) {
            clearInterval(boxTimer);
            boxTimer = null;
            boxState.running = false;
            boxPhaseBadge.textContent = 'تمام راندهای بوکس انجام شد! 🔥';
            boxClock.textContent = '00:00';
            return;
          }
          boxState.isRest = true;
          boxState.sec = boxState.restSec;
        } else {
          boxState.isRest = false;
          boxState.round++;
          boxState.sec = boxState.workSec;
        }
      }
      renderBoxingUI();
    }, 1000);
  });

  document.getElementById('btnStopBox').addEventListener('click', () => {
    if (boxTimer) clearInterval(boxTimer);
    boxTimer = null;
    boxState.running = false;
    boxState.sec = Number(document.getElementById('boxWork').value);
    boxState.totalRounds = Number(document.getElementById('boxRounds').value);
    renderBoxingUI();
  });

  // --- Helpers for Exercise Sets & Smart Double-Progression Overload Engine ---
  function getAllPrograms() {
    return [DATA.warmup, ...DATA.days];
  }

  function getCurrentProgram() {
    return getAllPrograms().find((p) => p.id === state.selectedDayId) || DATA.days[0];
  }

  function getSetCount(ex) {
    return state.customSetCounts[ex.id] || ex.sets;
  }

  function getSetEntry(ex, idx) {
    const logs = state.setLogs[ex.id] || [];
    const fallbackW = ex.defaultWeight != null ? ex.defaultWeight : '';
    const fallbackR = ex.timed ? `${ex.workSeconds}s` : String(ex.minReps || 10);
    return {
      w: logs[idx]?.w !== undefined ? logs[idx].w : fallbackW,
      r: logs[idx]?.r !== undefined ? logs[idx].r : fallbackR
    };
  }

  function isExDone(ex) {
    const count = getSetCount(ex);
    const arr = state.completedSets[ex.id] || [];
    let c = 0;
    for (let i = 0; i < count; i++) if (arr[i]) c++;
    return c >= count;
  }

  // DOUBLE PROGRESSION + SPINE-SAFE AUTO-DELOAD ENGINE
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

    // 1. Spine Protection Mode if today's back pain >= 4
    if (state.todayPain >= 4) {
      const safeW = Math.max(2, roundHalf(activeWeight * 0.85));
      return {
        mode: 'deload',
        title: `🛡️ حالت محافظت کمر (کاهش ۱۵٪ وزنه)`,
        desc: `چون درد کمر امروز بالاست، برای حفظ عضله بدون فشار به مهره سمت راست با ${safeW} kg و فرم خیلی آهسته بزن.`,
        targetWeight: safeW,
        targetReps: minR,
        btnLabel: `اعمال وزنه ایمن (${safeW} kg)`
      };
    }

    // 2. Ready to Level Up! (Double Progression)
    if (allHitMax && (last || allCheckedToday)) {
      const nextW = roundHalf(refWeight + step);
      return {
        mode: 'levelup',
        title: `⬆️ آماده افزایش وزنه! (+${step} kg)`,
        desc: `عالی! همه ست‌ها را به سقف ${maxR} تکرار رساندی. وزنه را به ${nextW} kg بالا ببر و از ${minR} تکرار شروع کن.`,
        targetWeight: nextW,
        targetReps: minR,
        btnLabel: `اعمال ${nextW} kg × ${minR}`
      };
    }

    // 3. Weight too heavy -> keep or drop slightly
    if (anyBelowMin && (last || allCheckedToday)) {
      const dropW = Math.max(2, roundHalf(refWeight - step));
      return {
        mode: 'deload',
        title: `⚖️ تثبیت فرم قبل از سنگین کردن`,
        desc: `تکرارت زیر ${minR} آمده. یا با ${dropW} kg فرم را کامل کن، یا همین وزنه را نگه دار تا به ${minR}–${maxR} برسی.`,
        targetWeight: dropW,
        targetReps: minR,
        btnLabel: `تنظیم روی ${dropW} kg`
      };
    }

    // 4. Default: Build Reps first!
    const avgR = Math.round(refSets.reduce((a, s) => a + s.r, 0) / (refSets.length || 1));
    const nextRepGoal = Math.min(maxR, Math.max(minR, avgR + (last ? 1 : 0)));
    return {
      mode: 'build',
      title: `🔁 روش افزایش وزنه: اول تکرار را به ${maxR} برسان`,
      desc: last
        ? `جلسه قبل میانگین ${refWeight} kg × ${avgR} زدی. امروز با همین ${refWeight} kg تلاش کن به ${nextRepGoal} تکرار برسی (وقتی همه ست‌ها ${maxR} شد، +${step} kg اضافه می‌کنیم).`
        : `با ${activeWeight} kg شروع کن. هر وقت توانستی همه ${setCount} ست را تا ${maxR} تکرار تمیز و بی‌درد بزنی، اپ خودکار +${step} kg اضافه می‌کند.`,
      targetWeight: null,
      targetReps: null,
      btnLabel: null
    };
  }

  function updateSessionSummary(prog) {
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
          if (ex.defaultWeight != null && !ex.timed) {
            const e = getSetEntry(ex, i);
            totalVol += parseNum(e.w, 0) * parseNum(e.r, 0);
          }
        }
      }
    });

    document.getElementById('sessionSets').textContent = `${doneSets} / ${totalSets}`;
    document.getElementById('sessionVol').textContent = `${Math.round(totalVol).toLocaleString()} kg`;
    return { totalSets, doneSets, totalVol: Math.round(totalVol) };
  }

  // --- Pain Guard Pills ---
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
      renderWorkoutView();
      if (state.todayPain >= 4) {
        showToast('🛡️ حالت محافظت کمر فعال شد (پیشنهاد کاهش ۱۵٪ وزنه)');
      } else {
        showToast('✅ سطح درد کمر ثبت شد');
      }
    });
  });

  // --- Finish & Archive Workout Session ---
  document.getElementById('btnFinishSession').addEventListener('click', () => {
    const prog = getCurrentProgram();
    const { doneSets, totalVol } = updateSessionSummary(prog);
    if (doneSets === 0) {
      showToast('اول حداقل یک ست را تیک بزن!');
      return;
    }

    const d = todayKey();
    // Save per-exercise lastSession & PRs!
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
      dayTitle: prog.id === 'warmup' ? 'گرم کردن ۸ دقیقه‌ای' : `${prog.dayName} — ${prog.weekday}`,
      durationSec: sessionSeconds,
      doneSets,
      totalVolume: totalVol,
      pain: state.todayPain
    });

    // Clear ticks for this program so next week is fresh (keeping logged weights!)
    prog.exercises.forEach((ex) => {
      delete state.completedSets[ex.id];
    });

    if (sessionTimer) clearInterval(sessionTimer);
    sessionTimer = null;
    sessionRunning = false;
    sessionSeconds = 0;
    updateSessionClockUI();
    saveState();
    playFinishChime();
    showToast(`🏆 جلسه ذخیره شد! ${doneSets} ست | ${totalVol} kg`);
    renderWorkoutView();
    renderHistory();
  });

  // --- Workout Day Rendering ---
  function destroyPlayers() {
    activePlayers.forEach((p) => p.destroy());
    activePlayers = [];
  }

  function renderDayStrip() {
    const strip = document.getElementById('dayStrip');
    strip.innerHTML = '';
    getAllPrograms().forEach((prog) => {
      const btn = document.createElement('button');
      btn.className = 'day-pill' + (prog.id === state.selectedDayId ? ' active' : '');
      const top = prog.id === 'warmup' ? '🔥 گرم‌کردن' : prog.dayName;
      const sub = prog.id === 'warmup' ? '۸د + ۹۰-۹۰' : prog.weekday;
      btn.innerHTML = `<span class="dp-top">${top}</span><span class="dp-sub">${sub}</span>`;
      btn.addEventListener('click', () => {
        state.selectedDayId = prog.id;
        state.openExId = prog.exercises[0]?.id || null;
        saveState();
        renderWorkoutView();
      });
      strip.appendChild(btn);
    });
  }

  function renderDayHero(prog, stats) {
    const pct = stats.totalSets ? Math.round((stats.doneSets / stats.totalSets) * 100) : 0;
    document.getElementById('dayHero').innerHTML = `
      <div>
        <h2>${prog.title}</h2>
        <p>${prog.focus || prog.subtitle}</p>
      </div>
      <div class="meta-chips">
        <span class="chip green">📍 ${prog.location}</span>
        <span class="chip blue">⏱️ ${prog.duration}</span>
        <span class="chip amber">🎯 ${prog.exercises.length} حرکت</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="progress-meta">
        <span>پیشرفت امروز: ${stats.doneSets} از ${stats.totalSets} ست</span>
        <strong>${pct}%</strong>
      </div>
    `;
  }

  function renderWorkoutView() {
    destroyPlayers();
    renderDayStrip();
    renderPainPills();

    const prog = getCurrentProgram();
    if (!state.openExId || !prog.exercises.some((e) => e.id === state.openExId)) {
      state.openExId = prog.exercises[0]?.id || null;
    }
    const stats = updateSessionSummary(prog);
    renderDayHero(prog, stats);

    const list = document.getElementById('exerciseList');
    list.innerHTML = '';

    prog.exercises.forEach((ex, idx) => {
      const done = isExDone(ex);
      const isOpen = state.openExId === ex.id;
      const setCount = getSetCount(ex);
      const stepKg = ex.stepKg || 2.5;
      const overload = computeOverloadAdvice(ex);
      const pr = state.prs[ex.id];
      const last = state.lastSession[ex.id];

      const card = document.createElement('article');
      card.className = `ex-card${done ? ' completed' : ''}${isOpen ? ' open' : ''}`;

      const musclesHtml = ex.muscles.map((m) => `<span class="chip">${m}</span>`).join('');
      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.nameEn + ' proper form tutorial')}`;

      // Warm-up Ramp-Up calculation for first 2 weighted exercises
      const firstSetW = parseNum(getSetEntry(ex, 0).w, ex.defaultWeight || 0);
      const rampHtml = (idx < 2 && prog.id !== 'warmup' && firstSetW >= 10 && !ex.timed)
        ? `<div class="ramp-strip">🔥 <strong>ست‌های گرم‌کردن پیشنهادی:</strong> ست ۱: <strong>${roundHalf(firstSetW * 0.4)} kg × ۱۲</strong> | ست ۲: <strong>${roundHalf(firstSetW * 0.65)} kg × ۶</strong></div>`
        : '';

      // Overload box HTML
      let overloadHtml = '';
      if (overload) {
        const lastTxt = last?.sets?.length
          ? `جلسه قبل (${last.date.slice(5)}): ${last.sets[0].w}kg × ${last.sets.map((s) => s.r).join('/')}`
          : 'اولین ثبت این حرکت';
        const prTxt = pr?.maxWeight
          ? `🏆 رکورد: ${pr.maxWeight}kg × ${pr.bestRepsAtMax} (1RM≈${pr.est1RM}kg)`
          : '';
        overloadHtml = `
          <div class="overload-box ${overload.mode}">
            <div class="ov-head">
              <span class="ov-title">${overload.title}</span>
              ${overload.btnLabel ? `<button class="btn sm primary btn-apply-ov">${overload.btnLabel}</button>` : ''}
            </div>
            <div class="ov-desc">${overload.desc}</div>
            <div class="ov-meta">
              <span>📌 ${lastTxt}</span>
              ${prTxt ? `<span>${prTxt}</span>` : ''}
            </div>
          </div>
        `;
      }

      // Build sets rows
      const savedChecks = state.completedSets[ex.id] || [];
      let setsHtml = '';
      for (let s = 0; s < setCount; s++) {
        const isSetDone = !!savedChecks[s];
        const entry = getSetEntry(ex, s);
        const weightCell = (ex.defaultWeight != null || !ex.timed)
          ? `<div class="w-stepper">
               <button class="step-btn btn-w-minus" title="کم کردن وزنه">-</button>
               <input class="set-input inp-w" type="text" inputmode="decimal" placeholder="وزن" value="${entry.w}" />
               <button class="step-btn btn-w-plus" title="اضافه کردن وزنه">+</button>
             </div>`
          : `<input class="set-input inp-w" type="text" placeholder="وزن بدن" value="${entry.w || 'وزن بدن'}" />`;

        setsHtml += `
          <div class="set-row${isSetDone ? ' done' : ''}" data-ex="${ex.id}" data-set="${s}">
            <span class="set-label">ست ${s + 1}</span>
            ${weightCell}
            <input class="set-input inp-r" type="text" inputmode="numeric" placeholder="${ex.timed ? 'زمان' : 'تکرار'}" value="${entry.r}" />
            <button class="set-check" title="انجام شد">${isSetDone ? '✓' : ''}</button>
          </div>
        `;
      }

      const topBadges = [];
      if (ex.superset) topBadges.push(`<span class="chip purple">${ex.superset}</span>`);
      if (overload?.mode === 'levelup') topBadges.push(`<span class="chip green">⬆️ آماده افزایش وزنه</span>`);
      if (overload?.mode === 'deload') topBadges.push(`<span class="chip amber">🛡️ کاهش وزنه</span>`);

      card.innerHTML = `
        <div class="ex-head">
          <div class="ex-num">${done ? '✓' : idx + 1}</div>
          <div class="ex-info">
            ${topBadges.length ? `<div class="ex-top-badges">${topBadges.join('')}</div>` : ''}
            <h3 class="ex-title-fa">${ex.nameFa}</h3>
            <div class="ex-title-en">${ex.nameEn}</div>
            <div class="ex-quick-meta">
              <span>🔁 ${setCount} ست × ${ex.reps}</span>
              <span>⏱️ استراحت ${ex.restSeconds}ث</span>
            </div>
          </div>
          <span class="ex-toggle">▼</span>
        </div>
        <div class="ex-body">
          ${overloadHtml}
          ${rampHtml}

          <div class="video-box">
            <canvas class="video-canvas" width="360" height="210"></canvas>
            <div class="video-controls">
              <span class="phase-label">در حال پخش حرکت...</span>
              <div class="vc-btns">
                <button class="vc-btn btn-play active">⏸</button>
                <button class="vc-btn btn-slow">0.5x آهسته</button>
              </div>
            </div>
          </div>

          <div class="meta-chips">${musclesHtml}</div>

          <ol class="steps-list">
            ${ex.steps.map((st) => `<li>${st}</li>`).join('')}
          </ol>

          <div class="spine-tip">
            <strong>🛡️ ایمنی کمر:</strong> ${ex.spineTip}
          </div>

          <div class="ex-actions">
            ${ex.timed ? `<button class="btn amber btn-work-timer">▶ تایمر حرکت (${fmtTime(ex.workSeconds)})</button>` : ''}
            <button class="btn btn-rest-now">⏱️ استراحت (${ex.restSeconds}ث)</button>
            <a class="btn" href="${ytUrl}" target="_blank" rel="noopener">🎬 یوتیوب</a>
          </div>

          <div class="sets-box">
            <div class="sets-head">
              <span>ست</span>
              <span>وزنه (kg)</span>
              <span>${ex.timed ? 'زمان' : 'تکرار'}</span>
              <span>تیک</span>
            </div>
            ${setsHtml}
            <div class="sets-footer">
              <button class="btn sm btn-copy-s1">📋 کپی ست ۱ به همه</button>
              <button class="btn sm btn-add-set">+ ست</button>
              ${setCount > 1 ? `<button class="btn sm btn-rem-set">- حذف ست</button>` : ''}
            </div>
          </div>
        </div>
      `;

      // Accordion toggle
      card.querySelector('.ex-head').addEventListener('click', () => {
        state.openExId = state.openExId === ex.id ? null : ex.id;
        saveState();
        renderWorkoutView();
      });

      // Apply recommended overload weight button
      const applyBtn = card.querySelector('.btn-apply-ov');
      if (applyBtn && overload?.targetWeight != null) {
        applyBtn.addEventListener('click', () => {
          state.setLogs[ex.id] = [];
          for (let s = 0; s < setCount; s++) {
            state.setLogs[ex.id][s] = { w: overload.targetWeight, r: String(overload.targetReps || ex.minReps || 10) };
          }
          saveState();
          beep(920, 0.12);
          showToast(`✅ وزنه جدید ${overload.targetWeight} kg اعمال شد!`);
          renderWorkoutView();
        });
      }

      // Live animation ONLY for open card
      if (isOpen) {
        const canvas = card.querySelector('.video-canvas');
        const phaseEl = card.querySelector('.phase-label');
        const btnPlay = card.querySelector('.btn-play');
        const btnSlow = card.querySelector('.btn-slow');

        const player = new window.ExercisePlayer(canvas, ex.anim, prog.color || '#22c55e', (txt) => {
          phaseEl.textContent = txt;
        });
        activePlayers.push(player);

        btnPlay.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const next = !player.playing;
          player.setPlaying(next);
          btnPlay.textContent = next ? '⏸' : '▶';
          btnPlay.classList.toggle('active', next);
        });
        btnSlow.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const slow = player.speed === 1;
          player.setSpeed(slow ? 0.5 : 1);
          btnSlow.classList.toggle('active', slow);
        });
      }

      // Work / Rest buttons
      const workBtn = card.querySelector('.btn-work-timer');
      if (workBtn) {
        workBtn.addEventListener('click', () => {
          startSessionIfIdle();
          startCountdown(ex.workSeconds, `⏱️ ${ex.nameFa}`, 'work');
        });
      }
      card.querySelector('.btn-rest-now').addEventListener('click', () => {
        startCountdown(ex.restSeconds, `استراحت — ${ex.nameFa}`, 'rest');
      });

      // Set rows handlers (steppers, inputs, check)
      card.querySelectorAll('.set-row').forEach((row) => {
        const setIdx = Number(row.dataset.set);
        const inpW = row.querySelector('.inp-w');
        const inpR = row.querySelector('.inp-r');
        const chk = row.querySelector('.set-check');
        const btnMinus = row.querySelector('.btn-w-minus');
        const btnPlus = row.querySelector('.btn-w-plus');

        const saveInputs = () => {
          if (!state.setLogs[ex.id]) state.setLogs[ex.id] = [];
          state.setLogs[ex.id][setIdx] = { w: inpW.value, r: inpR.value };
          saveState();
          updateSessionSummary(prog);
        };
        inpW.addEventListener('change', saveInputs);
        inpR.addEventListener('change', saveInputs);

        if (btnMinus) {
          btnMinus.addEventListener('click', () => {
            const cur = parseNum(inpW.value, ex.defaultWeight || 0);
            const next = Math.max(0, roundHalf(cur - stepKg));
            inpW.value = next;
            saveInputs();
          });
        }
        if (btnPlus) {
          btnPlus.addEventListener('click', () => {
            const cur = parseNum(inpW.value, ex.defaultWeight || 0);
            const next = roundHalf(cur + stepKg);
            inpW.value = next;
            saveInputs();
          });
        }

        chk.addEventListener('click', () => {
          startSessionIfIdle();
          saveInputs();
          if (!state.completedSets[ex.id]) state.completedSets[ex.id] = [];
          const nowDone = !state.completedSets[ex.id][setIdx];
          state.completedSets[ex.id][setIdx] = nowDone;
          saveState();
          if (nowDone) {
            startCountdown(ex.restSeconds, `استراحت بعد ست ${setIdx + 1} — ${ex.nameFa}`, 'rest');
          }
          renderWorkoutView();
        });
      });

      // Copy Set 1 to All, Add Set, Remove Set
      card.querySelector('.btn-copy-s1').addEventListener('click', () => {
        const s0 = getSetEntry(ex, 0);
        state.setLogs[ex.id] = [];
        for (let i = 0; i < setCount; i++) {
          state.setLogs[ex.id][i] = { w: s0.w, r: s0.r };
        }
        saveState();
        showToast('📋 وزنه و تکرار ست ۱ برای همه ست‌ها کپی شد');
        renderWorkoutView();
      });

      card.querySelector('.btn-add-set').addEventListener('click', () => {
        const cur = getSetCount(ex);
        if (cur >= 8) return;
        state.customSetCounts[ex.id] = cur + 1;
        const prev = getSetEntry(ex, cur - 1);
        if (!state.setLogs[ex.id]) state.setLogs[ex.id] = [];
        state.setLogs[ex.id][cur] = { w: prev.w, r: prev.r };
        saveState();
        renderWorkoutView();
      });

      const remBtn = card.querySelector('.btn-rem-set');
      if (remBtn) {
        remBtn.addEventListener('click', () => {
          const cur = getSetCount(ex);
          if (cur <= 1) return;
          state.customSetCounts[ex.id] = cur - 1;
          saveState();
          renderWorkoutView();
        });
      }

      list.appendChild(card);
    });
  }

  // --- Nutrition Quick-Tap Tracker ---
  function getTodayNutr() {
    const k = todayKey();
    if (!state.dailyNutrition[k]) state.dailyNutrition[k] = { protein: 0, waterL: 0 };
    return state.dailyNutrition[k];
  }

  function getMacroTargets() {
    const w = parseFloat(document.getElementById('calcWeight').value) || DATA.profile.weightKg;
    const h = parseFloat(document.getElementById('calcHeight').value) || DATA.profile.heightCm;
    const age = parseFloat(document.getElementById('calcAge').value) || DATA.profile.age;
    const bmr = 10 * w + 6.25 * h - 5 * age + 5;
    const tdee = bmr * 1.52;
    const cutCal = Math.round((tdee - 750) / 10) * 10;
    const protein = Math.round(Math.min(180, Math.max(140, w * 1.65)));
    const water = Number(Math.max(3.0, w * 0.036).toFixed(1));
    return { w, h, age, cutCal, protein, water };
  }

  function renderNutrition() {
    const targets = getMacroTargets();
    const nutr = getTodayNutr();
    const pPct = Math.min(100, Math.round((nutr.protein / targets.protein) * 100));
    const wPct = Math.min(100, Math.round((nutr.waterL / targets.water) * 100));

    document.getElementById('protText').textContent = `${nutr.protein} / ${targets.protein} گرم (${pPct}%)`;
    document.getElementById('protBar').style.width = `${pPct}%`;
    document.getElementById('waterText').textContent = `${nutr.waterL.toFixed(1)} / ${targets.water} لیتر (${wPct}%)`;
    document.getElementById('waterBar').style.width = `${wPct}%`;

    const grid = document.getElementById('quickFoodGrid');
    grid.innerHTML = '';
    DATA.quickFoods.forEach((f) => {
      const btn = document.createElement('button');
      btn.className = 'qf-btn';
      btn.innerHTML = `${f.label}<span>+${f.protein}g پروتئین</span>`;
      btn.addEventListener('click', () => {
        nutr.protein += f.protein;
        saveState();
        beep(840, 0.08);
        showToast(`+${f.protein}g پروتئین ثبت شد 💪`);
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

  // --- Weight & Pain Logs + Dual Chart ---
  function renderHealthLogs() {
    const list = document.getElementById('logList');
    const chartWrap = document.getElementById('chartWrap');
    const logs = state.healthLogs.slice(-14);

    if (!logs.length) {
      chartWrap.innerHTML = '';
      list.innerHTML = '<div class="muted-sub" style="padding:8px;">هنوز وزنی ثبت نکرده‌اید — اولین رکورد (مثلاً 98) را بالا ثبت کنید.</div>';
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
          <text x="14" y="13" fill="#4ade80" font-size="9" font-family="Tahoma">سبز: وزن (kg)</text>
          <text x="115" y="13" fill="#fbbf24" font-size="9" font-family="Tahoma">زرد: درد کمر (۰-۱۰)</text>
        </svg>
      `;
    } else {
      chartWrap.innerHTML = '';
    }

    list.innerHTML = logs.slice().reverse().map((l) => `
      <div class="log-row">
        <span>📅 ${l.date}</span>
        <strong>⚖️ ${l.weight} kg</strong>
        <span class="chip ${l.pain <= 2 ? 'green' : l.pain <= 4 ? 'amber' : ''}">درد: ${l.pain}/10</span>
      </div>
    `).join('');
  }

  document.getElementById('btnSaveLog').addEventListener('click', () => {
    const w = parseFloat(document.getElementById('inpWeight').value);
    const p = parseInt(document.getElementById('inpPain').value, 10);
    if (isNaN(w)) return;
    const painVal = isNaN(p) ? state.todayPain : Math.max(0, Math.min(10, p));
    const d = todayKey();
    const idx = state.healthLogs.findIndex((x) => x.date === d);
    if (idx >= 0) state.healthLogs[idx] = { date: d, weight: w, pain: painVal };
    else state.healthLogs.push({ date: d, weight: w, pain: painVal });
    state.todayPain = painVal;
    saveState();
    beep(880, 0.12);
    showToast('✅ وزن و وضعیت کمر ثبت شد');
    renderHealthLogs();
    renderPainPills();
  });

  // --- Workout History & Streak ---
  function renderHistory() {
    const totalSessions = state.history.length;
    const totalSetsAll = state.history.reduce((a, h) => a + (h.doneSets || 0), 0);
    const totalTons = (state.history.reduce((a, h) => a + (h.totalVolume || 0), 0) / 1000).toFixed(1);

    document.getElementById('historySummary').innerHTML = `
      <div class="stat-box"><div class="stat-val">${totalSessions}</div><div class="stat-lbl">جلسات ثبت‌شده</div></div>
      <div class="stat-box"><div class="stat-val">${totalSetsAll}</div><div class="stat-lbl">مجموع ست‌ها</div></div>
      <div class="stat-box"><div class="stat-val ltr">${totalTons} t</div><div class="stat-lbl">تناژ جابه‌جاشده</div></div>
    `;

    const list = document.getElementById('historyList');
    if (!state.history.length) {
      list.innerHTML = '<div class="muted-sub" style="padding:6px;">بعد از هر جلسه دکمه «✅ پایان و ثبت رکورد» را بزن تا سابقه و افزایش وزنه‌ات هوشمند ثبت شود.</div>';
      return;
    }

    list.innerHTML = state.history.slice(-12).reverse().map((h) => `
      <div class="log-row">
        <span><strong>${h.dayTitle}</strong><br><small style="color:var(--muted)">${h.date} • ${fmtTime(h.durationSec)}</small></span>
        <span>${h.doneSets} ست</span>
        <strong class="ltr" style="color:var(--accent)">${h.totalVolume} kg</strong>
      </div>
    `).join('');
  }

  // --- Macro Calculator ---
  function renderMacros() {
    const t = getMacroTargets();
    state.calcWeight = t.w;
    state.calcHeight = t.h;
    state.calcAge = t.age;
    saveState();

    document.getElementById('macroStats').innerHTML = `
      <div class="stat-box"><div class="stat-val">${t.cutCal}</div><div class="stat-lbl">کالری لاغری سریع</div></div>
      <div class="stat-box"><div class="stat-val">${t.protein}g</div><div class="stat-lbl">پروتئین روزانه</div></div>
      <div class="stat-box"><div class="stat-val">${t.water}L</div><div class="stat-lbl">آب روزانه</div></div>
    `;
    renderNutrition();
  }

  document.getElementById('calcWeight').value = state.calcWeight;
  document.getElementById('calcHeight').value = state.calcHeight;
  document.getElementById('calcAge').value = state.calcAge;
  ['calcWeight', 'calcHeight', 'calcAge'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderMacros);
  });

  // --- Safety, Backup & Reset ---
  function renderForbidden() {
    document.getElementById('forbiddenList').innerHTML = DATA.forbidden
      .map((f) => `<div class="forbid-item"><h4>⛔ ${f.name}</h4><p>${f.why}</p></div>`)
      .join('');
  }

  document.getElementById('btnExportData').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spinesafe-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('💾 فایل پشتیبان دانلود شد');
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
        state = { ...structuredCloneSafe(defaultState), ...parsed };
        saveState();
        showToast('✅ اطلاعات با موفقیت بازیابی شد');
        initAll();
      } catch {
        showToast('❌ فایل پشتیبان نامعتبر است');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('btnResetWeek').addEventListener('click', () => {
    if (confirm('تیک همه ست‌های این هفته پاک شود؟ (وزنه‌ها، رکوردها و تاریخچه حفظ می‌شوند)')) {
      state.completedSets = {};
      saveState();
      renderWorkoutView();
      showToast('↺ هفته جدید آماده شروع است!');
    }
  });

  // --- Navigation & Toggles ---
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${target}`).classList.add('active');
      if (target === 'workout') renderWorkoutView();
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
    if (state.soundOn) beep(760, 0.1);
  });

  themeBtn.addEventListener('click', () => {
    state.lightMode = !state.lightMode;
    saveState();
    syncTopButtons();
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  function initAll() {
    syncTopButtons();
    updateSessionClockUI();
    renderWorkoutView();
    renderHiitUI();
    renderBoxingUI();
    renderMacros();
    renderHealthLogs();
    renderHistory();
    renderForbidden();
  }

  initAll();
})();
