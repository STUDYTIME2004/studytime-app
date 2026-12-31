import React, { useEffect, useRef, useState } from "react";
import {
  unlockAlarmAudio,
  playAlarmChime,
  saveTimerEnd,
  clearTimerEnd,
  checkMissedTimer,
} from "./utils/iosAlarm";

const ALARM_KEY = "studytime_target_end_ms";
const DEFAULT_SECONDS = 25 * 60;

function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function App() {
  const [durationSeconds, setDurationSeconds] = useState(DEFAULT_SECONDS);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );

  const endMsRef = useRef(null);

  const triggerFinishedAlert = (bodyText = "Your StudyTime session is complete.") => {
    setIsRunning(false);
    setSecondsLeft(0);
    setIsFinished(true);
    endMsRef.current = null;
    clearTimerEnd();
    playAlarmChime();

    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification("StudyTime — Time's up", { body: bodyText });
      } catch (_) {}
    }
  };

  useEffect(() => {
    const savedRaw = localStorage.getItem(ALARM_KEY);
    if (savedRaw) {
      const savedEnd = Number(savedRaw);
      if (Number.isFinite(savedEnd)) {
        if (Date.now() >= savedEnd) {
          triggerFinishedAlert("Your StudyTime session finished while your device was away.");
        } else {
          endMsRef.current = savedEnd;
          setSecondsLeft(Math.ceil((savedEnd - Date.now()) / 1000));
          setIsRunning(true);
        }
      }
    }

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      checkMissedTimer(() => {
        triggerFinishedAlert("Your StudyTime session finished while your device was locked.");
      });

      if (endMsRef.current) {
        const remainingMs = endMsRef.current - Date.now();
        if (remainingMs <= 0) {
          triggerFinishedAlert("Your StudyTime session finished while your device was locked.");
        } else {
          setSecondsLeft(Math.ceil(remainingMs / 1000));
        }
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = window.setInterval(() => {
      const target = endMsRef.current;
      if (!target) return;

      const remainingMs = target - Date.now();
      if (remainingMs <= 0) {
        window.clearInterval(intervalId);
        triggerFinishedAlert();
      } else {
        setSecondsLeft(Math.ceil(remainingMs / 1000));
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const handleStartOrPause = () => {
    unlockAlarmAudio();

    if (isRunning) {
      const remainingMs = Math.max(0, (endMsRef.current || Date.now()) - Date.now());
      endMsRef.current = null;
      clearTimerEnd();
      setIsRunning(false);
      setSecondsLeft(Math.ceil(remainingMs / 1000));
      return;
    }

    const remainingSeconds = secondsLeft > 0 ? secondsLeft : durationSeconds;
    const durationMs = remainingSeconds * 1000;
    const targetEnd = Date.now() + durationMs;

    endMsRef.current = targetEnd;
    saveTimerEnd(durationMs);
    setIsFinished(false);
    setSecondsLeft(remainingSeconds);
    setIsRunning(true);
  };

  const handleReset = () => {
    unlockAlarmAudio();
    endMsRef.current = null;
    clearTimerEnd();
    setIsRunning(false);
    setIsFinished(false);
    setSecondsLeft(durationSeconds);
  };

  const handlePreset = (mins) => {
    unlockAlarmAudio();
    const secs = mins * 60;
    endMsRef.current = null;
    clearTimerEnd();
    setIsRunning(false);
    setIsFinished(false);
    setDurationSeconds(secs);
    setSecondsLeft(secs);
  };

  const handleRequestNotifications = async () => {
    unlockAlarmAudio();
    if (typeof Notification === "undefined") return;
    const result = await Notification.requestPermission();
    setNotifPermission(result);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#1e293b",
          border: "1px solid #334155",
          borderRadius: 22,
          padding: 24,
          textAlign: "center",
        }}
      >
        <h1 style={{ margin: 0, fontSize: 24 }}>StudyTime</h1>
        <p style={{ margin: "6px 0 18px", color: "#94a3b8", fontSize: 14 }}>
          UOKCOM Study Timer &amp; Goals
        </p>

        {isFinished && (
          <div
            style={{
              background: "#4f46e5",
              color: "#ffffff",
              padding: 14,
              borderRadius: 14,
              marginBottom: 16,
              fontWeight: 700,
            }}
          >
            Time&apos;s up! Session finished.
            <button
              type="button"
              onClick={handleReset}
              style={{
                display: "block",
                width: "100%",
                marginTop: 10,
                padding: "8px 12px",
                borderRadius: 10,
                border: 0,
                background: "#0f172a",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Dismiss &amp; Reset
            </button>
          </div>
        )}

        <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: 2, margin: "8px 0 20px" }}>
          {formatTime(secondsLeft)}
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16 }}>
          {[1, 15, 25, 50].map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => handlePreset(mins)}
              style={{
                padding: "8px 12px",
                borderRadius: 10,
                border: "1px solid #475569",
                background: "#0f172a",
                color: "#e2e8f0",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {mins}m
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="button"
            onClick={handleStartOrPause}
            style={{
              flex: 1,
              padding: 14,
              borderRadius: 12,
              border: 0,
              background: "#4f46e5",
              color: "#fff",
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {isRunning ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: "14px 18px",
              borderRadius: 12,
              border: "1px solid #475569",
              background: "#0f172a",
              color: "#f8fafc",
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Reset
          </button>
        </div>

        {notifPermission !== "granted" && (
          <button
            type="button"
            onClick={handleRequestNotifications}
            style={{
              width: "100%",
              marginTop: 12,
              padding: 12,
              borderRadius: 12,
              border: "1px solid #475569",
              background: "transparent",
              color: "#a5b4fc",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Enable Notifications
          </button>
        )}
      </div>
    </div>
  );
}
