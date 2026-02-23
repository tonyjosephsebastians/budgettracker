"use client";

import { useEffect, useRef, useState } from "react";

export function useAnimatedNumber(targetValue: number, durationMs = 450): number {
  const [animatedValue, setAnimatedValue] = useState(targetValue);
  const valueRef = useRef(targetValue);

  useEffect(() => {
    const startValue = valueRef.current;
    const delta = targetValue - startValue;

    if (delta === 0) {
      valueRef.current = targetValue;
      return;
    }

    const startedAt = Date.now();
    const timerId = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const progress = Math.max(0, Math.min(1, elapsed / durationMs));
      const eased = 1 - (1 - progress) * (1 - progress);
      const nextValue = Math.round(startValue + delta * eased);
      valueRef.current = nextValue;
      setAnimatedValue(nextValue);

      if (progress >= 1) {
        valueRef.current = targetValue;
        window.clearInterval(timerId);
      }
    }, 16);

    return () => window.clearInterval(timerId);
  }, [durationMs, targetValue]);

  return animatedValue;
}
