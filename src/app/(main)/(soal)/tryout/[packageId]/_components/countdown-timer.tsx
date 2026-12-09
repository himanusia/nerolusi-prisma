"use client";

import { useEffect, useState, useCallback } from "react";

interface CountdownTimerProps {
  endDate: Date | string;
  onExpire: () => void;
}

export function CountdownTimer({ endDate, onExpire }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const calculateTimeLeft = useCallback(() => {
    const difference = new Date(endDate).getTime() - new Date().getTime();

    if (difference <= 0) {
      return null;
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }, [endDate]);

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();

      if (!newTimeLeft) {
        clearInterval(timer);
        onExpire();
      } else {
        setTimeLeft(newTimeLeft);
      }
    }, 1000);

    // Set initial value
    setTimeLeft(calculateTimeLeft());

    return () => clearInterval(timer);
  }, [calculateTimeLeft, onExpire]);

  if (!timeLeft) {
    return null;
  }

  const cells: [string, string][] = [
    [String(timeLeft.days).padStart(2, "0"), "hari"],
    [timeLeft.hours.toString().padStart(2, "0"), "jam"],
    [timeLeft.minutes.toString().padStart(2, "0"), "menit"],
    [timeLeft.seconds.toString().padStart(2, "0"), "detik"],
  ];

  return (
    <div>
      <small className="mb-1.5 block text-[13px] font-semibold text-nero-soft">
        Waktu tersisa
      </small>
      <div className="flex gap-1.5" role="timer">
        {cells.map(([v, l]) => (
          <span
            key={l}
            className="w-[54px] rounded-[10px] bg-nero-deep py-2 text-center text-white sm:w-[58px]"
          >
            <b className="tabular block text-xl leading-[1.1]">{v}</b>
            <small className="mt-0.5 block text-[11px] font-medium text-[#c4e2d3]">
              {l}
            </small>
          </span>
        ))}
      </div>
    </div>
  );
}
