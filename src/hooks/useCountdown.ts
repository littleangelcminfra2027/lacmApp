import { useCallback, useEffect, useState } from 'react';

/** Counts down once a second from `seconds` to 0. `restart` starts it again. */
export function useCountdown(seconds: number) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) {
      return undefined;
    }
    const timer = setTimeout(() => setRemaining(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const restart = useCallback(() => setRemaining(seconds), [seconds]);

  return { remaining, isRunning: remaining > 0, restart };
}

/** 24 -> "0:24" */
export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const secondsPart = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${secondsPart}`;
}
