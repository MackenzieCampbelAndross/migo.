// app/components/reactbits/MagneticButton.js
'use client';
import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

export default function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  type = 'button',
  disabled = false,
  onClick,
  ...rest
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 24, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 320, damping: 24, mass: 0.4 });

  const handleMove = (e) => {
    if (reduce || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
