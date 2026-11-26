// app/components/reactbits/BlurText.js
'use client';
import { motion, useReducedMotion } from 'motion/react';

export default function BlurText({
  text,
  className = '',
  delay = 0.04,
  as: Tag = 'h1',
}) {
  const reduce = useReducedMotion();
  const words = String(text || '').split(' ');

  if (reduce) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(8px)', y: 10 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.45,
            delay: idx * delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
