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
} from 'lucide-react';

// =============================================================================
// CONSTANTS & HELPERS
// Keeping date math, formatting, and storage logic outside components keeps
// our React components focused purely on UI and behavior.
// =============================================================================

const STORAGE_KEY = 'react-lesson-todos-v2';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];

const TIMER_PRESETS_MINUTES = [
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '1h', minutes: 60 },
  { label: '2h', minutes: 120 },
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Format a Date object as a local YYYY-MM-DD key (avoids UTC timezone shift)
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
  const next = new Date(y, m - 1, d + deltaDays);
  return toDateKey(next);
}

function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatDateHeading(dateKey) {
  const today = getTodayKey();
  if (dateKey === today) return 'Today';
  if (dateKey === shiftDateKey(today, -1)) return 'Yesterday';
  if (dateKey === shiftDateKey(today, 1)) return 'Tomorrow';
  return parseDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatShortDate(dateKey) {
  const today = getTodayKey();
  if (dateKey === today) return 'Today';
  return parseDateKey(dateKey).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

// Convert seconds into HH:MM:SS (or MM:SS when under 1 hour)
function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

// Split total seconds into { hours, minutes } strings for input fields
function splitSecondsToInputs(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return { hours: '', minutes: '' };
  const totalMinutes = Math.round(totalSeconds / 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return {
    hours: h > 0 ? String(h) : '',
    minutes: m > 0 ? String(m) : '',
  };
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
  const cells = [];

  for (let i = 0; i < startingWeekday; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toDateKey(new Date(year, month, day)));
  }
  return cells;
}

const ACTIVE_TIMER_STORAGE_KEY = 'studytime-active-timer-v1';

// Safely read any running timer saved with its real clock end timestamp.
function loadActiveTimerState() {
  try {
    const raw = window.localStorage.getItem(ACTIVE_TIMER_STORAGE_KEY);
    if (!raw) return { taskId: null, endTime: null };
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.taskId === 'string' &&
      typeof parsed.endTime === 'number'
    ) {
      return { taskId: parsed.taskId, endTime: parsed.endTime };
    }
  } catch {
    // ignore
  }
  return { taskId: null, endTime: null };
}

function saveActiveTimerState(taskId, endTime) {
  try {
    if (taskId && endTime) {
      window.localStorage.setItem(
        ACTIVE_TIMER_STORAGE_KEY,
        JSON.stringify({ taskId, endTime })
      );
    } else {
      window.localStorage.removeItem(ACTIVE_TIMER_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

// Play a gentle two-tone chime when a countdown finishes (no audio files needed)
function playFinishChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.5);
    });
  } catch {
    // ignore if browser blocks audio
  }
}

// Show a system notification via Service Worker (preferred on Android) or Notification API
async function showAppNotification(title, body, options = {}) {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const notifOptions = {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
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
  } catch {
    // ignore
  }
}

// Close active timer notifications (when a task is paused, completed, reset, or deleted)
async function clearTimerNotifications(tags = ['studytime-running', 'studytime-finish']) {
  try {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg || typeof reg.getNotifications !== 'function') return;
    const active = await reg.getNotifications();
    active.forEach((notification) => {
      if (!tags.length || tags.includes(notification.tag)) {
        notification.close();
      }
    });
  } catch {
    // ignore
  }
}

// =============================================================================
// NATIVE ANDROID BRIDGE (Capacitor v2.0)
// Automatically activates inside the native Capacitor APK to show:
//   - Your own StudyTime notification icon (ZERO Chrome logo!)
//   - A real live ticking countdown every second (Android Chronometer)
//   - Guaranteed native finish alarm even when the phone is locked
// Falls back smoothly to web notifications in Canvas, Chrome, and iPhone Safari.
// =============================================================================

const FINISH_ALARM_ID = 202602;

function getNativePlugins() {
  if (typeof window === 'undefined' || !window.Capacitor) return null;
  if (typeof window.Capacitor.isNativePlatform === 'function' && !window.Capacitor.isNativePlatform()) {
    return null;
  }
  return window.Capacitor.Plugins || null;
}

async function startLiveTimerAlert(taskText, endTimeMs, secondsRemaining) {
  const native = getNativePlugins();
  if (native) {
    try {
      if (native.LocalNotifications) {
        const perm = await native.LocalNotifications.checkPermissions();
        if (!perm || perm.display !== 'granted') {
          await native.LocalNotifications.requestPermissions();
        }
      }
      if (native.CountdownNotification) {
        await native.CountdownNotification.start({
          title: 'StudyTime',
          body: taskText,
          endTime: endTimeMs,
        });
      }
      if (native.LocalNotifications) {
        await native.LocalNotifications.cancel({
          notifications: [{ id: FINISH_ALARM_ID }],
        });
        await native.LocalNotifications.schedule({
          notifications: [
            {
              id: FINISH_ALARM_ID,
              title: 'StudyTime — Finished!',
              body: `Time is up for: "${taskText}". Great work!`,
              schedule: { at: new Date(endTimeMs), allowWhileIdle: true },
            },
          ],
        });
      }
      return;
    } catch {
      // Fall through to web notifications if native call fails
    }
  }

  showAppNotification(
    'StudyTime — Countdown Running',
    `${taskText} · ${formatDuration(secondsRemaining)} remaining`,
    { tag: 'studytime-running', silent: true }
  );
}

async function stopLiveTimerAlert() {
  const native = getNativePlugins();
  if (native) {
    try {
      if (native.CountdownNotification) {
        await native.CountdownNotification.stop();
      }
      if (native.LocalNotifications) {
        await native.LocalNotifications.cancel({
          notifications: [{ id: FINISH_ALARM_ID }],
        });
      }
    } catch {
      // ignore
    }
  }
    clearTimerNotifications();
}
 

function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Starter tasks so you can immediately test ordered countdowns AND the
// unfinished-task reminder from yesterday.
function createSampleTasks() {
  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  return [
    {
      id: 'starter-1',
      text: 'Deep focus session (try starting the 2hr countdown)',
      completed: false,
      date: today,
      durationSeconds: 7200,
      remainingSeconds: 7200,
    },
    {
      id: 'starter-2',
      text: 'Practice React props and useEffect cleanup',
      completed: false,
      date: today,
      durationSeconds: 1800,
      remainingSeconds: 1800,
    },
    {
      id: 'starter-3',
      text: 'Quick untimed task (timers are optional)',
      completed: false,
      date: today,
      durationSeconds: null,
      remainingSeconds: null,
    },
    {
      id: 'starter-prev-1',
      text: 'Review yesterday’s unfinished study goal',
      completed: false,
      date: yesterday,
      durationSeconds: 1500,
      remainingSeconds: 1500,
    },
  ];
}

// Normalize saved tasks so older records missing new fields still work cleanly.
function normalizeTask(task, fallbackDate) {
  const duration =
    typeof task.durationSeconds === 'number' && task.durationSeconds > 0
      ? task.durationSeconds
      : null;
  const remaining =
    duration === null
      ? null
      : typeof task.remainingSeconds === 'number'
        ? Math.max(0, Math.min(duration, task.remainingSeconds))
        : duration;

  return {
    id: task.id || createTaskId(),
    text: String(task.text || ''),
    completed: Boolean(task.completed),
    date: typeof task.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.date)
      ? task.date
      : fallbackDate,
    durationSeconds: duration,
    remainingSeconds: remaining,
  };
}

function loadSavedTasks() {
  const today = getTodayKey();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Also check v1 key so previous tasks aren't lost on upgrade
      const legacy = window.localStorage.getItem('react-lesson-todos-v1');
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
          return parsedLegacy.map((t) => normalizeTask(t, today));
        }
      }
      return createSampleTasks();
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createSampleTasks();
    return parsed.map((t) => normalizeTask(t, today));
  } catch {
    return createSampleTasks();
  }
}

// =============================================================================
// COMPONENT 0: SplashScreen
// Displays the opening welcome message before revealing today's goals.
// Props:
//   - onFinish: function called when the timer completes or the user taps Skip
// =============================================================================

function SplashScreen({ onFinish }) {
  const [fadingOut, setFadingOut] = useState(false);

  // Automatically start fading out after 6.5 seconds, finishing at 7 seconds
  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFadingOut(true), 6500);
    const doneTimer = window.setTimeout(() => onFinish(), 7000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  function handleSkip() {
    setFadingOut(true);
    window.setTimeout(() => onFinish(), 250);
  }

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-gradient-to-br from-indigo-700 via-indigo-600 to-slate-900 px-6 text-center text-white transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 shadow-2xl ring-1 ring-white/25 backdrop-blur">
        <Timer className="h-10 w-10 text-white" />
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        StudyTime
      </h1>

      <p className="mt-3 max-w-sm rounded-full bg-white/15 px-5 py-2 text-sm font-semibold tracking-wide text-indigo-50 ring-1 ring-white/25 sm:text-base">
        Study Time Gift For UOKCOM
      </p>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSkip();
        }}
        className="mt-8 rounded-full bg-white px-5 py-2 text-xs font-semibold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
      >
        Open App
      </button>

      <p className="mt-3 text-[11px] text-indigo-200/80">
        Tap anywhere to continue
      </p>
    </div>
  );
}

// =============================================================================
// COMPONENT 1: CalendarPanel
// Props:
//   - selectedDate, onSelectDate, onClose
//   - tasksByDate: summary object mapping 'YYYY-MM-DD' -> { total, incomplete }
//   - todayKey: current real date
//
// Shows a monthly calendar so the user can jump to any day and set goals.
// =============================================================================

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function CalendarPanel({ selectedDate, onSelectDate, onClose, tasksByDate, todayKey }) {
  const initialDate = parseDateKey(selectedDate);
  const currentRealYear = new Date().getFullYear();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  // 'days' | 'month' | 'year' — tapping month or year opens a scrollable picker
  const [pickerMode, setPickerMode] = useState('days');
  const activeItemRef = useRef(null);

  const yearOptions = Array.from({ length: 36 }, (_, idx) => currentRealYear - 10 + idx);
  const monthName = MONTH_NAMES[viewMonth];
  const cells = buildCalendarCells(viewYear, viewMonth);

  // Auto-scroll the highlighted month or year into view when opening the picker
  useEffect(() => {
    if (pickerMode !== 'days' && activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [pickerMode]);

  function goToPrevMonth() {
    setPickerMode('days');
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goToNextMonth() {
    setPickerMode('days');
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleSelectDay(dateKey) {
    onSelectDate(dateKey);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/25 p-4 pt-16 backdrop-blur-[2px] sm:pt-20"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Choose a day to plan goals"
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl ring-1 ring-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            {/* Tappable Month & Year buttons */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPickerMode((m) => (m === 'month' ? 'days' : 'month'))}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-base font-semibold transition ${
                  pickerMode === 'month'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-900 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
                aria-label="Choose month"
              >
                <span>{monthName}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
              <button
                type="button"
                onClick={() => setPickerMode((m) => (m === 'year' ? 'days' : 'year'))}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-base font-semibold transition ${
                  pickerMode === 'year'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-900 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
                aria-label="Choose year"
              >
                <span>{viewYear}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
            </div>
            <p className="mt-0.5 px-2 text-xs text-slate-500">
              {pickerMode === 'month'
                ? 'Scroll to pick a month'
                : pickerMode === 'year'
                  ? 'Scroll to pick a year'
                  : 'Tap month or year to jump quickly'}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goToPrevMonth}
              aria-label="Previous month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goToNextMonth}
              aria-label="Next month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close calendar"
              className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {pickerMode === 'month' && (
          <div className="max-h-64 overflow-y-auto rounded-2xl bg-slate-50 p-2">
            <div className="grid grid-cols-1 gap-1">
              {MONTH_NAMES.map((name, idx) => {
                const isCurrent = idx === viewMonth;
                return (
                  <button
                    key={name}
                    ref={isCurrent ? activeItemRef : null}
                    type="button"
                    onClick={() => {
                      setViewMonth(idx);
                      setPickerMode('days');
                    }}
                    className={`rounded-xl px-4 py-2.5 text-center text-sm font-medium transition ${
                      isCurrent
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-white hover:text-indigo-700'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {pickerMode === 'year' && (
          <div className="max-h-64 overflow-y-auto rounded-2xl bg-slate-50 p-2">
            <div className="grid grid-cols-1 gap-1">
              {yearOptions.map((year) => {
                const isCurrent = year === viewYear;
                return (
                  <button
                    key={year}
                    ref={isCurrent ? activeItemRef : null}
                    type="button"
                    onClick={() => {
                      setViewYear(year);
                      setPickerMode('days');
                    }}
                    className={`rounded-xl px-4 py-2.5 text-center text-sm font-medium transition ${
                      isCurrent
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-white hover:text-indigo-700'
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {pickerMode === 'days' && (
          <>
            {/* Weekday labels */}
            <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-medium text-slate-400">
              {WEEKDAYS.map((dayName) => (
                <div key={dayName} className="py-1">
                  {dayName}
                </div>
              ))}
            </div>

            {/* Day grid rendered with .map() */}
            <div className="grid grid-cols-7 gap-1">
              {cells.map((dateKey, idx) => {
                if (!dateKey) {
                  return <div key={`empty-${idx}`} className="h-10" />;
                }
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
                    className={`relative flex h-10 flex-col items-center justify-center rounded-xl text-sm font-medium transition ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : isToday
                          ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100'
                          : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{dayNum}</span>
                    {/* Status dot: amber for unfinished tasks, emerald when all done */}
                    {(hasIncomplete || allDone) && (
                      <span
                        className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : isPastIncomplete
                              ? 'bg-amber-500'
                              : hasIncomplete
                                ? 'bg-indigo-400'
                                : 'bg-emerald-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Legend & Today shortcut */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Overdue
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              Planned
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Done
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleSelectDay(todayKey)}
            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
          >
            Jump to Today
          </button>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// COMPONENT 2: TodoForm
// Controlled input for adding a new task, plus an OPTIONAL countdown picker.
// =============================================================================

function TodoForm({ onAdd, selectedDateLabel }) {
  const [text, setText] = useState('');
  const [showTimerOptions, setShowTimerOptions] = useState(false);
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');

  const configuredSeconds = inputsToSeconds(hours, minutes);

  function applyPreset(presetMinutes) {
    const h = Math.floor(presetMinutes / 60);
    const m = presetMinutes % 60;
    setHours(h > 0 ? String(h) : '');
    setMinutes(m > 0 ? String(m) : '');
  }

  function clearTimer() {
    setHours('');
    setMinutes('');
  }

  function handleSubmit(event) {
    event.preventDefault();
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
          onChange={(event) => setText(event.target.value)}
          placeholder={`Add a goal for ${selectedDateLabel.toLowerCase()}...`}
          aria-label="New task"
          className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="button"
          onClick={() => setShowTimerOptions((prev) => !prev)}
          aria-expanded={showTimerOptions}
          aria-label="Toggle optional countdown timer"
          title="Optional countdown timer"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-medium shadow-sm transition sm:text-sm ${
            configuredSeconds || showTimerOptions
              ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
          }`}
        >
          <Timer className="h-4 w-4" />
          <span className="hidden sm:inline">
            {configuredSeconds ? formatDuration(configuredSeconds) : 'Timer'}
          </span>
        </button>
        <button
          type="submit"
          disabled={!text.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="h-4 w-4" />
          <span>Add</span>
        </button>
      </div>

      {/* Conditional rendering: expandable optional countdown selector */}
      {showTimerOptions && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3">
          <span className="text-xs font-medium text-indigo-800">Optional countdown:</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {TIMER_PRESETS_MINUTES.map((preset) => {
              const isSelected = configuredSeconds === preset.minutes * 60;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.minutes)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-indigo-700'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:ml-auto">
            <input
              type="number"
              min="0"
              max="23"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="0"
              aria-label="Hours"
              className="w-12 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs text-slate-800 outline-none focus:border-indigo-400"
            />
            <span className="text-xs text-slate-500">h</span>
            <input
              type="number"
              min="0"
              max="59"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              placeholder="0"
              aria-label="Minutes"
              className="w-12 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs text-slate-800 outline-none focus:border-indigo-400"
            />
            <span className="text-xs text-slate-500">m</span>
            {configuredSeconds && (
              <button
                type="button"
                onClick={clearTimer}
                className="ml-1 text-xs font-medium text-slate-500 hover:text-rose-600"
              >
                None
              </button>
            )}
          </div>
        </div>
      )}
    </form>
  );
}

// =============================================================================
// COMPONENT 3: FilterBar
// Renders All / Active / Completed tabs with live counts.
// =============================================================================

function FilterBar({ activeFilter, onSelectFilter, counts, onClearCompleted }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
      <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter tasks">
        {FILTERS.map((filterOption) => {
          const isActive = activeFilter === filterOption.id;
          return (
            <button
              key={filterOption.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectFilter(filterOption.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                isActive
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{filterOption.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-200/70 text-slate-600'
                }`}
              >
                {counts[filterOption.id]}
              </span>
            </button>
          );
        })}
      </div>

      {counts.completed > 0 && (
        <button
          type="button"
          onClick={onClearCompleted}
          className="text-xs font-medium text-slate-500 transition hover:text-rose-600 sm:text-sm"
        >
          Clear completed ({counts.completed})
        </button>
      )}
    </div>
  );
}

// =============================================================================
// COMPONENT 4: ActiveFocusBanner
// Shown only while a task countdown is actively running (or paused after start).
// Lets the user see the timer at a glance, Pause/Resume, or Finish & Start Next.
// =============================================================================

function ActiveFocusBanner({ task, isRunning, hasNextTask, onToggleTimer, onFinishAndNext }) {
  const remaining = task.remainingSeconds ?? 0;
  const duration = task.durationSeconds ?? 1;
  const elapsedPct = Math.min(100, Math.max(0, Math.round(((duration - remaining) / duration) * 100)));

  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900 p-4 text-white shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-indigo-300">
            <span className={`h-2 w-2 rounded-full ${isRunning ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`} />
            {isRunning ? 'Focusing now' : 'Paused'}
          </div>
          <p className="mt-0.5 truncate text-sm font-medium text-white">{task.text}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xl font-bold tracking-tight tabular-nums text-white sm:text-2xl">
            {formatDuration(remaining)}
          </span>
          <button
            type="button"
            onClick={onToggleTimer}
            aria-label={isRunning ? 'Pause countdown' : 'Resume countdown'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
          >
            {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onFinishAndNext}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-indigo-400"
          >
            <span>{hasNextTask ? 'Finish & Next' : 'Finish'}</span>
            {hasNextTask && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-indigo-400 transition-all duration-500"
          style={{ width: `${elapsedPct}%` }}
        />
      </div>
    </div>
  );
}

// =============================================================================
// COMPONENT 5: TodoItem
// Displays one task with:
//   - Queue order number + Move Up / Down buttons
//   - Complete toggle
//   - Optional countdown timer (Start / Pause / Resume / Reset, or Add Timer)
//   - Inline edit mode for BOTH text and countdown duration
// =============================================================================

function TodoItem({
  task,
  orderNumber,
  canMoveUp,
  canMoveDown,
  isRunning,
  onToggle,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  onStartPause,
  onResetTimer,
  onSetTimer,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(task.text);
  const [draftHours, setDraftHours] = useState('');
  const [draftMinutes, setDraftMinutes] = useState('');
  const [showQuickTimer, setShowQuickTimer] = useState(false);
  const editInputRef = useRef(null);

  // Auto-focus the input when entering edit mode
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  function startEditing() {
    const split = splitSecondsToInputs(task.durationSeconds);
    setDraftText(task.text);
    setDraftHours(split.hours);
    setDraftMinutes(split.minutes);
    setIsEditing(true);
    setShowQuickTimer(false);
  }

  function cancelEditing() {
    setDraftText(task.text);
    setIsEditing(false);
  }

  function saveEdit(event) {
    event.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) {
      cancelEditing();
      return;
    }
    const newDuration = inputsToSeconds(draftHours, draftMinutes);
    onEdit(task.id, trimmed, newDuration);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      cancelEditing();
    }
  }

  const hasTimer = task.durationSeconds !== null;
  const remaining = task.remainingSeconds ?? 0;
  const isFinishedTimer = hasTimer && remaining === 0 && !task.completed;
  const timerProgress = hasTimer
    ? Math.min(100, Math.max(0, ((task.durationSeconds - remaining) / task.durationSeconds) * 100))
    : 0;
  const isPartiallyUsed = hasTimer && remaining < task.durationSeconds;

  return (
    <li
      className={`group rounded-2xl border bg-white p-3 shadow-sm transition sm:px-4 ${
        isRunning
          ? 'border-indigo-300 ring-2 ring-indigo-100'
          : isFinishedTimer
            ? 'border-amber-300 bg-amber-50/30'
            : 'border-slate-100 hover:border-slate-200'
      }`}
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        {/* Order badge + reorder controls */}
        <div className="flex shrink-0 flex-col items-center pt-0.5">
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-semibold ${
              isRunning
                ? 'bg-indigo-600 text-white'
                : task.completed
                  ? 'bg-slate-100 text-slate-400'
                  : 'bg-slate-100 text-slate-600'
            }`}
            title={`Order #${orderNumber}`}
          >
            {orderNumber}
          </span>
          {(canMoveUp || canMoveDown) && (
            <div className="mt-1 flex flex-col">
              <button
                type="button"
                onClick={() => onMoveUp(task.id)}
                disabled={!canMoveUp}
                aria-label="Move task up"
                className="text-slate-300 transition hover:text-indigo-600 disabled:opacity-25"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onMoveDown(task.id)}
                disabled={!canMoveDown}
                aria-label="Move task down"
                className="-mt-1 text-slate-300 transition hover:text-indigo-600 disabled:opacity-25"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Toggle Complete button */}
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={task.completed ? `Mark "${task.text}" as incomplete` : `Mark "${task.text}" as complete`}
          aria-pressed={task.completed}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
            task.completed
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-300 bg-white text-transparent hover:border-indigo-400'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </button>

        {/* Task content (Edit mode vs View mode) */}
        <div className="min-w-0 flex-1">
          {isEditing ? (
            <form onSubmit={saveEdit} className="space-y-2.5">
              <input
                ref={editInputRef}
                type="text"
                value={draftText}
                onChange={(event) => setDraftText(event.target.value)}
                onKeyDown={handleKeyDown}
                aria-label="Edit task text"
                className="w-full rounded-lg border border-indigo-300 bg-indigo-50/40 px-2.5 py-1.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Timer className="h-3.5 w-3.5 text-indigo-500" />
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={draftHours}
                    onChange={(e) => setDraftHours(e.target.value)}
                    placeholder="0"
                    aria-label="Edit hours"
                    className="w-11 rounded-md border border-slate-200 px-1.5 py-1 text-center text-xs outline-none focus:border-indigo-400"
                  />
                  <span>h</span>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={draftMinutes}
                    onChange={(e) => setDraftMinutes(e.target.value)}
                    placeholder="0"
                    aria-label="Edit minutes"
                    className="w-11 rounded-md border border-slate-200 px-1.5 py-1 text-center text-xs outline-none focus:border-indigo-400"
                  />
                  <span>m</span>
                  <span className="text-[11px] text-slate-400">(blank = no timer)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-indigo-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <span
                  onDoubleClick={startEditing}
                  title="Double-click to edit"
                  className={`flex-1 min-w-0 break-words text-sm transition select-none sm:text-base ${
                    task.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                  }`}
                >
                  {task.text}
                </span>

                {/* Row actions */}
                <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition sm:opacity-75 sm:group-hover:opacity-100">
                  {!hasTimer && !task.completed && (
                    <button
                      type="button"
                      onClick={() => setShowQuickTimer((prev) => !prev)}
                      aria-label={`Set countdown for "${task.text}"`}
                      title="Set countdown"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Timer className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={startEditing}
                    aria-label={`Edit "${task.text}"`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(task.id)}
                    aria-label={`Delete "${task.text}"`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Optional Countdown Controls */}
              {hasTimer && !task.completed && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-xs font-semibold tabular-nums ${
                      isRunning
                        ? 'bg-indigo-600 text-white'
                        : isFinishedTimer
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <Timer className="h-3.5 w-3.5" />
                    {isFinishedTimer ? "Time's up!" : formatDuration(remaining)}
                  </span>

                  {!isFinishedTimer && (
                    <button
                      type="button"
                      onClick={() => onStartPause(task.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        isRunning
                          ? 'bg-slate-800 text-white hover:bg-slate-700'
                          : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                      }`}
                    >
                      {isRunning ? (
                        <>
                          <Pause className="h-3 w-3" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" />
                          <span>{isPartiallyUsed ? 'Resume' : 'Start'}</span>
                        </>
                      )}
                    </button>
                  )}

                  {isPartiallyUsed && (
                    <button
                      type="button"
                      onClick={() => onResetTimer(task.id)}
                      aria-label="Reset countdown"
                      title="Reset countdown"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  )}

                  {/* Subtle progress bar */}
                  <div className="h-1 min-w-[60px] flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFinishedTimer ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${timerProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Quick timer setter for untimed tasks */}
              {showQuickTimer && !hasTimer && !task.completed && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 p-2">
                  <span className="mr-1 text-[11px] font-medium text-slate-500">Quick timer:</span>
                  {TIMER_PRESETS_MINUTES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        onSetTimer(task.id, preset.minutes * 60);
                        setShowQuickTimer(false);
                      }}
                      className="rounded-lg bg-white px-2 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-indigo-50 hover:text-indigo-700 hover:ring-indigo-200"
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowQuickTimer(false)}
                    className="ml-auto text-[11px] text-slate-400 hover:text-slate-700"
                  >
                    Close
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </li>
  );
}

// =============================================================================
// MAIN COMPONENT: App
// Owns shared state (`tasks`, `selectedDate`, `filter`, `activeTaskId`) so the
// calendar, reminder banner, countdown timer, and ordered list stay in sync.
// =============================================================================

export default function App() {
  const todayKey = getTodayKey();

  // 1. STATE (useState)
  // Always lands on today's date when opening the app.
  const [tasks, setTasks] = useState(() => loadSavedTasks());
  const [selectedDate, setSelectedDate] = useState(() => getTodayKey());
  const [filter, setFilter] = useState('all');
  const [initialTimer] = useState(() => loadActiveTimerState());
  const [activeTaskId, setActiveTaskId] = useState(initialTimer.taskId);
  const [activeEndTime, setActiveEndTime] = useState(initialTimer.endTime);
  const [lastFocusedTaskId, setLastFocusedTaskId] = useState(initialTimer.taskId);
  const [notifPermission, setNotifPermission] = useState(() => {
    // Inside native Capacitor Android WebView, `window.Notification` may not exist —
    // default to 'default' so our welcome prompt ALWAYS asks via LocalNotifications!
    if (getNativePlugins()) return 'default';
    try {
      return typeof window !== 'undefined' && 'Notification' in window
        ? Notification.permission
        : 'unsupported';
    } catch {
      return 'unsupported';
    }
  });

  // On native Android, check the REAL system notification permission on startup
  useEffect(() => {
    const native = getNativePlugins();
    if (!native || !native.LocalNotifications) return;
    native.LocalNotifications.checkPermissions()
      .then((status) => {
        if (status && status.display === 'granted') {
          setNotifPermission('granted');
        } else if (status && status.display === 'denied') {
          setNotifPermission('denied');
        } else {
          setNotifPermission('default');
        }
      })
      .catch(() => {});
  }, []);
  const [notifPromptDismissed, setNotifPromptDismissed] = useState(() => {
    try {
      return window.localStorage.getItem('studytime-notif-prompt-dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [nextPromptTaskId, setNextPromptTaskId] = useState(null);
  const [finishedBannerText, setFinishedBannerText] = useState(null);

  // 2. SIDE EFFECT #1: Save tasks to localStorage whenever `tasks` changes.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors gracefully
    }
  }, [tasks]);

  // Persist the running timer's real-clock end timestamp
  useEffect(() => {
    saveActiveTimerState(activeTaskId, activeEndTime);
  }, [activeTaskId, activeEndTime]);

  // 3. SIDE EFFECT #2: Real-clock countdown (works even after leaving the app!)
  // Instead of subtracting 1 blindly every second (which freezes in the background),
  // we calculate remaining time directly from `activeEndTime - Date.now()`.
  useEffect(() => {
    if (!activeTaskId || !activeEndTime) return undefined;

    function syncRemainingTime() {
      const nextRemaining = Math.max(0, Math.ceil((activeEndTime - Date.now()) / 1000));

      setTasks((prevTasks) => {
        const target = prevTasks.find((t) => t.id === activeTaskId);
        if (!target || target.remainingSeconds === null) return prevTasks;
        if (target.remainingSeconds === nextRemaining) return prevTasks;

        const updated = prevTasks.map((task) =>
          task.id === activeTaskId
            ? { ...task, remainingSeconds: nextRemaining }
            : task
        );

        if (nextRemaining === 0) {
          setActiveTaskId(null);
          setActiveEndTime(null);
          setFinishedBannerText(target.text);
          playFinishChime();
          showAppNotification(
            'StudyTime — Finished!',
            `Time is up for: "${target.text}". Great work!`,
            { tag: 'studytime-finish', renotify: true, requireInteraction: true }
          );
        }

        return updated;
      });
    }

    syncRemainingTime();
    const intervalId = window.setInterval(syncRemainingTime, 1000);

    // Immediately resync whenever the user returns to StudyTime from another app
    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        syncRemainingTime();
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', syncRemainingTime);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', syncRemainingTime);
    };
  }, [activeTaskId, activeEndTime]);

  async function handleEnableNotifications() {
    const native = getNativePlugins();
    if (native && native.LocalNotifications) {
      try {
        const status = await native.LocalNotifications.requestPermissions();
        const granted = status && status.display === 'granted';
        setNotifPermission(granted ? 'granted' : 'denied');
        return;
      } catch {
        // fallback to web permission request below
      }
    }
    try {
      if (!('Notification' in window)) return;
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        showAppNotification(
          'StudyTime Alerts Ready',
          'You will be notified when your focus countdown starts and finishes.',
          { tag: 'studytime-ready' }
        );
      }
    } catch {
      // ignore
    }
  }

  function handleDismissNotifPrompt() {
    setNotifPromptDismissed(true);
    try {
      window.localStorage.setItem('studytime-notif-prompt-dismissed', '1');
    } catch {
      // ignore
    }
  }

  // 4. EVENT HANDLERS (immutable state updates)

  function handleAddTask(text, durationSeconds) {
    const newTask = {
      id: createTaskId(),
      text,
      completed: false,
      date: selectedDate,
      durationSeconds: durationSeconds ?? null,
      remainingSeconds: durationSeconds ?? null,
    };
    // Append to the end so tasks stay in the order you plan to finish them
    setTasks((prevTasks) => [...prevTasks, newTask]);
  }

  function findNextIncompleteTask(currentTasks, dateKey, afterTaskId) {
    const dayTasks = currentTasks.filter((t) => t.date === dateKey && !t.completed && t.id !== afterTaskId);
    return dayTasks[0] || null;
  }

  function handleToggleTask(id) {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const willComplete = !target.completed;
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, completed: willComplete } : task
      )
    );

    if (willComplete) {
      if (activeTaskId === id) {
        setActiveTaskId(null);
        setActiveEndTime(null);
        stopLiveTimerAlert();
      }
      if (lastFocusedTaskId === id) {
        setLastFocusedTaskId(null);
      }
      if (finishedBannerText === target.text) {
        setFinishedBannerText(null);
      }
      const nextTask = findNextIncompleteTask(tasks, target.date, id);
      setNextPromptTaskId(nextTask ? nextTask.id : null);
    } else if (nextPromptTaskId === id) {
      setNextPromptTaskId(null);
    }
  }

  function handleEditTask(id, newText, newDurationSeconds) {
    const existingTask = tasks.find((t) => t.id === id);
    const durationChanged = existingTask
      ? existingTask.durationSeconds !== newDurationSeconds
      : true;

    // If this task's countdown is actively running, keep it running smoothly:
    // - If timer was removed, stop it.
    // - If duration was changed (even WITHOUT pausing!), immediately reset
    //   `activeEndTime` so the next tick uses the new edited time instead of
    //   snapping back to the old countdown.
    if (activeTaskId === id) {
      if (newDurationSeconds === null) {
        setActiveTaskId(null);
        setActiveEndTime(null);
        stopLiveTimerAlert();
      } else if (durationChanged) {
        setActiveEndTime(Date.now() + newDurationSeconds * 1000);
        setFinishedBannerText(null);
        startLiveTimerAlert(newText, Date.now() + newDurationSeconds * 1000, newDurationSeconds);
      }
    }

    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id !== id) return task;
        const changed = task.durationSeconds !== newDurationSeconds;
        return {
          ...task,
          text: newText,
          durationSeconds: newDurationSeconds,
          remainingSeconds:
            newDurationSeconds === null
              ? null
              : changed
                ? newDurationSeconds
                : task.remainingSeconds,
        };
      })
    );
  }

  function handleDeleteTask(id) {
    if (activeTaskId === id) {
      setActiveTaskId(null);
      setActiveEndTime(null);
      stopLiveTimerAlert();
    } else if (lastFocusedTaskId === id) {
      stopLiveTimerAlert();
    }
    if (lastFocusedTaskId === id) setLastFocusedTaskId(null);
    if (nextPromptTaskId === id) setNextPromptTaskId(null);
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }

  function handleClearCompleted() {
    setTasks((prevTasks) =>
      prevTasks.filter((task) => !(task.date === selectedDate && task.completed))
    );
  }

  function handleMoveTask(id, direction) {
    setTasks((prevTasks) => {
      // Find all indices belonging to the currently viewed day
      const dayIndices = [];
      prevTasks.forEach((task, idx) => {
        if (task.date === selectedDate) dayIndices.push(idx);
      });

      const posInDay = dayIndices.findIndex((globalIdx) => prevTasks[globalIdx].id === id);
      const swapPos = posInDay + direction;
      if (posInDay === -1 || swapPos < 0 || swapPos >= dayIndices.length) {
        return prevTasks;
      }

      const nextTasks = [...prevTasks];
      const idxA = dayIndices[posInDay];
      const idxB = dayIndices[swapPos];
      [nextTasks[idxA], nextTasks[idxB]] = [nextTasks[idxB], nextTasks[idxA]];
      return nextTasks;
    });
  }

  function handleStartPause(id) {
    setFinishedBannerText(null);
    setNextPromptTaskId(null);
    const target = tasks.find((t) => t.id === id);
    if (!target || target.durationSeconds === null) return;

    if (activeTaskId === id) {
      // Save exact remaining time at pause moment
      const pausedRemaining = activeEndTime
        ? Math.max(0, Math.ceil((activeEndTime - Date.now()) / 1000))
        : target.remainingSeconds;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, remainingSeconds: pausedRemaining } : t
        )
      );
      setActiveTaskId(null);
      setActiveEndTime(null);
      stopLiveTimerAlert();
    } else {
      // If a finished timer is restarted, reset it first
      const secondsToRun =
        target.remainingSeconds === 0 ? target.durationSeconds : target.remainingSeconds;
      if (target.remainingSeconds === 0) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === id ? { ...t, remainingSeconds: t.durationSeconds } : t
          )
        );
      }
      const nextEndTime = Date.now() + secondsToRun * 1000;
      setActiveTaskId(id);
      setActiveEndTime(nextEndTime);
      setLastFocusedTaskId(id);
      startLiveTimerAlert(target.text, nextEndTime, secondsToRun);
    }
  }

  function handleResetTimer(id) {
    if (activeTaskId === id) {
      setActiveTaskId(null);
      setActiveEndTime(null);
      stopLiveTimerAlert();
    }
    setFinishedBannerText(null);
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id && task.durationSeconds !== null
          ? { ...task, remainingSeconds: task.durationSeconds }
          : task
      )
    );
  }

  function handleSetTimer(id, durationSeconds) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? { ...task, durationSeconds, remainingSeconds: durationSeconds }
          : task
      )
    );
  }

  function handleFinishAndNext(taskId) {
    const current = tasks.find((t) => t.id === taskId);
    if (!current) return;

    const nextTask = findNextIncompleteTask(tasks, current.date, taskId);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t))
    );
    setActiveTaskId(null);
    setActiveEndTime(null);
    setLastFocusedTaskId(null);
    setFinishedBannerText(null);

    if (nextTask) {
      if (nextTask.durationSeconds !== null) {
        // Automatically start the next task's countdown using real clock time!
        const nextSeconds =
          nextTask.remainingSeconds === 0
            ? nextTask.durationSeconds
            : nextTask.remainingSeconds;
        if (nextTask.remainingSeconds === 0) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === nextTask.id
                ? { ...t, remainingSeconds: t.durationSeconds }
                : t
            )
          );
        }
        setActiveTaskId(nextTask.id);
        setActiveEndTime(Date.now() + nextSeconds * 1000);
        setLastFocusedTaskId(nextTask.id);
        setNextPromptTaskId(null);
        startLiveTimerAlert(nextTask.text, Date.now() + nextSeconds * 1000, nextSeconds);
      } else {
        // Next task has no timer yet — invite the user to set one or just start it
        setNextPromptTaskId(nextTask.id);
      }
    }
  }

  function handleMoveOverdueToToday() {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        !task.completed && task.date < todayKey ? { ...task, date: todayKey } : task
      )
    );
    setSelectedDate(todayKey);
    setReminderDismissed(true);
  }

  // 5. DERIVED DATA (computed directly from state, no duplicate useState needed)

  const tasksByDate = tasks.reduce((acc, task) => {
    if (!acc[task.date]) acc[task.date] = { total: 0, incomplete: 0 };
    acc[task.date].total += 1;
    if (!task.completed) acc[task.date].incomplete += 1;
    return acc;
  }, {});

  // Unfinished tasks from previous days (triggers reminder banner)
  const overdueTasks = tasks.filter((task) => !task.completed && task.date < todayKey);
  const earliestOverdueDate = overdueTasks.length > 0
    ? overdueTasks.map((t) => t.date).sort()[0]
    : null;

  const dayTasks = tasks.filter((task) => task.date === selectedDate);

  const counts = {
    all: dayTasks.length,
    active: dayTasks.filter((task) => !task.completed).length,
    completed: dayTasks.filter((task) => task.completed).length,
  };

  const filteredTasks = dayTasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completionPercent =
    counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);

  const focusTask = tasks.find((t) => t.id === (activeTaskId || lastFocusedTaskId));
  const showFocusBanner = Boolean(
    focusTask && !focusTask.completed && focusTask.durationSeconds !== null
  );
  const hasNextForFocus = showFocusBanner
    ? Boolean(findNextIncompleteTask(tasks, focusTask.date, focusTask.id))
    : false;

  const nextPromptTask = nextPromptTaskId
    ? tasks.find((t) => t.id === nextPromptTaskId && !t.completed)
    : null;

  const selectedDateLabel = formatDateHeading(selectedDate);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 px-4 py-6 font-sans text-slate-900 sm:py-10">
      <div className="mx-auto max-w-2xl">
        {/* Header with Calendar button on the upper-left corner */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsCalendarOpen(true)}
              aria-label="Open calendar to choose a day"
              className="relative inline-flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-200/80 transition hover:bg-indigo-50 hover:text-indigo-700 hover:ring-indigo-200"
            >
              <Calendar className="h-4 w-4 text-indigo-600" />
              <span>{formatShortDate(selectedDate)}</span>
              {overdueTasks.length > 0 && (
                <span
                  className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white"
                  title={`${overdueTasks.length} unfinished from earlier day(s)`}
                >
                  {overdueTasks.length}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5">
              <div className="hidden h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm sm:flex">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {selectedDateLabel}&apos;s Goals
                </h1>
                <p className="text-xs text-slate-500">
                  {counts.all === 0
                    ? 'No goals yet'
                    : `${counts.active} left · ${completionPercent}% done`}
                </p>
              </div>
            </div>
          </div>

          {/* Quick alerts toggle + prev / today / next day buttons */}
          <div className="flex items-center gap-2">
            {notifPermission === 'default' && (
              <button
                type="button"
                onClick={handleEnableNotifications}
                title="Enable countdown notifications"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 py-2 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200/80 transition hover:bg-indigo-100"
              >
                <BellRing className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Alerts</span>
              </button>
            )}
            <div className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200/70">
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))}
              aria-label="Previous day"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(todayKey)}
              className={`rounded-lg px-2 py-1 text-xs font-medium transition ${
                selectedDate === todayKey
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDateKey(d, 1))}
              aria-label="Next day"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            </div>
          </div>
        </header>

        {/* Reminder banner for unfinished tasks from previous days */}
        {overdueTasks.length > 0 && !reminderDismissed && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 shadow-sm">
            <div className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-xs font-medium sm:text-sm">
                You have{' '}
                <strong>
                  {overdueTasks.length} unfinished{' '}
                  {overdueTasks.length === 1 ? 'task' : 'tasks'}
                </strong>{' '}
                from previous {overdueTasks.length === 1 ? 'day' : 'days'}.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {earliestOverdueDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(earliestOverdueDate)}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
                >
                  Review
                </button>
              )}
              <button
                type="button"
                onClick={handleMoveOverdueToToday}
                className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-amber-700"
              >
                Move to Today
              </button>
              <button
                type="button"
                onClick={() => setReminderDismissed(true)}
                aria-label="Dismiss reminder"
                className="rounded-lg p-1 text-amber-600 transition hover:bg-amber-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Timer finished alert banner */}
        {finishedBannerText && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900 shadow-sm">
            <p className="text-xs font-medium sm:text-sm">
              Countdown finished for <strong>&ldquo;{finishedBannerText}&rdquo;</strong> — ready to mark it done and move to the next task?
            </p>
            <button
              type="button"
              onClick={() => setFinishedBannerText(null)}
              aria-label="Dismiss alert"
              className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main Card */}
        <main className="space-y-5 rounded-3xl bg-white/85 p-4 shadow-lg shadow-slate-200/50 ring-1 ring-slate-200/60 backdrop-blur sm:p-6">
          {/* Active Focus Strip when a task timer is running or paused */}
          {showFocusBanner && (
            <ActiveFocusBanner
              task={focusTask}
              isRunning={activeTaskId === focusTask.id}
              hasNextTask={hasNextForFocus}
              onToggleTimer={() => handleStartPause(focusTask.id)}
              onFinishAndNext={() => handleFinishAndNext(focusTask.id)}
            />
          )}

          {/* Prompt to start next task after completing one */}
          {nextPromptTask && !activeTaskId && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3">
              <p className="text-xs text-indigo-900 sm:text-sm">
                Next up: <strong>{nextPromptTask.text}</strong>
              </p>
              <div className="flex items-center gap-1.5">
                {nextPromptTask.durationSeconds !== null ? (
                  <button
                    type="button"
                    onClick={() => handleStartPause(nextPromptTask.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start ({formatDuration(nextPromptTask.remainingSeconds)})
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleSetTimer(nextPromptTask.id, 1800);
                        setActiveTaskId(nextPromptTask.id);
                        setActiveEndTime(Date.now() + 1800 * 1000);
                        setLastFocusedTaskId(nextPromptTask.id);
                        setNextPromptTaskId(null);
                      }}
                      className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
                    >
                      Start 30m
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSetTimer(nextPromptTask.id, 7200);
                        setActiveTaskId(nextPromptTask.id);
                        setActiveEndTime(Date.now() + 7200 * 1000);
                        setLastFocusedTaskId(nextPromptTask.id);
                        setNextPromptTaskId(null);
                      }}
                      className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-50"
                    >
                      Start 2h
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setNextPromptTaskId(null)}
                  aria-label="Dismiss next task prompt"
                  className="rounded-lg p-1 text-indigo-400 hover:text-indigo-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Overall progress bar for the selected day */}
          {counts.all > 0 && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          )}

          {/* Add Goal Form (with optional timer) */}
          <TodoForm onAdd={handleAddTask} selectedDateLabel={selectedDateLabel} />

          {/* Filter Bar */}
          <FilterBar
            activeFilter={filter}
            onSelectFilter={setFilter}
            counts={counts}
            onClearCompleted={handleClearCompleted}
          />

          {/* Ordered Task List */}
          {filteredTasks.length > 0 ? (
            <ul className="space-y-2.5">
              {filteredTasks.map((task) => {
                const dayOrderIndex = dayTasks.findIndex((t) => t.id === task.id);
                return (
                  <TodoItem
                    key={task.id}
                    task={task}
                    orderNumber={dayOrderIndex + 1}
                    canMoveUp={dayOrderIndex > 0}
                    canMoveDown={dayOrderIndex < dayTasks.length - 1}
                    isRunning={activeTaskId === task.id}
                    onToggle={handleToggleTask}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                    onMoveUp={(id) => handleMoveTask(id, -1)}
                    onMoveDown={(id) => handleMoveTask(id, 1)}
                    onStartPause={handleStartPause}
                    onResetTimer={handleResetTimer}
                    onSetTimer={handleSetTimer}
                  />
                );
              })}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                {counts.all === 0
                  ? `No goals planned for ${selectedDateLabel.toLowerCase()}.`
                  : filter === 'active'
                    ? 'All caught up — no active goals left.'
                    : 'No completed goals yet.'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {counts.all === 0
                  ? 'Add a task above, with or without a countdown timer.'
                  : 'Try switching filters or picking another day in the calendar.'}
              </p>
            </div>
          )}
        </main>

        <footer className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-slate-400">
          <span>StudyTime · Saved locally in your browser.</span>
          <button
            type="button"
            onClick={() => setShowSplash(true)}
            className="font-medium text-indigo-500 underline-offset-2 hover:underline"
          >
            Replay intro
          </button>
        </footer>
      </div>

      {/* Opening splash screen shown when the app starts */}
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* One-time notification permission prompt right after the splash screen */}
      {!showSplash && notifPermission === 'default' && !notifPromptDismissed && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Enable StudyTime notifications"
        >
          <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl ring-1 ring-slate-200/80">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <BellRing className="h-6 w-6" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Enable StudyTime Alerts?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Get notified when your focus countdown starts, moves to the next task, or finishes.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={async () => {
                  await handleEnableNotifications();
                  handleDismissNotifPrompt();
                }}
                className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Allow Notifications
              </button>
              <button
                type="button"
                onClick={handleDismissNotifPrompt}
                className="w-full rounded-xl px-4 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calendar modal toggled from the upper-left button */}
      {isCalendarOpen && (
        <CalendarPanel
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onClose={() => setIsCalendarOpen(false)}
          tasksByDate={tasksByDate}
          todayKey={todayKey}
        />
      )}
    </div>
  );
}
