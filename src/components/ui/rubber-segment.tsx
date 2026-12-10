"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/utils";

export interface RubberSegmentOption<T extends string = string> {
  value: T;
  label: string;
}

export interface RubberSegmentProps<T extends string = string> {
  options: readonly RubberSegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  tone?: "light" | "dark";
  className?: string;
}

interface SlotRect {
  left: number;
  width: number;
}

const rubberClamp = (over: number, dim: number) =>
  (over * dim * 0.45) / (dim + 0.45 * Math.abs(over));

export function RubberSegment<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "sm",
  tone = "light",
  className,
}: RubberSegmentProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const slotsRef = useRef<SlotRect[]>([]);
  const dragRef = useRef<{
    startX: number;
    baseLeft: number;
    width: number;
    moved: boolean;
  } | null>(null);

  const [slots, setSlots] = useState<SlotRect[]>([]);
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const [pressedIdx, setPressedIdx] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value),
  );

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const measured = options.map((_, i) => {
      const el = itemRefs.current[i];
      if (!el) return { left: 0, width: 0 };
      const r = el.getBoundingClientRect();
      return { left: r.left - trackRect.left, width: r.width };
    });
    slotsRef.current = measured;
    setSlots(measured);
    setReady(true);
  }, [options]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure]);

  const activeSlot = slots[activeIndex];
  const inset = 3;
  const thumbLeft =
    dragOffset !== null
      ? dragOffset
      : activeSlot
        ? activeSlot.left
        : inset;
  const thumbWidth = activeSlot ? activeSlot.width : 0;

  const commitByIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(options.length - 1, nextIdx));
    const opt = options[clamped];
    if (opt && opt.value !== value) {
      onChange(opt.value);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let target = -1;
    if (event.key === "ArrowRight") target = (idx + 1) % options.length;
    else if (event.key === "ArrowLeft") target = (idx - 1 + options.length) % options.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = options.length - 1;

    if (target >= 0) {
      event.preventDefault();
      commitByIndex(target);
      itemRefs.current[target]?.focus();
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>, idx: number) => {
    if (event.button !== 0) return;
    setPressedIdx(idx);
    const slot = slotsRef.current[idx];
    if (!slot || idx !== activeIndex) return;

    dragRef.current = {
      startX: event.clientX,
      baseLeft: slot.left,
      width: slot.width,
      moved: false,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track) return;

    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < 4) return;
    drag.moved = true;

    const minLeft = slotsRef.current[0]?.left ?? inset;
    const lastSlot = slotsRef.current[slotsRef.current.length - 1];
    const maxLeft = lastSlot ? lastSlot.left : minLeft;
    const raw = drag.baseLeft + dx;

    if (raw < minLeft) {
      setDragOffset(minLeft + rubberClamp(raw - minLeft, drag.width));
    } else if (raw > maxLeft) {
      setDragOffset(maxLeft + rubberClamp(raw - maxLeft, drag.width));
    } else {
      setDragOffset(raw);
    }
  };

  const finishDrag = (event: PointerEvent<HTMLButtonElement>) => {
    setPressedIdx(null);
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    if (drag.moved && dragOffset !== null && slotsRef.current.length > 0) {
      const center = dragOffset + drag.width / 2;
      let nearest = 0;
      let bestDist = Infinity;
      slotsRef.current.forEach((slot, i) => {
        const dist = Math.abs(slot.left + slot.width / 2 - center);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = i;
        }
      });
      commitByIndex(nearest);
    }
    setDragOffset(null);
  };

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={ariaLabel}
      data-size={size}
      data-tone={tone}
      data-dragging={dragOffset !== null || undefined}
      className={cn("rubber-segment", className)}
    >
      <div
        aria-hidden="true"
        data-ready={ready || undefined}
        data-dragging={dragOffset !== null || undefined}
        style={{
          width: `${thumbWidth}px`,
          transform: `translate3d(${thumbLeft}px, 0, 0)`,
        }}
        className="rubber-segment__thumb"
      />

      {options.map((option, idx) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            data-pressed={pressedIdx === idx || undefined}
            onClick={() => {
              if (!dragRef.current?.moved) {
                commitByIndex(idx);
              }
            }}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPointerDown={(e) => handlePointerDown(e, idx)}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className="rubber-segment__item"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
