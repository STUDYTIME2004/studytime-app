import { useEffect, useRef } from "react";
import {
  unlockAlarmAudio,
  playAlarmChime,
  saveTimerEnd,
  getRemainingSavedMs,
  clearTimerEnd,
  checkMissedTimer,
} from "../utils/iosAlarm";

export function useIosTimerAlarm({ onTimerFinished, onTimerResumed }) {
  const onFinishedRef = useRef(onTimerFinished);
  const onResumedRef = useRef(onTimerResumed);

  onFinishedRef.current = onTimerFinished;
  onResumedRef.current = onTimerResumed;

  useEffect(() => {
    const syncWithClock = () => {
      const missed = checkMissedTimer(() => {
        if (typeof onFinishedRef.current === "function") {
          onFinishedRef.current();
        }
      });
      if (missed) return;

      const remainingMs = getRemainingSavedMs();
      if (remainingMs !== null && remainingMs > 0 && typeof onResumedRef.current === "function") {
        onResumedRef.current(remainingMs);
      }
    };

    syncWithClock();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncWithClock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", syncWithClock);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", syncWithClock);
    };
  }, []);

  const armAlarm = (remainingMs) => {
    unlockAlarmAudio();
    saveTimerEnd(remainingMs);
  };

  const disarmAlarm = () => {
    clearTimerEnd();
  };

  const fireAlarmNow = () => {
    clearTimerEnd();
    playAlarmChime();
  };

  return {
    armAlarm,
    disarmAlarm,
    fireAlarmNow,
    unlockAlarmAudio,
    playAlarmChime,
  };
}
