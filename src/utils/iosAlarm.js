const ALARM_KEY = "studytime_target_end_ms";
let audioCtx = null;

export function unlockAlarmAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (_) {}
}

export function playAlarmChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    [880, 1174.66, 880].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);
      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.25, now + idx * 0.22 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.21);
    });
  } catch (_) {}
}

export function saveTimerEnd(durationMs) {
  localStorage.setItem(ALARM_KEY, String(Date.now() + durationMs));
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
