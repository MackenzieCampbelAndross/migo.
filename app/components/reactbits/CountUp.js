// app/components/reactbits/CountUp.js
'use client';
import { useEffect, useState } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'motion/react';

export default function CountUp({ value, decimals = 2, className = '' }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const reduce = useReducedMotion();
  const mv = useMotionValue(target);
  const [display, setDisplay] = useState(() => target.toFixed(decimals));

  useEffect(() => {
    if (reduce) {
      setDisplay(target.toFixed(decimals));
      return;
    }
    const ctrl = animate(mv, target, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest.toFixed(decimals)),
    });
    return () => ctrl.stop();
  }, [target, decimals, reduce, mv]);

  return <span className={`font-mono-num ${className}`}>{display}</span>;
}
