import { useTimer } from 'react-timer-hook';
import { useState, useEffect } from 'react';

export const useFocusTimer = (
  duration: number, // minutes, 0 means stopwatch
  onExpire: () => void
) => {
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const isStopwatch = duration === 0;

  // For countdown timer
  const expiryTimestamp = new Date();
  if (!isStopwatch) {
    expiryTimestamp.setMinutes(expiryTimestamp.getMinutes() + duration);
  }

  const timer = useTimer({
    expiryTimestamp,
    onExpire: isStopwatch ? () => {} : onExpire,
    autoStart: !isStopwatch,
  });

  // For stopwatch timer
  useEffect(() => {
    let interval: any;
    if (isStopwatch) {
      interval = setInterval(() => {
        setStopwatchSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isStopwatch]);

  if (isStopwatch) {
    return {
      minutes: Math.floor(stopwatchSeconds / 60),
      seconds: stopwatchSeconds % 60,
      isRunning: true,
      pause: () => {},
      resume: () => {},
    };
  }

  return {
    minutes: timer.minutes,
    seconds: timer.seconds,
    isRunning: timer.isRunning,
    pause: timer.pause,
    resume: timer.resume,
  };
};
