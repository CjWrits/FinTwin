import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates numeric values whenever data loads or recalculates.
 */
export default function AnimatedNumber({ value = 0, formatter, duration = 650 }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const startVal = prevRef.current;
    const diff = target - startVal;
    if (Math.abs(diff) < 0.01) {
      setDisplay(target);
      prevRef.current = target;
      return undefined;
    }

    const startTime = performance.now();
    let raf = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + diff * eased;
      setDisplay(current);
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target, duration]);

  return <>{formatter ? formatter(display) : display.toFixed(2)}</>;
}
