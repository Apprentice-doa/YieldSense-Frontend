'use client';

import { useEffect, useRef } from 'react';

interface SwipeOptions {
  onSwipeRight?: () => void;
  onSwipeLeft?: () => void;
  /** Minimum horizontal travel, in px, before a gesture counts. */
  threshold?: number;
  enabled?: boolean;
}

/**
 * Horizontal swipe detection for the mobile chat surface. Ignores gestures that
 * are mostly vertical so it never fights the scroll container, and ignores
 * multi-touch so pinch-zoom still works.
 */
export function useSwipe<T extends HTMLElement>(options: SwipeOptions) {
  const { onSwipeRight, onSwipeLeft, threshold = 60, enabled = true } = options;
  const ref = useRef<T | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return undefined;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        start.current = null;
        return;
      }
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      const from = start.current;
      start.current = null;
      if (!from || e.changedTouches.length !== 1) return;

      const dx = e.changedTouches[0].clientX - from.x;
      const dy = e.changedTouches[0].clientY - from.y;

      // A gesture is horizontal only if it clearly out-travels the vertical axis.
      if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.6) return;

      if (dx > 0) onSwipeRight?.();
      else onSwipeLeft?.();
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [onSwipeRight, onSwipeLeft, threshold, enabled]);

  return ref;
}
