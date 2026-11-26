// app/components/reactbits/CursorAura.js
'use client';
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export default function CursorAura({ className = '' }) {
  const reduce = useReducedMotion();
  const [pos, setPos] = useState({ x: -500, y: -500 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce]);

  if (reduce) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 ${className}`}
      style={{
        background: `radial-gradient(560px circle at ${pos.x}px ${pos.y}px, rgba(111, 143, 255, 0.06), transparent 45%)`,
      }}
    />
  );
}
