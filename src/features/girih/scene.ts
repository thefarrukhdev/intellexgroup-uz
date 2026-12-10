/**
 * Per-frame scene values for the live field, derived purely from elapsed time
 * and scroll progress, plus the throttle for the geometry readout.
 */
import { GIRIH_INNER_CLASSIC, girihInnerAt, girihReadout } from "@/features/girih/geometry";

/** Duration of the intro reveal. */
export const REVEAL_MS = 2200;
/** Minimum spacing between readout emissions (~6×/second). */
const READOUT_INTERVAL_MS = 160;

export interface GirihScene {
  /** Scene time in seconds (frozen at 0 for reduced motion). */
  time: number;
  /** Star inner radius as a fraction of the cell. */
  inner: number;
  /** Intro reveal progress, 0..1. */
  reveal: number;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function sceneAt(elapsedMs: number, exit: number, reduced: boolean): GirihScene {
  if (reduced) return { time: 0, inner: GIRIH_INNER_CLASSIC, reveal: 1 };
  const time = elapsedMs / 1000;
  return {
    time,
    inner: girihInnerAt(time, exit),
    reveal: Math.min(1, easeOutCubic(elapsedMs / REVEAL_MS)),
  };
}

/**
 * Returns a gate that yields the readout text at most once per interval and
 * only when it differs from the last emitted text; otherwise null.
 */
export function createReadoutThrottle(
  intervalMs = READOUT_INTERVAL_MS,
): (now: number, inner: number) => string | null {
  let lastAt = 0;
  let last = "";
  return (now, inner) => {
    if (now - lastAt <= intervalMs) return null;
    lastAt = now;
    const text = girihReadout(inner);
    if (text === last) return null;
    last = text;
    return text;
  };
}
