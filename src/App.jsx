import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Check,
  Pencil,
  Trash2,
  X,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Bell,
  BellRing,
  ArrowRight,
  ClipboardList,
  ListPlus,
  Volume2,
  Globe,
} from 'lucide-react';
import {
  unlockAlarmAudio,
  playAlarmChime,
  saveTimerEnd,
  clearTimerEnd,
  checkMissedTimer,
} from './utils/iosAlarm';

const STORAGE_KEY = 'react-lesson-todos-v2';
const ACTIVE_TIMER_STORAGE_KEY = 'studytime-active-timer-v1';
const LANG_STORAGE_KEY = 'studytime-lang-v1';

const COPY = {
  en: {
    dir: 'ltr',
    appName: 'StudyTime',
    splashGift: 'Study Time Gift For UOKCOM',
    openApp: 'Open App',
    tapContinue: 'Tap anywhere to continue',
    all: 'All',
    active: 'Active',
    completed: 'Completed',
    clearCompleted: 'Clear completed',
    today: 'Today',
    yesterday: 'Yesterday',
    tomorrow: 'Tomorrow',
    noGoalsYet: 'No goals yet',
    left: 'left',
    done: 'done',
    goalsLabel: 'Goals',
    addGoalPlaceholder: 'Add a goal for',
    timer: 'Timer',
    add: 'Add',
    optionalCountdown: 'Optional countdown:',
    insertAfter: 'Insert new task after #',
    taskTitlePlaceholder: 'Task title...',
    insert: 'Insert',
    focusingNow: 'Focusing now',
    paused: 'Paused',
    finishAndNext: 'Finish & Next',
    finish: 'Finish',
    timesUp: "Time's up!",
    start: 'Start',
    resume: 'Resume',
    pause: 'Pause',
    reset: 'Reset',
    close: 'Close',
    cancel: 'Cancel',
    save: 'Save',
    alerts: 'Alerts',
    testAlarm: 'Test Alarm',
    overduePrefix: 'You have',
    unfinishedTask: 'unfinished task',
    unfinishedTasks: 'unfinished tasks',
    fromPrevDays: 'from previous days.',
    review: 'Review',
    moveToToday: 'Move to Today',
    finishedBannerPrefix: 'Countdown finished for',
    finishedBannerSuffix: '— tap Stop Alarm or mark it done.',
    stopAlarm: 'Stop Alarm',
    nextUp: 'Next up:',
    start30m: 'Start 30m',
    noGoalsPlanned: 'No goals planned for',
    footerSaved: 'StudyTime · Saved locally in your browser.',
    replayIntro: 'Replay intro',
    jumpToToday: 'Jump to Today',
    overdueLegend: 'Overdue',
    plannedLegend: 'Planned',
    doneLegend: 'Done',
    notifRunningTitle: 'StudyTime — Countdown Running',
    notifRemaining: 'remaining',
    notifFinishedTitle: 'StudyTime — Finished!',
    notifFinishedBody: 'Time is up for',
    notifMissedBody: 'Your study timer finished while your device was away.',
    sample1: 'Deep focus session (try starting the 2hr countdown)',
    sample2: 'Practice React props and useEffect cleanup',
    sample3: 'Quick untimed task (timers are optional)',
    samplePrev: 'Review yesterday’s unfinished study goal',
    botHi: 'Hi!',
    botWatching: 'Peek!',
    botHappy: 'Yay!',
    botFocused: 'Focus',
    botAlarm: 'Done!',
    botNudging: 'Psst!',
    botPoke: 'Hehe!',
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  ar: {
    dir: 'rtl',
    appName: 'StudyTime',
    splashGift: 'هدية StudyTime لطلاب كلية طب كربلاء',
    openApp: 'دخول التطبيق',
    tapContinue: 'اضغط في أي مكان للمتابعة',
    all: 'الكل',
    active: 'النشطة',
    completed: 'المكتملة',
    clearCompleted: 'حذف المكتملة',
    today: 'اليوم',
    yesterday: 'أمس',
    tomorrow: 'غداً',
    noGoalsYet: 'لا توجد أهداف بعد',
    left: 'متبقية',
    done: 'مكتمل',
    goalsLabel: 'أهداف',
    addGoalPlaceholder: 'أضف هدفاً لـ',
    timer: 'مؤقت',
    add: 'إضافة',
    optionalCountdown: 'مؤقت اختياري:',
    insertAfter: 'إدراج مهمة جديدة بعد #',
    taskTitlePlaceholder: 'عنوان المهمة...',
    insert: 'إدراج',
    focusingNow: 'تركيز الآن',
    paused: 'متوقف مؤقتاً',
    finishAndNext: 'إنهاء والتالي',
    finish: 'إنهاء',
    timesUp: 'انتهى الوقت!',
    start: 'ابدأ',
    resume: 'استئناف',
    pause: 'إيقاف مؤقت',
    reset: 'إعادة ضبط',
    close: 'إغلاق',
    cancel: 'إلغاء',
    save: 'حفظ',
    alerts: 'التنبيهات',
    testAlarm: 'اختبار المنبه',
    overduePrefix: 'لديك',
    unfinishedTask: 'مهمة غير مكتملة',
    unfinishedTasks: 'مهام غير مكتملة',
    fromPrevDays: 'من الأيام السابقة.',
    review: 'مراجعة',
    moveToToday: 'نقل إلى اليوم',
    finishedBannerPrefix: 'انتهى العد التنازلي لـ',
    finishedBannerSuffix: '— اضغط إيقاف المنبه أو علّمها كمكتملة.',
    stopAlarm: 'إيقاف المنبه',
    nextUp: 'التالي:',
    start30m: 'بدء 30 د',
    noGoalsPlanned: 'لا توجد أهداف مجدولة ليوم',
    footerSaved: 'StudyTime · محفوظ محلياً في متصفحك.',
    replayIntro: 'إعادة المقدمة',
    jumpToToday: 'الذهاب لليوم',
    overdueLegend: 'متأخر',
    plannedLegend: 'مجدول',
    doneLegend: 'مكتمل',
    notifRunningTitle: 'StudyTime — المؤقت يعمل',
    notifRemaining: 'متبقي',
    notifFinishedTitle: 'StudyTime — انتهى الوقت!',
    notifFinishedBody: 'انتهى وقت',
    notifMissedBody: 'انتهى مؤقت الدراسة أثناء قفل الجهاز أو الخروج من التطبيق.',
    sample1: 'جلسة تركيز عميق (جرّب مؤقت الساعتين)',
    sample2: 'مراجعة محاضرات الجراحة والـ OSCE',
    sample3: 'مهمة سريعة بدون مؤقت',
    samplePrev: 'مراجعة هدف دراسي متبقٍ من أمس',
    botHi: 'أهلاً!',
    botWatching: 'أراقب!',
    botHappy: 'ياي!',
    botFocused: 'تركيز',
    botAlarm: 'انتهى!',
    botNudging: 'بسست!',
    botPoke: 'ههه!',
    months: [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
    ],
    weekdays: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
  },
};

const FILTERS = [
  { id: 'all', key: 'all' },
  { id: 'active', key: 'active' },
  { id: 'completed', key: 'completed' },
];

const TIMER_PRESETS_MINUTES = [
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '1h', minutes: 60 },
  { label: '2h', minutes: 120 },
];

// Normalized spots around the viewport + block-hiding cover zones
const ROBOT_SPOTS = [
  { x: 0.84, y: 0.86, hiding: false },
  { x: 0.16, y: 0.84, hiding: false },
  { x: 0.88, y: 0.34, hiding: true },
  { x: 0.12, y: 0.44, hiding: true },
  { x: 0.50, y: 0.91, hiding: true },
  { x: 0.86, y: 0.62, hiding: true },
  { x: 0.14, y: 0.68, hiding: true },
  { x: 0.52, y: 0.14, hiding: false },
];

// --- Modern Minimal UI Audio (Web Audio API) ---
let uiAudioCtx = null;
let noiseBufferCache = null;

function getUiAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!uiAudioCtx) uiAudioCtx = new AudioCtx();
  if (uiAudioCtx.state === 'suspended') {
    uiAudioCtx.resume().catch(() => {});
  }
  return uiAudioCtx;
}

function getSoftNoiseBuffer(ctx) {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const length = Math.floor(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    const env = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * env * env;
  }
  noiseBufferCache = buffer;
  return buffer;
}

function playUiSound(type = 'tap') {
  try {
    const ctx = getUiAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'tap') {
      const noise = ctx.createBufferSource();
      noise.buffer = getSoftNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.Q.setValueAtTime(1.4, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.06, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.025);

      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(190, now);
      body.frequency.exponentialRampToValueAtTime(95, now + 0.035);
      bodyGain.gain.setValueAtTime(0.045, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.038);

      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now);
      body.stop(now + 0.04);
    } else if (type === 'done') {
      [587.33, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + idx * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.075, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.24);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.26);
      });
    } else if (type === 'chirp') {
      [523.25, 698.46].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + idx * 0.055;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.06, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.13);
      });
    }
  } catch {}
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayKey() {
  return toDateKey(new Date());
}

function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return toDateKey(new Date(y, m - 1, d + deltaDays));
}

function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatDateHeading(dateKey, t) {
  const today = getTodayKey();
  if (dateKey === today) return t.today;
  if (dateKey === shiftDateKey(today, -1)) return t.yesterday;
  if (dateKey === shiftDateKey(today, 1)) return t.tomorrow;
  return parseDateKey(dateKey).toLocaleDateString(t.dir === 'rtl' ? 'ar-IQ' : undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatShortDate(dateKey, t) {
  if (dateKey === getTodayKey()) return t.today;
  return parseDateKey(dateKey).toLocaleDateString(t.dir === 'rtl' ? 'ar-IQ' : undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

function splitSecondsToInputs(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return { hours: '', minutes: '' };
  const totalMinutes = Math.round(totalSeconds / 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return { hours: h > 0 ? String(h) : '', minutes: m > 0 ? String(m) : '' };
}

function inputsToSeconds(hoursStr, minutesStr) {
  const h = Math.max(0, parseInt(hoursStr, 10) || 0);
  const m = Math.max(0, parseInt(minutesStr, 10) || 0);
  const total = h * 3600 + m * 60;
  return total > 0 ? total : null;
}

function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month, 1);
  const startingWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: startingWeekday }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toDateKey(new Date(year, month, day)));
  }
  return cells;
}

function loadSavedLanguage() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'ar' || saved === 'en' ? saved : null;
  } catch {
    return null;
  }
}

function loadActiveTimerState() {
  try {
    const raw = window.localStorage.getItem(ACTIVE_TIMER_STORAGE_KEY);
    if (!raw) return { taskId: null, endTime: null };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.taskId === 'string' && typeof parsed.endTime === 'number') {
      return { taskId: parsed.taskId, endTime: parsed.endTime };
    }
  } catch {}
  return { taskId: null, endTime: null };
}

function saveActiveTimerState(taskId, endTime) {
  try {
    if (taskId && endTime) {
      window.localStorage.setItem(ACTIVE_TIMER_STORAGE_KEY, JSON.stringify({ taskId, endTime }));
      saveTimerEnd(Math.max(0, endTime - Date.now()));
    } else {
      window.localStorage.removeItem(ACTIVE_TIMER_STORAGE_KEY);
      clearTimerEnd();
    }
  } catch {}
}

function playFinishChime() {
  try { playAlarmChime(); } catch {}
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + i * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.5);
    });
  } catch {}
}

async function showAppNotification(title, body, options = {}) {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    const notifOptions = {
      body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag: options.tag || 'studytime-timer',
      renotify: Boolean(options.renotify),
      requireInteraction: Boolean(options.requireInteraction),
      silent: Boolean(options.silent),
    };
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, notifOptions);
        return;
      }
    }
    new Notification(title, notifOptions);
  } catch {}
}

async function clearTimerNotifications(tags = ['studytime-running', 'studytime-finish']) {
  try {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg || typeof reg.getNotifications !== 'function') return;
    const active = await reg.getNotifications();
    active.forEach((n) => {
      if (!tags.length || tags.includes(n.tag)) n.close();
    });
  } catch {}
}

function getNativePlugins() {
  try {
    if (typeof window === 'undefined' || !window.Capacitor) return null;
    if (typeof window.Capacitor.isNativePlatform === 'function' && !window.Capacitor.isNativePlatform()) {
      return null;
    }
    return window.Capacitor.Plugins || null;
  } catch {
    return null;
  }
}

async function startLiveTimerAlert(taskText, endTimeMs, secondsRemaining, t) {
  const native = getNativePlugins();
  if (native && native.CountdownNotification) {
    try {
      await native.CountdownNotification.start({
        title: t.appName,
        body: taskText,
        endTime: endTimeMs,
      });
      return;
    } catch {}
  }

  showAppNotification(
    t.notifRunningTitle,
    `${taskText} · ${formatDuration(secondsRemaining)} ${t.notifRemaining}`,
    { tag: 'studytime-running', silent: true }
  );
}

async function stopLiveTimerAlert() {
  const native = getNativePlugins();
  if (native && native.CountdownNotification) {
    try { await native.CountdownNotification.stop(); } catch {}
  }
  clearTimerNotifications();
}

async function stopFinishAlarm() {
  try { clearTimerEnd(); } catch {}
  const native = getNativePlugins();
  if (native && native.CountdownNotification && native.CountdownNotification.stopAlarm) {
    try { await native.CountdownNotification.stopAlarm(); } catch {}
  }
  clearTimerNotifications(['studytime-finish']);
}

function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createSampleTasks(lang = 'en') {
  const t = COPY[lang] || COPY.en;
  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  return [
    { id: 'starter-1', text: t.sample1, completed: false, date: today, durationSeconds: 7200, remainingSeconds: 7200 },
    { id: 'starter-2', text: t.sample2, completed: false, date: today, durationSeconds: 1800, remainingSeconds: 1800 },
    { id: 'starter-3', text: t.sample3, completed: false, date: today, durationSeconds: null, remainingSeconds: null },
    { id: 'starter-prev-1', text: t.samplePrev, completed: false, date: yesterday, durationSeconds: 1500, remainingSeconds: 1500 },
  ];
}

function normalizeTask(task, fallbackDate) {
  const duration = typeof task.durationSeconds === 'number' && task.durationSeconds > 0 ? task.durationSeconds : null;
  const remaining = duration === null
    ? null
    : typeof task.remainingSeconds === 'number'
      ? Math.max(0, Math.min(duration, task.remainingSeconds))
      : duration;
  return {
    id: task.id || createTaskId(),
    text: String(task.text || ''),
    completed: Boolean(task.completed),
    date: typeof task.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.date) ? task.date : fallbackDate,
    durationSeconds: duration,
    remainingSeconds: remaining,
  };
}

function loadSavedTasks() {
  const today = getTodayKey();
  const initialLang = loadSavedLanguage() || 'en';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacy = window.localStorage.getItem('react-lesson-todos-v1');
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
          return parsedLegacy.map((t) => normalizeTask(t, today));
        }
      }
      return createSampleTasks(initialLang);
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((t) => normalizeTask(t, today)) : createSampleTasks(initialLang);
  } catch {
    return createSampleTasks(initialLang);
  }
}

function RobotBuddy({
  mood = 'watching',
  gaze = { x: 0, y: 0 },
  size = 86,
  floating = false,
  position = { x: 0.84, y: 0.86 },
  isRunning = false,
  isHiding = false,
  bubbleText = '',
  onPoke,
}) {
  const gx = Math.max(-5, Math.min(5, gaze.x * 5));
  const gy = Math.max(-4, Math.min(4, gaze.y * 4));
  const tilt = Math.max(-10, Math.min(10, gaze.x * 9));
  const isWaving = mood === 'wave' || mood === 'poke';

  return (
    <div
      style={
        floating
          ? {
              left: `${Math.round(position.x * 100)}%`,
              top: `${Math.round(position.y * 100)}%`,
              transform: `translate(-50%, ${isHiding ? '-18%' : '-50%'}) rotate(${tilt * 0.35}deg)`,
              transition:
                'left 1250ms cubic-bezier(0.22, 1, 0.36, 1), top 1250ms cubic-bezier(0.22, 1, 0.36, 1), transform 450ms ease-out',
            }
          : { transform: `rotate(${tilt * 0.3}deg)`, transition: 'transform 300ms ease-out' }
      }
      className={floating ? 'fixed z-20 pointer-events-none' : 'relative inline-flex select-none'}
    >
      <style>{`
        @keyframes stBotRunLeft {
          0%, 100% { transform: rotate(22deg) translateY(0px); }
          50% { transform: rotate(-28deg) translateY(-4px); }
        }
        @keyframes stBotRunRight {
          0%, 100% { transform: rotate(-24deg) translateY(-4px); }
          50% { transform: rotate(26deg) translateY(0px); }
        }
        @keyframes stBotIdleHop {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes stBotWaveArm {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-36deg); }
          50% { transform: rotate(14deg); }
          75% { transform: rotate(-30deg); }
        }
        .st-bot-idle { animation: stBotIdleHop 2.4s ease-in-out infinite; }
        .st-bot-leg-l { transform-origin: 48px 94px; animation: stBotRunLeft 0.42s ease-in-out infinite; }
        .st-bot-leg-r { transform-origin: 72px 94px; animation: stBotRunRight 0.42s ease-in-out infinite; }
        .st-bot-wave { transform-origin: 95px 72px; animation: stBotWaveArm 0.85s ease-in-out infinite; }
      `}</style>

      <div className="pointer-events-auto relative flex flex-col items-center">
        {bubbleText && (
          <div className="mb-1 rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-md ring-1 ring-white/20 backdrop-blur">
            {bubbleText}
          </div>
        )}

        <button
          type="button"
          onClick={onPoke}
          aria-label="Robot buddy"
          className="group relative rounded-full p-0.5 focus:outline-none active:scale-95 transition-transform"
        >
          <svg
            width={size}
            height={size * 1.08}
            viewBox="0 0 120 132"
            className={`${isRunning ? '' : 'st-bot-idle'} overflow-visible drop-shadow-[0_12px_18px_rgba(15,23,42,0.24)]`}
          >
            <defs>
              <linearGradient id="stSkin3D" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id="stHoodie3D" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#312e81" />
              </linearGradient>
              <linearGradient id="stScarf3D" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#e11d48" />
              </linearGradient>
              <linearGradient id="stLens3D" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.35" />
              </linearGradient>
            </defs>

            {/* Shadow */}
            <ellipse cx="60" cy="124" rx="26" ry="5" fill="#0f172a" opacity="0.16" />

            {/* Articulated Legs & Sneakers */}
            <g className={isRunning ? 'st-bot-leg-l' : ''}>
              <rect x="44" y="94" width="8" height="16" rx="4" fill="#334155" />
              <path d="M37 109 Q48 104 54 112 Q54 118 38 118 Q34 114 37 109 Z" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
            </g>
            <g className={isRunning ? 'st-bot-leg-r' : ''}>
              <rect x="68" y="94" width="8" height="16" rx="4" fill="#334155" />
              <path d="M66 112 Q72 104 83 109 Q86 114 82 118 Q66 118 66 112 Z" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
            </g>

            {/* Hoodie Torso */}
            <path d="M35 72 Q60 66 85 72 L89 98 Q60 105 31 98 Z" fill="url(#stHoodie3D)" stroke="#c7d2fe" strokeWidth="2" />
            {/* Hoodie Pocket & Drawstrings */}
            <path d="M44 87 Q60 92 76 87 L74 97 Q60 101 46 97 Z" fill="#4338ca" opacity="0.7" />
            <line x1="54" y1="74" x2="54" y2="85" stroke="#e0e7ff" strokeWidth="2" strokeLinecap="round" />
            <line x1="66" y1="74" x2="66" y2="85" stroke="#e0e7ff" strokeWidth="2" strokeLinecap="round" />

            {/* Left Sleeve + Glove */}
            <path d="M35 76 Q17 85 22 97" fill="none" stroke="url(#stHoodie3D)" strokeWidth="9.5" strokeLinecap="round" />
            <circle cx="22" cy="98" r="5.2" fill="#f8fafc" stroke="#4f46e5" strokeWidth="1.8" />

            {/* Right Waving Sleeve + Glove */}
            <g className={isWaving ? 'st-bot-wave' : ''}>
              <path d="M85 76 Q107 62 103 40" fill="none" stroke="url(#stHoodie3D)" strokeWidth="9.5" strokeLinecap="round" />
              <circle cx="103" cy="38" r="6" fill="#f8fafc" stroke="#4f46e5" strokeWidth="1.8" />
            </g>

            {/* Cozy Scarf */}
            <rect x="38" y="66" width="44" height="9" rx="4.5" fill="url(#stScarf3D)" />
            <path d="M71 72 L77 88 L69 87 L65 73 Z" fill="#e11d48" />

            {/* Antenna + Beret Cap */}
            <line x1="60" y1="12" x2="60" y2="27" stroke="#4f46e5" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="60" cy="10" r="5.2" fill={mood === 'alarm' ? '#f59e0b' : '#34d399'} />
            <path d="M27 37 Q60 15 93 37 Q60 32 27 37 Z" fill="#1e1b4b" />

            {/* Cute Rounded Head */}
            <rect x="25" y="28" width="70" height="44" rx="21" fill="url(#stSkin3D)" stroke="#4f46e5" strokeWidth="3" />
            <path d="M40 33 Q60 29 80 33" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />

            {/* Rosy Cheeks */}
            <ellipse cx="36" cy="58" rx="6" ry="3.4" fill="#fb7185" opacity={mood === 'happy' || mood === 'poke' ? '0.95' : '0.6'} />
            <ellipse cx="84" cy="58" rx="6" ry="3.4" fill="#fb7185" opacity={mood === 'happy' || mood === 'poke' ? '0.95' : '0.6'} />

            {/* Cute Glasses + Expressive Eyes */}
            <g transform={`translate(${gx * 0.55}, ${gy * 0.4})`}>
              <rect x="32" y="38" width="24" height="18" rx="8.5" fill="url(#stLens3D)" stroke="#1e1b4b" strokeWidth="2.8" />
              <rect x="64" y="38" width="24" height="18" rx="8.5" fill="url(#stLens3D)" stroke="#1e1b4b" strokeWidth="2.8" />
              <line x1="56" y1="47" x2="64" y2="47" stroke="#1e1b4b" strokeWidth="2.8" />

              {mood === 'happy' || mood === 'poke' ? (
                <>
                  <path d="M38 50 Q44 42 50 50" fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
                  <path d="M70 50 Q76 42 82 50" fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
                </>
              ) : mood === 'alarm' ? (
                <>
                  <circle cx="44" cy="47.5" r="5.2" fill="#f59e0b" />
                  <circle cx="76" cy="47.5" r="5.2" fill="#f59e0b" />
                  <circle cx="44" cy="47.5" r="2" fill="#0f172a" />
                  <circle cx="76" cy="47.5" r="2" fill="#0f172a" />
                </>
              ) : (
                <>
                  <circle cx={44 + gx * 0.65} cy={47.5 + gy * 0.65} r="4.8" fill="#0f172a" />
                  <circle cx={76 + gx * 0.65} cy={47.5 + gy * 0.65} r="4.8" fill="#0f172a" />
                  <circle cx={45.9 + gx * 0.65} cy={45.4 + gy * 0.65} r="2.1" fill="#ffffff" />
                  <circle cx={77.9 + gx * 0.65} cy={45.4 + gy * 0.65} r="2.1" fill="#ffffff" />
                </>
              )}
            </g>

            {/* Cute Mouth */}
            {mood === 'alarm' ? (
              <circle cx="60" cy="63" r="4" fill="#f59e0b" />
            ) : mood === 'nudging' ? (
              <path d="M54 63.5 Q60 60.5 66 63.5" fill="none" stroke="#e11d48" strokeWidth="2.6" strokeLinecap="round" />
            ) : (
              <path d="M53 61.5 Q60 67.5 67 61.5" fill="none" stroke="#e11d48" strokeWidth="2.7" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}

function SplashScreen({ onFinish, t, gaze }) {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFadingOut(true), 6500);
    const doneTimer = window.setTimeout(() => onFinish(), 7000);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  function handleSkip() {
    playUiSound('tap');
    setFadingOut(true);
    window.setTimeout(() => onFinish(), 250);
  }

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex cursor-pointer select-none flex-col items-center justify-center bg-gradient-to-br from-indigo-700 via-indigo-600 to-slate-900 px-6 text-center text-white transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="mb-3 flex items-center justify-center">
        <RobotBuddy
          mood="wave"
          gaze={gaze}
          size={128}
          bubbleText={t.botHi}
          onPoke={(e) => {
            e.stopPropagation();
            playUiSound('chirp');
          }}
        />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.appName}</h1>
      <p className="mt-3 max-w-sm rounded-full bg-white/15 px-5 py-2 text-sm font-semibold tracking-wide text-indigo-50 ring-1 ring-white/25 sm:text-base">
        {t.splashGift}
      </p>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); handleSkip(); }}
        className="mt-8 rounded-full bg-white px-5 py-2 text-xs font-semibold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
      >
        {t.openApp}
      </button>
      <p className="mt-3 text-[11px] text-indigo-200/80">{t.tapContinue}</p>
    </div>
  );
}

function LanguagePickerModal({ onSelect, gaze }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl ring-1 ring-slate-200">
        <div className="mx-auto mb-2 flex justify-center">
          <RobotBuddy mood="wave" gaze={gaze} size={96} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">اختر اللغة · Choose Language</h2>
        <p className="mt-1.5 text-xs text-slate-500">
          اختر لغتك المفضلة للمتابعة · Select your preferred language.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSelect('ar')}
            className="rounded-2xl bg-indigo-600 px-4 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            العربية
          </button>
          <button
            type="button"
            onClick={() => onSelect('en')}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-100"
          >
            English
          </button>
        </div>
      </div>
    </div>
  );
}

function CalendarPanel({ selectedDate, onSelectDate, onClose, tasksByDate, todayKey, t }) {
  const initialDate = parseDateKey(selectedDate);
  const currentRealYear = new Date().getFullYear();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [pickerMode, setPickerMode] = useState('days');
  const activeItemRef = useRef(null);
  const yearOptions = Array.from({ length: 36 }, (_, idx) => currentRealYear - 10 + idx);
  const cells = buildCalendarCells(viewYear, viewMonth);

  useEffect(() => {
    if (pickerMode !== 'days' && activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [pickerMode]);

  function handleSelectDay(dateKey) {
    onSelectDate(dateKey);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex select-none items-start justify-center bg-slate-900/25 p-4 pt-16 backdrop-blur-[2px] sm:pt-20" onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl ring-1 ring-slate-200/80" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPickerMode((m) => (m === 'month' ? 'days' : 'month'))}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-base font-semibold ${pickerMode === 'month' ? 'bg-indigo-600 text-white' : 'text-slate-900 hover:bg-indigo-50'}`}
            >
              <span>{t.months[viewMonth]}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            <button
              type="button"
              onClick={() => setPickerMode((m) => (m === 'year' ? 'days' : 'year'))}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-base font-semibold ${pickerMode === 'year' ? 'bg-indigo-600 text-white' : 'text-slate-900 hover:bg-indigo-50'}`}
            >
              <span>{viewYear}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setPickerMode('days');
                if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); } else setViewMonth((m) => m - 1);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPickerMode('days');
                if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); } else setViewMonth((m) => m + 1);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {pickerMode === 'month' && (
          <div className="max-h-64 overflow-y-auto rounded-2xl bg-slate-50 p-2">
            <div className="grid grid-cols-1 gap-1">
              {t.months.map((name, idx) => (
                <button
                  key={name}
                  ref={idx === viewMonth ? activeItemRef : null}
                  type="button"
                  onClick={() => { setViewMonth(idx); setPickerMode('days'); }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium ${idx === viewMonth ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-white'}`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        {pickerMode === 'year' && (
          <div className="max-h-64 overflow-y-auto rounded-2xl bg-slate-50 p-2">
            <div className="grid grid-cols-1 gap-1">
              {yearOptions.map((year) => (
                <button
                  key={year}
                  ref={year === viewYear ? activeItemRef : null}
                  type="button"
                  onClick={() => { setViewYear(year); setPickerMode('days'); }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium ${year === viewYear ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-white'}`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        )}

        {pickerMode === 'days' && (
          <>
            <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-medium text-slate-400">
              {t.weekdays.map((d) => <div key={d} className="py-1">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((dateKey, idx) => {
                if (!dateKey) return <div key={`empty-${idx}`} className="h-10" />;
                const dayNum = Number(dateKey.split('-')[2]);
                const isSelected = dateKey === selectedDate;
                const isToday = dateKey === todayKey;
                const summary = tasksByDate[dateKey];
                const hasIncomplete = summary && summary.incomplete > 0;
                const allDone = summary && summary.total > 0 && summary.incomplete === 0;
                const isPastIncomplete = dateKey < todayKey && hasIncomplete;
                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => handleSelectDay(dateKey)}
                    className={`relative flex h-10 flex-col items-center justify-center rounded-xl text-sm font-medium ${
                      isSelected ? 'bg-indigo-600 text-white' : isToday ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{dayNum}</span>
                    {(hasIncomplete || allDone) && (
                      <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : isPastIncomplete ? 'bg-amber-500' : hasIncomplete ? 'bg-indigo-400' : 'bg-emerald-500'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" />{t.overdueLegend}</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-indigo-400" />{t.plannedLegend}</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />{t.doneLegend}</span>
          </div>
          <button type="button" onClick={() => handleSelectDay(todayKey)} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">
            {t.jumpToToday}
          </button>
        </div>
      </div>
    </div>
  );
}

function TodoForm({ onAdd, selectedDate, todayKey, selectedDateLabel, t }) {
  const [text, setText] = useState('');
  const [showTimerOptions, setShowTimerOptions] = useState(false);
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const configuredSeconds = inputsToSeconds(hours, minutes);

  const placeholderText =
    t.dir === 'rtl' && selectedDate === todayKey
      ? 'أضف هدفاً لليوم...'
      : `${t.addGoalPlaceholder} ${selectedDateLabel}...`;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed, configuredSeconds);
    setText('');
    setHours('');
    setMinutes('');
    setShowTimerOptions(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholderText}
          className="flex-1 min-w-0 select-text rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="button"
          onClick={() => setShowTimerOptions((p) => !p)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-medium shadow-sm ${
            configuredSeconds || showTimerOptions ? 'border-indigo-200 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          <Timer className="h-4 w-4" />
          <span className="hidden sm:inline">{configuredSeconds ? formatDuration(configuredSeconds) : t.timer}</span>
        </button>
        <button
          type="submit"
          disabled={!text.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-sm disabled:opacity-45"
        >
          <Plus className="h-4 w-4" />
          <span>{t.add}</span>
        </button>
      </div>
      {showTimerOptions && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3">
          <span className="text-xs font-medium text-indigo-800">{t.optionalCountdown}</span>
          {TIMER_PRESETS_MINUTES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                const h = Math.floor(preset.minutes / 60);
                const m = preset.minutes % 60;
                setHours(h > 0 ? String(h) : '');
                setMinutes(m > 0 ? String(m) : '');
              }}
              className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
            >
              {preset.label}
            </button>
          ))}
          <div className="flex items-center gap-1.5 sm:ms-auto" dir="ltr">
            <input type="number" min="0" max="23" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="0" className="w-12 select-text rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs" />
            <span className="text-xs text-slate-500">h</span>
            <input type="number" min="0" max="59" value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="0" className="w-12 select-text rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs" />
            <span className="text-xs text-slate-500">m</span>
          </div>
        </div>
      )}
    </form>
  );
}

function InsertBetweenForm({ orderNumber, onInsert, onCancel, t }) {
  const [text, setText] = useState('');
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onInsert(trimmed, inputsToSeconds(hours, minutes));
    setText('');
    setHours('');
    setMinutes('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="my-2 space-y-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3 shadow-sm"
    >
      <div className="flex items-center justify-between text-xs font-semibold text-indigo-800">
        <span>{t.insertAfter}{orderNumber}</span>
        <button type="button" onClick={onCancel} className="rounded p-0.5 text-indigo-500 hover:bg-indigo-100">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.taskTitlePlaceholder}
          className="flex-1 min-w-0 select-text rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-45"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.insert}</span>
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {TIMER_PRESETS_MINUTES.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              const h = Math.floor(preset.minutes / 60);
              const m = preset.minutes % 60;
              setHours(h > 0 ? String(h) : '');
              setMinutes(m > 0 ? String(m) : '');
            }}
            className="rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200"
          >
            {preset.label}
          </button>
        ))}
        <div className="flex items-center gap-1 text-xs text-slate-600 sm:ms-auto" dir="ltr">
          <input type="number" min="0" max="23" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="0" className="w-11 select-text rounded-md border border-slate-200 bg-white px-1.5 py-1 text-center text-xs" />
          <span>h</span>
          <input type="number" min="0" max="59" value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="0" className="w-11 select-text rounded-md border border-slate-200 bg-white px-1.5 py-1 text-center text-xs" />
          <span>m</span>
        </div>
      </div>
    </form>
  );
}

function FilterBar({ activeFilter, onSelectFilter, counts, onClearCompleted, t }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
      <div className="inline-flex rounded-xl bg-slate-100 p-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onSelectFilter(f.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${activeFilter === f.id ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'}`}
          >
            <span>{t[f.key]}</span>
            <span className="rounded-full bg-slate-200/70 px-1.5 py-0.5 text-xs">{counts[f.id]}</span>
          </button>
        ))}
      </div>
      {counts.completed > 0 && (
        <button type="button" onClick={onClearCompleted} className="text-xs font-medium text-slate-500 hover:text-rose-600">
          {t.clearCompleted} ({counts.completed})
        </button>
      )}
    </div>
  );
}

function ActiveFocusBanner({ task, isRunning, hasNextTask, onToggleTimer, onFinishAndNext, t }) {
  const remaining = task.remainingSeconds ?? 0;
  const duration = task.durationSeconds ?? 1;
  const elapsedPct = Math.min(100, Math.max(0, Math.round(((duration - remaining) / duration) * 100)));

  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900 p-4 text-white shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-indigo-300">
            <span className={`h-2 w-2 rounded-full ${isRunning ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`} />
            {isRunning ? t.focusingNow : t.paused}
          </div>
          <p className="mt-0.5 truncate text-sm font-medium text-white">{task.text}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xl font-bold tabular-nums sm:text-2xl" dir="ltr">{formatDuration(remaining)}</span>
          <button type="button" onClick={onToggleTimer} className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button type="button" onClick={onFinishAndNext} className="inline-flex items-center gap-1 rounded-xl bg-indigo-500 px-3 py-2 text-xs font-medium">
            <span>{hasNextTask ? t.finishAndNext : t.finish}</span>
            {hasNextTask && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-indigo-400 transition-all duration-500" style={{ width: `${elapsedPct}%` }} />
      </div>
    </div>
  );
}

function TodoItem({
  task, orderNumber, canMoveUp, canMoveDown, isRunning, isInsertingAfter,
  onToggle, onEdit, onDelete, onMoveUp, onMoveDown, onToggleInsertAfter, onStartPause, onResetTimer, onSetTimer, t,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(task.text);
  const [draftHours, setDraftHours] = useState('');
  const [draftMinutes, setDraftMinutes] = useState('');
  const [showQuickTimer, setShowQuickTimer] = useState(false);

  const hasTimer = task.durationSeconds !== null;
  const remaining = task.remainingSeconds ?? 0;
  const isFinishedTimer = hasTimer && remaining === 0 && !task.completed;
  const timerProgress = hasTimer ? Math.min(100, Math.max(0, ((task.durationSeconds - remaining) / task.durationSeconds) * 100)) : 0;
  const isPartiallyUsed = hasTimer && remaining < task.durationSeconds;

  function startEditing() {
    const split = splitSecondsToInputs(task.durationSeconds);
    setDraftText(task.text);
    setDraftHours(split.hours);
    setDraftMinutes(split.minutes);
    setIsEditing(true);
    setShowQuickTimer(false);
  }

  function saveEdit(e) {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) { setIsEditing(false); return; }
    onEdit(task.id, trimmed, inputsToSeconds(draftHours, draftMinutes));
    setIsEditing(false);
  }

  return (
    <div
      className={`relative z-30 rounded-2xl border bg-white p-3 shadow-sm sm:px-4 ${
        isRunning
          ? 'border-indigo-300 ring-2 ring-indigo-100'
          : isFinishedTimer
            ? 'border-amber-300 bg-amber-50/30'
            : 'border-slate-100'
      }`}
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        <div className="flex shrink-0 flex-col items-center pt-0.5">
          <span className={`flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-semibold ${isRunning ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {orderNumber}
          </span>
          {(canMoveUp || canMoveDown) && (
            <div className="mt-1 flex flex-col">
              <button
                type="button"
                onClick={() => onMoveUp(task.id)}
                disabled={!canMoveUp}
                aria-label="Move task up"
                className="rounded p-0.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 active:scale-95 disabled:opacity-25"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onMoveDown(task.id)}
                disabled={!canMoveDown}
                aria-label="Move task down"
                className="-mt-0.5 rounded p-0.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 active:scale-95 disabled:opacity-25"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${task.completed ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 bg-white text-transparent'}`}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </button>

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <form onSubmit={saveEdit} className="space-y-2.5">
              <input type="text" value={draftText} onChange={(e) => setDraftText(e.target.value)} className="w-full select-text rounded-lg border border-indigo-300 bg-indigo-50/40 px-2.5 py-1.5 text-sm" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-600" dir="ltr">
                  <Timer className="h-3.5 w-3.5 text-indigo-500" />
                  <input type="number" min="0" max="23" value={draftHours} onChange={(e) => setDraftHours(e.target.value)} placeholder="0" className="w-11 select-text rounded-md border border-slate-200 px-1.5 py-1 text-center text-xs" />
                  <span>h</span>
                  <input type="number" min="0" max="59" value={draftMinutes} onChange={(e) => setDraftMinutes(e.target.value)} placeholder="0" className="w-11 select-text rounded-md border border-slate-200 px-1.5 py-1 text-center text-xs" />
                  <span>m</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setIsEditing(false)} className="rounded-lg px-2.5 py-1 text-xs text-slate-500">{t.cancel}</button>
                  <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white"><Check className="h-3.5 w-3.5" />{t.save}</button>
                </div>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <span onDoubleClick={startEditing} className={`flex-1 min-w-0 select-text break-words text-sm sm:text-base ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{task.text}</span>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => onToggleInsertAfter(task.id)}
                    title={t.insert}
                    aria-label="Insert new task below"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${isInsertingAfter ? 'bg-indigo-100 text-indigo-700' : 'text-slate-400 hover:bg-indigo-50 hover:text-indigo-600'}`}
                  >
                    <ListPlus className="h-4 w-4" />
                  </button>
                  {!hasTimer && !task.completed && (
                    <button type="button" onClick={() => setShowQuickTimer((p) => !p)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"><Timer className="h-4 w-4" /></button>
                  )}
                  <button type="button" onClick={startEditing} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => onDelete(task.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>

              {hasTimer && !task.completed && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-xs font-semibold tabular-nums ${isRunning ? 'bg-indigo-600 text-white' : isFinishedTimer ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`} dir="ltr">
                    <Timer className="h-3.5 w-3.5" />
                    {isFinishedTimer ? t.timesUp : formatDuration(remaining)}
                  </span>
                  {!isFinishedTimer && (
                    <button type="button" onClick={() => onStartPause(task.id)} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${isRunning ? 'bg-slate-800 text-white' : 'bg-indigo-50 text-indigo-700'}`}>
                      {isRunning ? <><Pause className="h-3 w-3" /><span>{t.pause}</span></> : <><Play className="h-3 w-3" /><span>{isPartiallyUsed ? t.resume : t.start}</span></>}
                    </button>
                  )}
                  {isPartiallyUsed && (
                    <button type="button" onClick={() => onResetTimer(task.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500">
                      <RotateCcw className="h-3 w-3" /><span>{t.reset}</span>
                    </button>
                  )}
                  <div className="h-1 min-w-[60px] flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${isFinishedTimer ? 'bg-amber-500' : 'bg-indigo-500'}`} style={{ width: `${timerProgress}%` }} />
                  </div>
                </div>
              )}

              {showQuickTimer && !hasTimer && !task.completed && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 p-2">
                  {TIMER_PRESETS_MINUTES.map((preset) => (
                    <button key={preset.label} type="button" onClick={() => { onSetTimer(task.id, preset.minutes * 60); setShowQuickTimer(false); }} className="rounded-lg bg-white px-2 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                      {preset.label}
                    </button>
                  ))}
                  <button type="button" onClick={() => setShowQuickTimer(false)} className="ms-auto text-[11px] text-slate-400">{t.close}</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const isNative = Boolean(getNativePlugins());
  const todayKey = getTodayKey();
  const [language, setLanguage] = useState(() => loadSavedLanguage());
  const t = COPY[language || 'en'];

  const [tasks, setTasks] = useState(() => loadSavedTasks());
  const [selectedDate, setSelectedDate] = useState(() => getTodayKey());
  const [filter, setFilter] = useState('all');
  const [initialTimer] = useState(() => loadActiveTimerState());
  const [activeTaskId, setActiveTaskId] = useState(initialTimer.taskId);
  const [activeEndTime, setActiveEndTime] = useState(initialTimer.endTime);
  const [lastFocusedTaskId, setLastFocusedTaskId] = useState(initialTimer.taskId);
  const [notifStatus, setNotifStatus] = useState(() => {
    if (isNative) return 'unknown';
    try { return typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'; } catch { return 'unsupported'; }
  });
  const [insertAfterId, setInsertAfterId] = useState(null);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [nextPromptTaskId, setNextPromptTaskId] = useState(null);
  const [finishedBannerText, setFinishedBannerText] = useState(null);

  const [robotGaze, setRobotGaze] = useState({ x: 0, y: 0 });
  const [robotReaction, setRobotReaction] = useState(null);
  const [robotSpotIdx, setRobotSpotIdx] = useState(0);
  const [robotRunning, setRobotRunning] = useState(false);
  const reactionTimeoutRef = useRef(null);
  const runTimeoutRef = useRef(null);
  const lastMoveTimeRef = useRef(0);

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const copyRef = useRef(t);
  copyRef.current = t;

  function triggerRobotReaction(mood, durationMs = 2000, soundType = null) {
    if (soundType) playUiSound(soundType);
    setRobotReaction(mood);
    if (reactionTimeoutRef.current) window.clearTimeout(reactionTimeoutRef.current);
    reactionTimeoutRef.current = window.setTimeout(() => {
      setRobotReaction(null);
    }, durationMs);
  }

  function runToNextSpot() {
    setRobotRunning(true);
    setRobotSpotIdx((idx) => (idx + 1) % ROBOT_SPOTS.length);
    if (runTimeoutRef.current) window.clearTimeout(runTimeoutRef.current);
    runTimeoutRef.current = window.setTimeout(() => {
      setRobotRunning(false);
    }, 1300);
  }

  useEffect(() => {
    return () => {
      if (reactionTimeoutRef.current) window.clearTimeout(reactionTimeoutRef.current);
      if (runTimeoutRef.current) window.clearTimeout(runTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const roamInterval = window.setInterval(() => {
      runToNextSpot();
    }, 5200);
    return () => window.clearInterval(roamInterval);
  }, []);

  useEffect(() => {
    function updateGaze(clientX, clientY) {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const nx = (clientX / w) * 2 - 1;
      const ny = (clientY / h) * 2 - 1;
      setRobotGaze({ x: nx, y: ny });
    }

    function onPointerDown(e) {
      updateGaze(e.clientX, e.clientY);
    }

    function onPointerMove(e) {
      const now = Date.now();
      if (now - lastMoveTimeRef.current < 80) return;
      lastMoveTimeRef.current = now;
      updateGaze(e.clientX, e.clientY);
    }

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  useEffect(() => {
    try {
      document.documentElement.lang = language || 'en';
      document.documentElement.dir = t.dir;
    } catch {}
  }, [language, t.dir]);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch {}
  }, [tasks]);

  useEffect(() => {
    saveActiveTimerState(activeTaskId, activeEndTime);
  }, [activeTaskId, activeEndTime]);

  function handleSplashFinish() {
    setShowSplash(false);
    if (!loadSavedLanguage()) {
      setShowLanguagePicker(true);
    } else {
      triggerRobotReaction('wave', 2200, 'chirp');
    }
  }

  function handleSelectLanguage(nextLang) {
    setLanguage(nextLang);
    try { window.localStorage.setItem(LANG_STORAGE_KEY, nextLang); } catch {}
    setShowLanguagePicker(false);
    triggerRobotReaction('happy', 2000, 'chirp');
  }

  function toggleLanguage() {
    const nextLang = (language || 'en') === 'ar' ? 'en' : 'ar';
    handleSelectLanguage(nextLang);
  }

  useEffect(() => {
    const native = getNativePlugins();
    if (!native || !native.CountdownNotification || !native.CountdownNotification.checkNotificationPermission) return;

    const refreshStatus = () => {
      native.CountdownNotification.checkNotificationPermission()
        .then((res) => {
          if (res && res.granted) setNotifStatus('granted');
          else setNotifStatus('denied');
        })
        .catch(() => {});
    };

    refreshStatus();
    const onVis = () => { if (document.visibilityState === 'visible') refreshStatus(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', refreshStatus);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', refreshStatus);
    };
  }, [isNative]);

  useEffect(() => {
    function finishTaskTimer(taskId, taskText) {
      const currentCopy = copyRef.current;
      setTasks((prev) => prev.map((tItem) => (tItem.id === taskId ? { ...tItem, remainingSeconds: 0 } : tItem)));
      setActiveTaskId(null);
      setActiveEndTime(null);
      try { clearTimerEnd(); } catch {}
      setFinishedBannerText(taskText || currentCopy.appName);
      triggerRobotReaction('alarm', 5000);
      playFinishChime();
      showAppNotification(
        currentCopy.notifFinishedTitle,
        `${currentCopy.notifFinishedBody}: "${taskText || currentCopy.appName}".`,
        { tag: 'studytime-finish', renotify: true, requireInteraction: true }
      );
    }

    function syncRemainingTime() {
      const currentCopy = copyRef.current;
      const currentSaved = loadActiveTimerState();
      const targetId = activeTaskId || currentSaved.taskId;
      const targetEnd = activeEndTime || currentSaved.endTime;

      if (!targetId || !targetEnd) {
        try {
          checkMissedTimer(() => {
            const fallback = tasksRef.current.find((tItem) => tItem.id === lastFocusedTaskId);
            setFinishedBannerText(fallback ? fallback.text : currentCopy.appName);
            setActiveTaskId(null);
            setActiveEndTime(null);
            triggerRobotReaction('alarm', 5000);
            showAppNotification(
              currentCopy.notifFinishedTitle,
              currentCopy.notifMissedBody,
              { tag: 'studytime-finish', renotify: true, requireInteraction: true }
            );
          });
        } catch {}
        return;
      }

      const remainingMs = targetEnd - Date.now();
      const nextRemaining = Math.max(0, Math.ceil(remainingMs / 1000));
      const targetTask = tasksRef.current.find((tItem) => tItem.id === targetId);

      if (remainingMs <= 0) {
        finishTaskTimer(targetId, targetTask ? targetTask.text : currentCopy.appName);
        return;
      }

      if (!activeTaskId && currentSaved.taskId) {
        setActiveTaskId(currentSaved.taskId);
        setActiveEndTime(currentSaved.endTime);
        setLastFocusedTaskId(currentSaved.taskId);
      }

      setTasks((prev) => prev.map((tItem) => (tItem.id === targetId && tItem.durationSeconds !== null ? { ...tItem, remainingSeconds: nextRemaining } : tItem)));
    }

    syncRemainingTime();
    const intervalId = activeTaskId && activeEndTime ? window.setInterval(syncRemainingTime, 1000) : null;
    const onVis = () => { if (document.visibilityState === 'visible') syncRemainingTime(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', syncRemainingTime);

    return () => {
      if (intervalId) window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', syncRemainingTime);
    };
  }, [activeTaskId, activeEndTime, lastFocusedTaskId]);

  async function handleEnableNotifications() {
    try { unlockAlarmAudio(); } catch {}
    const native = getNativePlugins();
    if (native && native.CountdownNotification && native.CountdownNotification.requestNotificationPermission) {
      try {
        const res = await native.CountdownNotification.requestNotificationPermission();
        if (res && res.granted) {
          setNotifStatus('granted');
          return;
        }
        if (native.CountdownNotification.openNotificationSettings) {
          await native.CountdownNotification.openNotificationSettings();
        }
        return;
      } catch {}
    }
    try {
      if (!('Notification' in window)) return;
      const result = await Notification.requestPermission();
      setNotifStatus(result);
    } catch {}
  }

  function handleTestAlarm() {
    try { unlockAlarmAudio(); } catch {}
    triggerRobotReaction('alarm', 3000);
    playFinishChime();
    showAppNotification(t.notifFinishedTitle, t.notifMissedBody, {
      tag: 'studytime-finish',
      renotify: true,
    });
  }

  function handleAddTask(text, durationSeconds) {
    try { unlockAlarmAudio(); } catch {}
    setTasks((prev) => [...prev, {
      id: createTaskId(),
      text,
      completed: false,
      date: selectedDate,
      durationSeconds: durationSeconds ?? null,
      remainingSeconds: durationSeconds ?? null,
    }]);
    triggerRobotReaction('happy', 1900, 'tap');
  }

  function handleInsertAfterTask(afterTaskId, text, durationSeconds) {
    try { unlockAlarmAudio(); } catch {}
    const newTask = {
      id: createTaskId(),
      text,
      completed: false,
      date: selectedDate,
      durationSeconds: durationSeconds ?? null,
      remainingSeconds: durationSeconds ?? null,
    };
    setTasks((prev) => {
      const idx = prev.findIndex((tItem) => tItem.id === afterTaskId);
      if (idx === -1) return [...prev, newTask];
      const next = [...prev];
      next.splice(idx + 1, 0, newTask);
      return next;
    });
    setInsertAfterId(null);
    triggerRobotReaction('happy', 1900, 'tap');
  }

  function findNextIncompleteTask(currentTasks, dateKey, afterTaskId) {
    return currentTasks.filter((tItem) => tItem.date === dateKey && !tItem.completed && tItem.id !== afterTaskId)[0] || null;
  }

  function handleToggleTask(id) {
    try { unlockAlarmAudio(); } catch {}
    const target = tasks.find((tItem) => tItem.id === id);
    if (!target) return;
    const willComplete = !target.completed;
    setTasks((prev) => prev.map((tItem) => (tItem.id === id ? { ...tItem, completed: willComplete } : tItem)));
    if (willComplete) {
      triggerRobotReaction('happy', 2200, 'done');
      stopFinishAlarm();
      if (activeTaskId === id) { setActiveTaskId(null); setActiveEndTime(null); stopLiveTimerAlert(); }
      if (lastFocusedTaskId === id) setLastFocusedTaskId(null);
      if (finishedBannerText === target.text) setFinishedBannerText(null);
      const nextTask = findNextIncompleteTask(tasks, target.date, id);
      setNextPromptTaskId(nextTask ? nextTask.id : null);
    }
  }

  function handleEditTask(id, newText, newDurationSeconds) {
    try { unlockAlarmAudio(); } catch {}
    const existing = tasks.find((tItem) => tItem.id === id);
    const changed = existing ? existing.durationSeconds !== newDurationSeconds : true;
    if (activeTaskId === id) {
      if (newDurationSeconds === null) {
        setActiveTaskId(null); setActiveEndTime(null); stopLiveTimerAlert();
      } else if (changed) {
        const durationMs = newDurationSeconds * 1000;
        const nextEnd = Date.now() + durationMs;
        setActiveEndTime(nextEnd);
        try { saveTimerEnd(durationMs); } catch {}
        setFinishedBannerText(null);
        stopFinishAlarm();
        startLiveTimerAlert(newText, nextEnd, newDurationSeconds, t);
      }
    }
    setTasks((prev) => prev.map((tItem) => {
      if (tItem.id !== id) return tItem;
      const dChanged = tItem.durationSeconds !== newDurationSeconds;
      return {
        ...tItem,
        text: newText,
        durationSeconds: newDurationSeconds,
        remainingSeconds: newDurationSeconds === null ? null : dChanged ? newDurationSeconds : tItem.remainingSeconds,
      };
    }));
  }

  function handleDeleteTask(id) {
    stopFinishAlarm();
    if (activeTaskId === id) { setActiveTaskId(null); setActiveEndTime(null); stopLiveTimerAlert(); }
    if (lastFocusedTaskId === id) setLastFocusedTaskId(null);
    if (nextPromptTaskId === id) setNextPromptTaskId(null);
    if (insertAfterId === id) setInsertAfterId(null);
    setTasks((prev) => prev.filter((tItem) => tItem.id !== id));
  }

  function handleClearCompleted() {
    setTasks((prev) => prev.filter((tItem) => !(tItem.date === selectedDate && tItem.completed)));
  }

  function handleMoveTask(id, direction) {
    setTasks((prev) => {
      const dayIndices = [];
      prev.forEach((tItem, idx) => { if (tItem.date === selectedDate) dayIndices.push(idx); });
      const pos = dayIndices.findIndex((idx) => prev[idx].id === id);
      const swap = pos + direction;
      if (pos === -1 || swap < 0 || swap >= dayIndices.length) return prev;
      const next = [...prev];
      [next[dayIndices[pos]], next[dayIndices[swap]]] = [next[dayIndices[swap]], next[dayIndices[pos]]];
      return next;
    });
  }

  function handleStartPause(id) {
    try { unlockAlarmAudio(); } catch {}
    setFinishedBannerText(null);
    stopFinishAlarm();
    setNextPromptTaskId(null);
    const target = tasks.find((tItem) => tItem.id === id);
    if (!target || target.durationSeconds === null) return;
    if (activeTaskId === id) {
      playUiSound('tap');
      const pausedRemaining = activeEndTime ? Math.max(0, Math.ceil((activeEndTime - Date.now()) / 1000)) : target.remainingSeconds;
      setTasks((prev) => prev.map((tItem) => (tItem.id === id ? { ...tItem, remainingSeconds: pausedRemaining } : tItem)));
      setActiveTaskId(null); setActiveEndTime(null);
      stopLiveTimerAlert();
    } else {
      const secondsToRun = target.remainingSeconds === 0 ? target.durationSeconds : target.remainingSeconds;
      if (target.remainingSeconds === 0) {
        setTasks((prev) => prev.map((tItem) => (tItem.id === id ? { ...tItem, remainingSeconds: tItem.durationSeconds } : tItem)));
      }
      const durationMs = secondsToRun * 1000;
      const nextEnd = Date.now() + durationMs;
      setActiveTaskId(id); setActiveEndTime(nextEnd); setLastFocusedTaskId(id);
      try { saveTimerEnd(durationMs); } catch {}
      startLiveTimerAlert(target.text, nextEnd, secondsToRun, t);
      triggerRobotReaction('focused', 2200, 'tap');
    }
  }

  function handleResetTimer(id) {
    try { unlockAlarmAudio(); } catch {}
    stopFinishAlarm();
    if (activeTaskId === id) { setActiveTaskId(null); setActiveEndTime(null); stopLiveTimerAlert(); }
    setFinishedBannerText(null);
    setTasks((prev) => prev.map((tItem) => (tItem.id === id && tItem.durationSeconds !== null ? { ...tItem, remainingSeconds: tItem.durationSeconds } : tItem)));
  }

  function handleSetTimer(id, durationSeconds) {
    try { unlockAlarmAudio(); } catch {}
    setTasks((prev) => prev.map((tItem) => (tItem.id === id ? { ...tItem, durationSeconds, remainingSeconds: durationSeconds } : tItem)));
  }

  function handleFinishAndNext(taskId) {
    try { unlockAlarmAudio(); } catch {}
    stopFinishAlarm();
    const current = tasks.find((tItem) => tItem.id === taskId);
    if (!current) return;
    const nextTask = findNextIncompleteTask(tasks, current.date, taskId);
    setTasks((prev) => prev.map((tItem) => (tItem.id === taskId ? { ...tItem, completed: true } : tItem)));
    setActiveTaskId(null); setActiveEndTime(null); setLastFocusedTaskId(null); setFinishedBannerText(null);
    stopLiveTimerAlert();
    triggerRobotReaction('happy', 2200, 'done');
    if (nextTask && nextTask.durationSeconds !== null) {
      const nextSeconds = nextTask.remainingSeconds === 0 ? nextTask.durationSeconds : nextTask.remainingSeconds;
      const durationMs = nextSeconds * 1000;
      const nextEnd = Date.now() + durationMs;
      setActiveTaskId(nextTask.id); setActiveEndTime(nextEnd); setLastFocusedTaskId(nextTask.id);
      try { saveTimerEnd(durationMs); } catch {}
      startLiveTimerAlert(nextTask.text, nextEnd, nextSeconds, t);
    } else if (nextTask) {
      setNextPromptTaskId(nextTask.id);
    }
  }

  function handleMoveOverdueToToday() {
    setTasks((prev) => prev.map((tItem) => (!tItem.completed && tItem.date < todayKey ? { ...tItem, date: todayKey } : tItem)));
    setSelectedDate(todayKey);
    setReminderDismissed(true);
    triggerRobotReaction('happy', 2000, 'done');
  }

  const tasksByDate = tasks.reduce((acc, tItem) => {
    if (!acc[tItem.date]) acc[tItem.date] = { total: 0, incomplete: 0 };
    acc[tItem.date].total += 1;
    if (!tItem.completed) acc[tItem.date].incomplete += 1;
    return acc;
  }, {});

  const overdueTasks = tasks.filter((tItem) => !tItem.completed && tItem.date < todayKey);
  const earliestOverdueDate = overdueTasks.length > 0 ? overdueTasks.map((tItem) => tItem.date).sort()[0] : null;
  const dayTasks = tasks.filter((tItem) => tItem.date === selectedDate);
  const counts = {
    all: dayTasks.length,
    active: dayTasks.filter((tItem) => !tItem.completed).length,
    completed: dayTasks.filter((tItem) => tItem.completed).length,
  };
  const filteredTasks = dayTasks.filter((tItem) => (filter === 'active' ? !tItem.completed : filter === 'completed' ? tItem.completed : true));
  const completionPercent = counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);
  const focusTask = tasks.find((tItem) => tItem.id === (activeTaskId || lastFocusedTaskId));
  const showFocusBanner = Boolean(focusTask && !focusTask.completed && focusTask.durationSeconds !== null);
  const hasNextForFocus = showFocusBanner ? Boolean(findNextIncompleteTask(tasks, focusTask.date, focusTask.id)) : false;
  const nextPromptTask = nextPromptTaskId ? tasks.find((tItem) => tItem.id === nextPromptTaskId && !tItem.completed) : null;
  const selectedDateLabel = formatDateHeading(selectedDate, t);
  const headerTitle = t.dir === 'rtl' ? `${t.goalsLabel} ${selectedDateLabel}` : `${selectedDateLabel}'s ${t.goalsLabel}`;

  const currentSpot = ROBOT_SPOTS[robotSpotIdx];
  const baseRobotMood = finishedBannerText
    ? 'alarm'
    : activeTaskId
      ? 'focused'
      : overdueTasks.length > 0
        ? 'nudging'
        : 'watching';
  const currentRobotMood = robotReaction || baseRobotMood;
  const bubbleText =
    currentRobotMood === 'poke'
      ? t.botPoke
      : currentRobotMood === 'happy'
        ? t.botHappy
        : currentRobotMood === 'focused'
          ? t.botFocused
          : currentRobotMood === 'alarm'
            ? t.botAlarm
            : currentRobotMood === 'nudging'
              ? t.botNudging
              : t.botWatching;

  return (
    <div
      dir={t.dir}
      style={{
        WebkitTouchCallout: 'none',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
      className="min-h-dvh w-full select-none bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 px-4 py-6 font-sans text-slate-900 sm:py-10"
    >
      <div className="relative z-30 mx-auto max-w-2xl">
        <header className="relative z-30 mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button type="button" onClick={() => setIsCalendarOpen(true)} className="relative inline-flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-200/80">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <span>{formatShortDate(selectedDate, t)}</span>
              {overdueTasks.length > 0 && (
                <span className="absolute -end-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">{overdueTasks.length}</span>
              )}
            </button>
            <div className="flex items-center gap-2.5">
              <div className="hidden h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm sm:flex">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight sm:text-xl">{headerTitle}</h1>
                <p className="text-xs text-slate-500">{counts.all === 0 ? t.noGoalsYet : `${counts.active} ${t.left} · ${completionPercent}% ${t.done}`}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/80 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-indigo-600" />
              <span>{(language || 'en') === 'ar' ? 'EN' : 'ع'}</span>
            </button>
            <button
              type="button"
              onClick={handleTestAlarm}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/80 hover:bg-slate-50"
            >
              <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
              <span className="hidden sm:inline">{t.testAlarm}</span>
            </button>
            {notifStatus !== 'granted' && notifStatus !== 'unsupported' && (
              <button
                type="button"
                onClick={handleEnableNotifications}
                title={t.alerts}
                aria-label="Enable notification permission"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 py-2 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200/80 hover:bg-indigo-100"
              >
                <BellRing className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.alerts}</span>
              </button>
            )}
            <div className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200/70" dir="ltr">
              <button type="button" onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))} className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500"><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" onClick={() => setSelectedDate(todayKey)} className={`rounded-lg px-2 py-1 text-xs font-medium ${selectedDate === todayKey ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'}`}>{t.today}</button>
              <button type="button" onClick={() => setSelectedDate((d) => shiftDateKey(d, 1))} className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </header>

        {overdueTasks.length > 0 && !reminderDismissed && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 shadow-sm">
            <div className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-xs font-medium sm:text-sm">
                {t.overduePrefix} <strong>{overdueTasks.length} {overdueTasks.length === 1 ? t.unfinishedTask : t.unfinishedTasks}</strong> {t.fromPrevDays}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {earliestOverdueDate && <button type="button" onClick={() => setSelectedDate(earliestOverdueDate)} className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">{t.review}</button>}
              <button type="button" onClick={handleMoveOverdueToToday} className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-medium text-white">{t.moveToToday}</button>
              <button type="button" onClick={() => setReminderDismissed(true)} className="rounded-lg p-1 text-amber-600"><X className="h-4 w-4" /></button>
            </div>
          </div>
        )}

        {finishedBannerText && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900 shadow-sm">
            <p className="text-xs font-medium sm:text-sm">
              {t.finishedBannerPrefix} <strong>&ldquo;{finishedBannerText}&rdquo;</strong> {t.finishedBannerSuffix}
            </p>
            <button
              type="button"
              onClick={() => { setFinishedBannerText(null); stopFinishAlarm(); }}
              className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white"
            >
              {t.stopAlarm}
            </button>
          </div>
        )}

        <main className="relative z-30 space-y-5 rounded-3xl bg-white/95 p-4 shadow-lg shadow-slate-200/50 ring-1 ring-slate-200/60 backdrop-blur sm:p-6">
          {showFocusBanner && (
            <ActiveFocusBanner
              task={focusTask}
              isRunning={activeTaskId === focusTask.id}
              hasNextTask={hasNextForFocus}
              onToggleTimer={() => handleStartPause(focusTask.id)}
              onFinishAndNext={() => handleFinishAndNext(focusTask.id)}
              t={t}
            />
          )}

          {nextPromptTask && !activeTaskId && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3">
              <p className="text-xs text-indigo-900 sm:text-sm">{t.nextUp} <strong>{nextPromptTask.text}</strong></p>
              <div className="flex items-center gap-1.5">
                {nextPromptTask.durationSeconds !== null ? (
                  <button type="button" onClick={() => handleStartPause(nextPromptTask.id)} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white">
                    <Play className="h-3.5 w-3.5" />{t.start} ({formatDuration(nextPromptTask.remainingSeconds)})
                  </button>
                ) : (
                  <button type="button" onClick={() => {
                    try { unlockAlarmAudio(); } catch {}
                    const durationMs = 1800 * 1000;
                    const nextEnd = Date.now() + durationMs;
                    handleSetTimer(nextPromptTask.id, 1800);
                    setActiveTaskId(nextPromptTask.id); setActiveEndTime(nextEnd); setLastFocusedTaskId(nextPromptTask.id); setNextPromptTaskId(null);
                    try { saveTimerEnd(durationMs); } catch {}
                    startLiveTimerAlert(nextPromptTask.text, nextEnd, 1800, t);
                    triggerRobotReaction('focused', 2200, 'tap');
                  }} className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white">{t.start30m}</button>
                )}
                <button type="button" onClick={() => setNextPromptTaskId(null)} className="rounded-lg p-1 text-indigo-400"><X className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          {counts.all > 0 && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-indigo-600 transition-all duration-300" style={{ width: `${completionPercent}%` }} />
            </div>
          )}

          <TodoForm
            onAdd={handleAddTask}
            selectedDate={selectedDate}
            todayKey={todayKey}
            selectedDateLabel={selectedDateLabel}
            t={t}
          />
          <FilterBar activeFilter={filter} onSelectFilter={setFilter} counts={counts} onClearCompleted={handleClearCompleted} t={t} />

          {filteredTasks.length > 0 ? (
            <ul className="space-y-2.5">
              {filteredTasks.map((task) => {
                const dayOrderIndex = dayTasks.findIndex((tItem) => tItem.id === task.id);
                const isInsertingAfter = insertAfterId === task.id;
                return (
                  <li key={task.id}>
                    <TodoItem
                      task={task}
                      orderNumber={dayOrderIndex + 1}
                      canMoveUp={dayOrderIndex > 0}
                      canMoveDown={dayOrderIndex < dayTasks.length - 1}
                      isRunning={activeTaskId === task.id}
                      isInsertingAfter={isInsertingAfter}
                      onToggle={handleToggleTask}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                      onMoveUp={(id) => handleMoveTask(id, -1)}
                      onMoveDown={(id) => handleMoveTask(id, 1)}
                      onToggleInsertAfter={(id) => setInsertAfterId((cur) => (cur === id ? null : id))}
                      onStartPause={handleStartPause}
                      onResetTimer={handleResetTimer}
                      onSetTimer={handleSetTimer}
                      t={t}
                    />
                    {isInsertingAfter && (
                      <InsertBetweenForm
                        orderNumber={dayOrderIndex + 1}
                        onInsert={(text, dur) => handleInsertAfterTask(task.id, text, dur)}
                        onCancel={() => setInsertAfterId(null)}
                        t={t}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-600">{t.noGoalsPlanned} {selectedDateLabel}.</p>
            </div>
          )}
        </main>

        <footer className="relative z-30 mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-slate-400">
          <span>{t.footerSaved}</span>
          <button type="button" onClick={() => setShowSplash(true)} className="font-medium text-indigo-500 underline">{t.replayIntro}</button>
        </footer>
      </div>

      {!showSplash && !showLanguagePicker && (
        <RobotBuddy
          floating
          position={currentSpot}
          isRunning={robotRunning}
          isHiding={currentSpot.hiding}
          mood={currentRobotMood}
          gaze={robotGaze}
          bubbleText={bubbleText}
          size={86}
          onPoke={() => {
            triggerRobotReaction('poke', 1900, 'chirp');
            runToNextSpot();
          }}
        />
      )}

      {showSplash && <SplashScreen onFinish={handleSplashFinish} t={t} gaze={robotGaze} />}
      {!showSplash && showLanguagePicker && <LanguagePickerModal onSelect={handleSelectLanguage} gaze={robotGaze} />}

      {isCalendarOpen && (
        <CalendarPanel selectedDate={selectedDate} onSelectDate={setSelectedDate} onClose={() => setIsCalendarOpen(false)} tasksByDate={tasksByDate} todayKey={todayKey} t={t} />
      )}
    </div>
  );
}
