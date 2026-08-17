'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { CropType, GrowthStage } from '@/types/weather';
import { clamp, cn } from '@/lib/utils';

/**
 * The app's signature illustration: an SVG crop stalk that draws itself from
 * seed to harvest using Framer Motion `pathLength`, and grows taller/fuller as
 * the predicted yield rises.
 */

export type CropGrowthSize = 'sm' | 'md' | 'lg';

interface CropGrowthAnimationProps {
  stage?: GrowthStage;
  cropType?: CropType;
  /** 0–1. Drives final height, leaf count and crown fullness. */
  yieldScore?: number;
  size?: CropGrowthSize;
  /** Cycle seed → harvest on a loop instead of resting at `stage`. */
  loop?: boolean;
  /** Seconds per full loop cycle. */
  cycleDuration?: number;
  className?: string;
  label?: string;
}

const SIZES: Record<CropGrowthSize, { width: number; height: number }> = {
  sm: { width: 44, height: 60 },
  md: { width: 96, height: 130 },
  lg: { width: 190, height: 260 },
};

const STAGE_ORDER: GrowthStage[] = ['seed', 'seedling', 'growing', 'mature', 'harvest'];

/** How far up the canvas the stalk reaches at each stage, before yield scaling. */
const STAGE_GROWTH: Record<GrowthStage, number> = {
  seed: 0.06,
  seedling: 0.3,
  growing: 0.62,
  mature: 0.92,
  harvest: 1,
};

const GROUND_Y = 128;
const MAX_HEIGHT = 108;
const CENTER_X = 50;

const springTransition = { type: 'spring' as const, stiffness: 100, damping: 15 };

export default function CropGrowthAnimation({
  stage = 'growing',
  cropType = 'maize',
  yieldScore = 0.7,
  size = 'md',
  loop = false,
  cycleDuration = 12,
  className,
  label,
}: CropGrowthAnimationProps) {
  const reduce = useReducedMotion();
  const [loopStage, setLoopStage] = useState<GrowthStage>(loop ? 'seed' : stage);

  // Loop mode walks the stage list on a timer; reduced motion pins it to mature.
  useEffect(() => {
    if (!loop || reduce) return undefined;
    let index = 0;
    const stepMs = (cycleDuration * 1000) / STAGE_ORDER.length;
    const id = setInterval(() => {
      index = (index + 1) % STAGE_ORDER.length;
      setLoopStage(STAGE_ORDER[index]);
    }, stepMs);
    return () => clearInterval(id);
  }, [loop, reduce, cycleDuration]);

  const activeStage: GrowthStage = loop ? (reduce ? 'mature' : loopStage) : stage;
  const score = clamp(yieldScore, 0, 1);

  // A poor yield tops out around 60% of full height; a strong one reaches 100%.
  const growth = STAGE_GROWTH[activeStage] * (0.6 + 0.4 * score);
  const stalkTop = GROUND_Y - MAX_HEIGHT * growth;

  const { width, height } = SIZES[size];
  const drawDuration = reduce ? 0 : 1.5;

  const leaves = useMemo(
    () => buildLeaves(cropType, growth, score),
    [cropType, growth, score],
  );

  const showCrown = growth > 0.55;
  const isHarvest = activeStage === 'harvest';

  return (
    <div
      className={cn('relative select-none', className)}
      role="img"
      aria-label={label ?? `${cropType} crop at ${activeStage} stage`}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 100 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(!reduce && 'animate-crop-sway')}
        style={{ transformOrigin: `${CENTER_X}% 100%`, overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="ys-stalk" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#1A4A35" />
            <stop offset="100%" stopColor="#52A07A" />
          </linearGradient>
          <linearGradient id="ys-leaf" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#2D6A4F" />
            <stop offset="100%" stopColor="#52A07A" />
          </linearGradient>
          <linearGradient id="ys-crown" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#D4823A" />
            <stop offset="100%" stopColor="#FFD166" />
          </linearGradient>
          <linearGradient id="ys-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5E3C" />
            <stop offset="100%" stopColor="#6B3E1C" />
          </linearGradient>
        </defs>

        {/* Soil mound — the anchor every stage grows out of. */}
        <motion.path
          d={`M ${CENTER_X - 34} ${GROUND_Y + 6}
              Q ${CENTER_X} ${GROUND_Y - 8} ${CENTER_X + 34} ${GROUND_Y + 6}
              L ${CENTER_X + 34} ${GROUND_Y + 12}
              L ${CENTER_X - 34} ${GROUND_Y + 12} Z`}
          fill="url(#ys-soil)"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springTransition}
        />

        {/* Seed, visible only before the shoot breaks ground. */}
        {activeStage === 'seed' && (
          <motion.ellipse
            cx={CENTER_X}
            cy={GROUND_Y - 2}
            rx={4.5}
            ry={3.2}
            fill="#F4A261"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={springTransition}
          />
        )}

        {/* Stalk — the pathLength draw is the core growth gesture. */}
        <motion.path
          key={`stalk-${activeStage}`}
          d={`M ${CENTER_X} ${GROUND_Y} C ${CENTER_X - 4} ${GROUND_Y - MAX_HEIGHT * growth * 0.4},
              ${CENTER_X + 4} ${GROUND_Y - MAX_HEIGHT * growth * 0.72}, ${CENTER_X} ${stalkTop}`}
          stroke="url(#ys-stalk)"
          strokeWidth={cropType === 'cassava' ? 4.5 : 3.2}
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: drawDuration, ease: 'easeOut' }}
        />

        {/* Leaves unfurl in sequence as the stalk climbs. */}
        {leaves.map((leaf, i) => (
          <motion.path
            key={`leaf-${activeStage}-${i}`}
            d={leaf.d}
            fill="url(#ys-leaf)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: leaf.opacity }}
            transition={{
              ...springTransition,
              delay: reduce ? 0 : 0.35 + i * 0.13,
            }}
            style={{ transformOrigin: `${CENTER_X}px ${leaf.originY}px` }}
          />
        ))}

        {/* Crown: tassel, panicle or grain head, depending on the crop. */}
        {showCrown && (
          <Crown
            cropType={cropType}
            x={CENTER_X}
            y={stalkTop}
            score={score}
            harvest={isHarvest}
            reduce={Boolean(reduce)}
            drawDuration={drawDuration}
          />
        )}

        {/* Ripe maize cob appears once the plant matures. */}
        {(cropType === 'maize' || cropType === 'generic') && growth > 0.8 && (
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...springTransition, delay: reduce ? 0 : 0.9 }}
            style={{ transformOrigin: `${CENTER_X + 6}px ${stalkTop + 34}px` }}
          >
            <ellipse
              cx={CENTER_X + 8}
              cy={stalkTop + 34}
              rx={5}
              ry={12}
              fill="url(#ys-crown)"
              transform={`rotate(18 ${CENTER_X + 8} ${stalkTop + 34})`}
            />
            <path
              d={`M ${CENTER_X + 3} ${stalkTop + 24} Q ${CENTER_X + 12} ${stalkTop + 30} ${CENTER_X + 13} ${stalkTop + 44}`}
              stroke="#2D6A4F"
              strokeWidth={1.6}
              fill="none"
              strokeLinecap="round"
            />
          </motion.g>
        )}

        {/* Harvest: grain drops away from the head. */}
        {isHarvest && !reduce && (
          <g>
            {[0, 1, 2].map((i) => (
              <motion.circle
                key={`grain-${i}`}
                cx={CENTER_X + (i - 1) * 9}
                r={1.9}
                fill="#FFD166"
                initial={{ cy: stalkTop + 4, opacity: 0 }}
                animate={{ cy: GROUND_Y - 2, opacity: [0, 1, 1, 0] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  delay: i * 0.55,
                  ease: 'easeIn',
                }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

/* --------------------------------- leaves --------------------------------- */

interface Leaf {
  d: string;
  originY: number;
  opacity: number;
}

/**
 * Leaves are placed along the visible portion of the stalk, alternating sides.
 * A higher yield score adds a pair and widens each blade.
 */
function buildLeaves(cropType: CropType, growth: number, score: number): Leaf[] {
  if (growth < 0.18) return [];

  const maxPairs = cropType === 'cassava' ? 3 : 4;
  const pairs = Math.max(1, Math.round(maxPairs * growth * (0.7 + 0.3 * score)));
  const spread = (1.05 + score * 0.45) * (cropType === 'rice' ? 0.8 : 1);
  const leaves: Leaf[] = [];

  for (let i = 0; i < pairs; i += 1) {
    // Anchor each pair progressively higher up the stalk.
    const t = (i + 1) / (pairs + 1);
    const y = GROUND_Y - MAX_HEIGHT * growth * t;
    const dir = i % 2 === 0 ? 1 : -1;
    const length = (22 + 10 * score) * spread * (1 - t * 0.28);
    const droop = cropType === 'rice' || cropType === 'millet' ? 20 : 12;

    if (cropType === 'cassava') {
      // Palmate: three fingers fanning from one point.
      const fingers = [-16, 0, 16];
      leaves.push({
        originY: y,
        opacity: 0.95,
        d: fingers
          .map((angle) => {
            const rad = ((angle - 34 * dir) * Math.PI) / 180;
            const ex = CENTER_X + Math.cos(rad) * length * dir * 0.9;
            const ey = y + Math.sin(rad) * length * 0.55 - 6;
            return `M ${CENTER_X} ${y} Q ${(CENTER_X + ex) / 2} ${(y + ey) / 2 - 4} ${ex} ${ey} Q ${(CENTER_X + ex) / 2} ${(y + ey) / 2 + 3} ${CENTER_X} ${y} Z`;
          })
          .join(' '),
      });
    } else {
      // Blade: a lens shape that arcs out and droops at the tip.
      const ex = CENTER_X + length * dir;
      const ey = y + droop;
      leaves.push({
        originY: y,
        opacity: 0.92,
        d: `M ${CENTER_X} ${y}
            Q ${CENTER_X + length * 0.55 * dir} ${y - 11} ${ex} ${ey}
            Q ${CENTER_X + length * 0.45 * dir} ${y + 4} ${CENTER_X} ${y + 3} Z`,
      });
    }
  }

  return leaves;
}

/* --------------------------------- crown ---------------------------------- */

interface CrownProps {
  cropType: CropType;
  x: number;
  y: number;
  score: number;
  harvest: boolean;
  reduce: boolean;
  drawDuration: number;
}

function Crown({ cropType, x, y, score, harvest, reduce, drawDuration }: CrownProps) {
  const enter = {
    initial: { scale: 0, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: { ...springTransition, delay: reduce ? 0 : 0.75 },
  };

  if (cropType === 'sorghum' || cropType === 'millet') {
    // Dense panicle head — a cluster of seed dots.
    const dots = Math.round(14 + score * 10);
    return (
      <motion.g {...enter} style={{ transformOrigin: `${x}px ${y + 8}px` }}>
        {Array.from({ length: dots }).map((_, i) => {
          const row = Math.floor(i / 3);
          const col = (i % 3) - 1;
          return (
            <circle
              key={i}
              cx={x + col * 4.2 + (row % 2 ? 1.4 : -1.4)}
              cy={y - 2 + row * 3.4}
              r={2.1}
              fill={harvest ? '#D4823A' : '#F4A261'}
              opacity={0.92}
            />
          );
        })}
      </motion.g>
    );
  }

  if (cropType === 'rice') {
    // Drooping seed-laden panicle.
    return (
      <motion.g
        initial={{ opacity: 0, pathLength: 0 }}
        animate={{ opacity: 1, pathLength: 1 }}
        transition={{ duration: drawDuration, ease: 'easeOut' }}
      >
        <motion.path
          d={`M ${x} ${y} Q ${x + 12} ${y + 2} ${x + 16} ${y + 18}`}
          stroke="url(#ys-crown)"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: drawDuration, ease: 'easeOut' }}
        />
        {Array.from({ length: 6 }).map((_, i) => (
          <circle
            key={i}
            cx={x + 3 + i * 2.4}
            cy={y + 2 + i * 2.9}
            r={1.7}
            fill="#FFD166"
            opacity={0.9}
          />
        ))}
      </motion.g>
    );
  }

  if (cropType === 'beans') {
    // Pods hanging from the top node.
    return (
      <motion.g {...enter} style={{ transformOrigin: `${x}px ${y}px` }}>
        {[-1, 1].map((dir) => (
          <path
            key={dir}
            d={`M ${x} ${y + 2} Q ${x + 8 * dir} ${y + 8} ${x + 5 * dir} ${y + 20}`}
            stroke="#52A07A"
            strokeWidth={3.6}
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </motion.g>
    );
  }

  // Maize / generic: a spreading tassel.
  const arms = Math.round(3 + score * 3);
  return (
    <motion.g {...enter} style={{ transformOrigin: `${x}px ${y}px` }}>
      {Array.from({ length: arms }).map((_, i) => {
        const spreadDeg = -40 + (80 / Math.max(1, arms - 1)) * i;
        const rad = (spreadDeg * Math.PI) / 180;
        const len = 14 + score * 8;
        return (
          <path
            key={i}
            d={`M ${x} ${y + 2} Q ${x + Math.sin(rad) * len * 0.5} ${y - len * 0.6} ${x + Math.sin(rad) * len} ${y - len * 0.85}`}
            stroke={harvest ? '#D4823A' : 'url(#ys-crown)'}
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
    </motion.g>
  );
}
