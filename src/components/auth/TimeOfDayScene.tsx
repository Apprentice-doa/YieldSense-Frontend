'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { TimeOfDay } from '@/types/weather';
import { timeOfDay } from '@/lib/weather';
import { cn } from '@/lib/utils';

/** Sky palettes for each part of the farming day. */
const SKIES: Record<TimeOfDay, { from: string; via: string; to: string; orb: string; glow: string }> = {
  morning: { from: '#1A3C5E', via: '#E0834F', to: '#FFD166', orb: '#FFD166', glow: 'rgba(255,209,102,0.55)' },
  afternoon: { from: '#4A90D9', via: '#8FC4EE', to: '#FFF1CF', orb: '#FFE9A8', glow: 'rgba(255,233,168,0.6)' },
  evening: { from: '#2A2145', via: '#C8522A', to: '#F4A261', orb: '#E07A52', glow: 'rgba(224,122,82,0.5)' },
  night: { from: '#050D1A', via: '#0A1C2E', to: '#1A3C5E', orb: '#E8F4F0', glow: 'rgba(232,244,240,0.28)' },
};

/** Where the sun/moon sits on its arc, 0 (left) to 1 (right). */
const ORB_POSITION: Record<TimeOfDay, { left: string; top: string }> = {
  morning: { left: '18%', top: '58%' },
  afternoon: { left: '50%', top: '18%' },
  evening: { left: '78%', top: '54%' },
  night: { left: '62%', top: '24%' },
};

export default function TimeOfDayScene({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  // Resolve on the client only — the server has no idea what time it is here.
  const [tod, setTod] = useState<TimeOfDay>('afternoon');

  useEffect(() => {
    setTod(timeOfDay());
    const id = setInterval(() => setTod(timeOfDay()), 60_000);
    return () => clearInterval(id);
  }, []);

  const sky = SKIES[tod];
  const orb = ORB_POSITION[tod];
  const isNight = tod === 'night';

  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      <motion.div
        className="absolute inset-0"
        animate={{ background: `linear-gradient(180deg, ${sky.from} 0%, ${sky.via} 55%, ${sky.to} 100%)` }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
      />

      {/* Stars and fireflies after dark. */}
      {isNight && (
        <>
          {Array.from({ length: 26 }).map((_, i) => (
            <motion.span
              key={`star-${i}`}
              className="absolute rounded-full bg-white"
              style={{
                left: `${(i * 37) % 96}%`,
                top: `${(i * 23) % 55}%`,
                width: 2 + (i % 3),
                height: 2 + (i % 3),
              }}
              animate={reduce ? { opacity: 0.7 } : { opacity: [0.2, 0.95, 0.2] }}
              transition={{ duration: 2.6 + (i % 4), repeat: Infinity, delay: (i % 7) * 0.4 }}
            />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <motion.span
              key={`fly-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${12 + i * 12}%`,
                top: `${58 + (i % 3) * 9}%`,
                width: 5,
                height: 5,
                backgroundColor: '#FFE082',
                boxShadow: '0 0 10px 3px rgba(255,224,130,0.5)',
              }}
              animate={
                reduce
                  ? { opacity: 0.6 }
                  : { opacity: [0.1, 1, 0.1], x: [0, 14, -6, 0], y: [0, -12, 6, 0] }
              }
              transition={{ duration: 5 + i, repeat: Infinity, delay: i * 0.7, ease: 'easeInOut' }}
            />
          ))}
        </>
      )}

      {/* Sun or moon. */}
      <motion.div
        className="absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full"
        animate={{ left: orb.left, top: orb.top, backgroundColor: sky.orb }}
        transition={{ duration: 1.6, ease: 'easeInOut' }}
        style={{ boxShadow: `0 0 90px 30px ${sky.glow}` }}
      >
        {isNight && (
          // Carve a crescent by overlaying the sky colour.
          <div
            className="absolute inset-0 rounded-full"
            style={{ background: sky.via, transform: 'translate(22%, -14%)' }}
          />
        )}
      </motion.div>

      {/* Horizon and field. */}
      <svg className="absolute inset-x-0 bottom-0 h-[46%] w-full" viewBox="0 0 480 220" preserveAspectRatio="none">
        <path d="M0 96 Q 120 66 240 92 T 480 84 L480 220 L0 220 Z" fill="#14332A" opacity="0.85" />
        <path d="M0 144 Q 150 118 300 142 T 480 134 L480 220 L0 220 Z" fill="#0C2119" />

        {Array.from({ length: 15 }).map((_, i) => {
          const x = 16 + i * 32;
          const h = 54 + ((i * 41) % 40);
          return (
            <g
              key={x}
              className={cn(!reduce && 'animate-crop-sway')}
              style={{
                transformOrigin: `${x}px 220px`,
                animationDelay: `${(i % 4) * 0.55}s`,
                animationDuration: `${4.5 + (i % 3) * 0.9}s`,
              }}
            >
              <path
                d={`M ${x} 196 C ${x - 4} ${196 - h * 0.5}, ${x + 4} ${196 - h * 0.8}, ${x} ${196 - h}`}
                stroke="#1E4D3A"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx={x} cy={196 - h - 2} r="3" fill={isNight ? '#2D6A4F' : '#F4A261'} opacity="0.9" />
            </g>
          );
        })}
      </svg>

      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
    </div>
  );
}

/** Shared so the login panel can label the scene it is rendering. */
export function useTimeOfDay(): TimeOfDay {
  const [tod, setTod] = useState<TimeOfDay>('afternoon');
  useEffect(() => {
    setTod(timeOfDay());
    const id = setInterval(() => setTod(timeOfDay()), 60_000);
    return () => clearInterval(id);
  }, []);
  return tod;
}
