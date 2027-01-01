import { useEffect, useState } from 'react';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

export function useCountdown(expiresAt) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return undefined;

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const targetMs = expiresAt ? Date.parse(expiresAt) : NaN;
  const remainingMs = Number.isNaN(targetMs) ? 0 : Math.max(0, targetMs - nowMs);
  const percentRemaining = Math.min(
    100,
    Math.max(0, (remainingMs / TWENTY_FOUR_HOURS_MS) * 100)
  );

  return {
    remainingMs,
    formatted: formatDuration(remainingMs),
    percentRemaining,
    isExpired: remainingMs <= 0,
  };
}
