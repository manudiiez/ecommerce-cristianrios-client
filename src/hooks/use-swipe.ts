"use client";

import { useRef } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

interface UseSwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
  restraint?: number;
  disabled?: boolean;
}

export function useSwipe({ onSwipeLeft, onSwipeRight, threshold = 45, restraint = 60, disabled }: UseSwipeOptions) {
  const startRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const draggedRef = useRef(false);

  function onPointerDown(e: ReactPointerEvent<HTMLElement>) {
    if (disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
    startRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    draggedRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLElement>) {
    const start = startRef.current;
    if (!start || start.pointerId !== e.pointerId) return;
    if (Math.abs(e.clientX - start.x) > 8 || Math.abs(e.clientY - start.y) > 8) draggedRef.current = true;
  }

  function onPointerUp(e: ReactPointerEvent<HTMLElement>) {
    const start = startRef.current;
    startRef.current = null;
    if (!start || start.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= threshold && Math.abs(dy) <= restraint) {
      if (dx < 0) onSwipeLeft?.();
      else onSwipeRight?.();
    }
  }

  function onPointerCancel() {
    startRef.current = null;
  }

  return {
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
    style: { touchAction: "pan-y" } as CSSProperties,
    wasDragging: () => {
      const v = draggedRef.current;
      draggedRef.current = false;
      return v;
    },
  };
}
