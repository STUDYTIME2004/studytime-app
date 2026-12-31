const ALARM_KEY = "studytime_target_end_ms";
let audioCtx = null;

export function unlockAlarmAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  } catch (_) {}
}

export function playAlarmChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const notes = [880, 1174.66, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.24;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.28, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.21);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  } catch (_) {}
}

export function saveTimerEnd(durationMs) {
  const safeMs = Math.max(0, Number(durationMs) || 0);
  localStorage.setItem(ALARM_KEY, String(Date.now() + safeMs));
}

export function getRemainingSavedMs() {
  const raw = localStorage.getItem(ALARM_KEY);
  if (!raw) return null;
  const endMs = Number(raw);
  if (!Number.isFinite(endMs)) return null;
  return endMs - Date.now();
}

export function clearTimerEnd() {
  localStorage.removeItem(ALARM_KEY);
}

export function checkMissedTimer(onFinished) {
  const raw = localStorage.getItem(ALARM_KEY);
  if (!raw) return false;
  const endMs = Number(raw);
  if (Number.isFinite(endMs) && Date.now() >= endMs) {
    localStorage.removeItem(ALARM_KEY);
    playAlarmChime();
    if (typeof onFinished === "function") onFinished();
    return true;
  }
  return false;
}
