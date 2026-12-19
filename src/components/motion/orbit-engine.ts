/**
 * Orbit engine adapted from React Bits OrbitImages (MIT + Commons Clause,
 * © David Haz; original by Dominik Koch). Reduced to one elliptical path of
 * decorative items: the other shapes, easings, path-aligned rotation, dashes,
 * the centre layer, item clicks and keyboard handling were dropped. It places
 * the items by writing transforms straight to the DOM (no React render per
 * frame), shrinks and fades them towards the back, and can be dragged.
 */

export interface OrbitConfig {
  /** Side of the square coordinate space the ellipse is drawn in. */
  baseWidth: number;
  radiusX: number;
  radiusY: number;
  rotation: number;
  itemWidth: number;
  itemHeight: number;
  /** 0..1: how much items shrink and fade towards the back. */
  depth: number;
  /** Seconds for one full lap. */
  duration: number;
  /** Share of full speed while the pointer is over the orbit. */
  hoverSpeed: number;
}

export interface OrbitEngine {
  refresh: () => void;
  wake: () => void;
  destroy: () => void;
}

interface Drag {
  id: number;
  x: number;
  y: number;
  active: boolean;
  samples: [number, number][];
  rate: number;
  anchor: number;
  manual: number;
}

const SAMPLES = 720;
const FRONT_GROW = 0.3;
const BACK_SHRINK = 0.45;
const BACK_DIM = 0.55;
const INTRO_SPREAD = 1.3;
const INTRO_FADE = 0.45;
const DRAG_THRESHOLD_PX = 5;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const wrapSigned = (value: number) => value - Math.round(value);
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

export function ellipsePath(center: number, rx: number, ry: number): string {
  return `M ${center - rx} ${center} A ${rx} ${ry} 0 1 0 ${center + rx} ${center} A ${rx} ${ry} 0 1 0 ${center - rx} ${center}`;
}

/** Reach of an item beyond the path at the front (items grow there), in coordinate units. */
const itemReach = (config: OrbitConfig) =>
  (Math.max(config.itemWidth, config.itemHeight) / 2) *
    (1 + clamp(config.depth, 0, 1) * FRONT_GROW) +
  2;

/**
 * Width over height of the orbit's bounding box, before it is measured. Exact rather than
 * rough: the server renders the box with this ratio and the engine later replaces it with the
 * measured one, so any difference would be a layout shift that moves everything below it
 * (and breaks landing on a section by hash). Same geometry as `build`: the box of the rotated
 * ellipse plus the item reach, here in closed form instead of sampled from the path.
 */
export function estimateAspect(config: OrbitConfig): number {
  const angle = (config.rotation * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const halfWidth = Math.hypot(config.radiusX * cos, config.radiusY * sin);
  const halfHeight = Math.hypot(config.radiusX * sin, config.radiusY * cos);
  const reach = itemReach(config);
  return (halfWidth * 2 + reach * 2) / (halfHeight * 2 + reach * 2);
}

export function createOrbitEngine(
  root: HTMLDivElement,
  config: { current: OrbitConfig },
  setAspect: (aspect: number) => void,
): OrbitEngine {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  const st = {
    lut: null as Float32Array | null,
    length: 0,
    front: 0,
    yMid: 0,
    yHalf: 1,
    bbox: [0, 0, 1, 1] as [number, number, number, number],
    width: 0,
    height: 0,
    scale: 0,
    itemW: 0,
    itemH: 0,
    items: [] as HTMLElement[],
    cache: [] as { t: string; o: string; z: string }[],
    stroke: null as SVGPathElement | null,
    lap: 0,
    manual: 0,
    glide: 0,
    speed: 1,
    drag: null as Drag | null,
    hovered: false,
    introStart: -1,
    introDone: false,
    visible: false,
    reduced: query.matches,
    raf: 0,
    last: 0,
    destroyed: false,
  };
  st.speed = st.reduced ? 0 : 1;

  const collect = () => {
    st.items = Array.from(root.querySelectorAll<HTMLElement>("[data-orbit-item]"));
    st.cache = st.items.map(() => ({ t: "", o: "", z: "" }));
    st.stroke = root.querySelector<SVGPathElement>("[data-orbit-path]");
  };

  const build = () => {
    const cfg = config.current;
    let length = 0;
    try {
      length = st.stroke ? st.stroke.getTotalLength() : 0;
    } catch {
      length = 0;
    }
    if (!st.stroke || !length || !isFinite(length)) {
      st.lut = null;
      return;
    }
    const lut = new Float32Array(SAMPLES * 2);
    const angle = (cfg.rotation * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const origin = cfg.baseWidth / 2;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    let front = 0;
    let frontY = -Infinity;
    for (let i = 0; i < SAMPLES; i++) {
      const point = st.stroke.getPointAtLength((i / SAMPLES) * length);
      const dx = point.x - origin;
      const dy = point.y - origin;
      const x = origin + dx * cos - dy * sin;
      const y = origin + dx * sin + dy * cos;
      lut[i * 2] = x;
      lut[i * 2 + 1] = y;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
      if (y > frontY + 1e-6) {
        frontY = y;
        front = i;
      }
    }
    st.lut = lut;
    st.length = length;
    st.front = front / SAMPLES;
    st.yMid = (y0 + y1) / 2;
    st.yHalf = Math.max(1e-3, (y1 - y0) / 2);
    const reach = itemReach(cfg);
    st.bbox = [x0 - reach, y0 - reach, x1 + reach, y1 + reach];
    setAspect((x1 - x0 + reach * 2) / (y1 - y0 + reach * 2));
  };

  const applyDash = (reveal: number) => {
    if (!st.stroke) return;
    if (reveal < 1) {
      st.stroke.style.strokeDasharray = `${st.length} ${st.length}`;
      st.stroke.style.strokeDashoffset = String(st.length * (1 - reveal));
    } else {
      st.stroke.style.strokeDasharray = "";
      st.stroke.style.strokeDashoffset = "";
    }
  };

  const layout = () => {
    const cfg = config.current;
    st.width = root.clientWidth;
    st.height = root.clientHeight;
    if (!st.lut) return;
    const [bx0, by0, bx1, by1] = st.bbox;
    const scale = Math.min(st.width / (bx1 - bx0), st.height / (by1 - by0));
    st.scale = scale > 0 && isFinite(scale) ? scale : 0;
    st.itemW = cfg.itemWidth * st.scale;
    st.itemH = cfg.itemHeight * st.scale;
    for (const el of st.items) {
      el.style.width = `${st.itemW}px`;
      el.style.height = `${st.itemH}px`;
    }
    if (!st.scale) return;
    const vw = st.width / st.scale;
    const vh = st.height / st.scale;
    const cx = (bx0 + bx1) / 2;
    const cy = (by0 + by1) / 2;
    root.querySelectorAll("[data-orbit-svg]").forEach((svg) => {
      svg.setAttribute("viewBox", `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`);
    });
    if (st.stroke) st.stroke.style.strokeWidth = String(1.5 / st.scale);
    applyDash(1);
  };

  const sample = (u: number): [number, number] => {
    const f = (((u % 1) + 1) % 1) * SAMPLES;
    const i0 = Math.floor(f) % SAMPLES;
    const i1 = (i0 + 1) % SAMPLES;
    const t = f - Math.floor(f);
    const lut = st.lut as Float32Array;
    const at = (i: number) => lut[i] ?? 0;
    return [
      at(i0 * 2) + (at(i1 * 2) - at(i0 * 2)) * t,
      at(i0 * 2 + 1) + (at(i1 * 2 + 1) - at(i0 * 2 + 1)) * t,
    ];
  };

  const write = (
    index: number,
    key: "t" | "o" | "z",
    prop: "transform" | "opacity" | "zIndex",
    value: string,
  ) => {
    const entry = st.cache[index];
    const el = st.items[index];
    if (!entry || !el || entry[key] === value) return;
    entry[key] = value;
    el.style[prop] = value;
  };

  const render = (now: number) => {
    const cfg = config.current;
    if (!st.lut || !st.scale) return;
    const p = st.lap + st.manual;
    const count = st.items.length;
    const depth = clamp(cfg.depth, 0, 1);
    const [bx0, by0, bx1, by1] = st.bbox;
    const cx = (bx0 + bx1) / 2;
    const cy = (by0 + by1) / 2;
    const introRunning = st.introStart >= 0;
    const elapsed = introRunning ? (now - st.introStart) / 1000 : 0;
    const spread = introRunning ? easeOutQuint(clamp(elapsed / INTRO_SPREAD, 0, 1)) : 1;
    const appear = introRunning ? clamp(elapsed / INTRO_FADE, 0, 1) : 1;
    for (let i = 0; i < count; i++) {
      let u = p + i / Math.max(1, count);
      if (introRunning) u = st.front + wrapSigned(u - st.front) * spread;
      const [x, y] = sample(u);
      const d = clamp((y - st.yMid) / st.yHalf, -1, 1);
      const w = (d + 1) / 2;
      let scale = 1 + depth * (FRONT_GROW * w - BACK_SHRINK * (1 - w));
      let opacity = 1 - depth * BACK_DIM * (1 - w);
      if (introRunning) {
        scale *= 0.7 + 0.3 * appear;
        opacity *= appear * appear * (3 - 2 * appear);
      }
      const sx = (x - cx) * st.scale + st.width / 2 - st.itemW / 2;
      const sy = (y - cy) * st.scale + st.height / 2 - st.itemH / 2;
      const z = d <= 0 ? 10 + Math.round((d + 1) * 80) : 110 + Math.round(d * 80);
      write(
        i,
        "t",
        "transform",
        `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0px) scale(${scale.toFixed(4)})`,
      );
      write(i, "o", "opacity", opacity > 0.999 ? "" : opacity.toFixed(3));
      write(i, "z", "zIndex", String(z));
    }
    if (introRunning) applyDash(easeOutQuint(clamp(elapsed / INTRO_SPREAD, 0, 1)));
  };

  const frame = (now: number) => {
    st.raf = 0;
    if (st.destroyed) return;
    const cfg = config.current;
    const dt = st.last ? clamp((now - st.last) / 1000, 0, 0.1) : 0;
    st.last = now;
    let busy = false;

    if (st.lut && st.scale && st.introStart === -1 && !st.introDone && st.visible) {
      if (st.reduced) st.introDone = true;
      else st.introStart = now;
      root.removeAttribute("data-intro");
    }
    if (st.introStart >= 0) {
      if ((now - st.introStart) / 1000 >= INTRO_SPREAD) {
        st.introStart = -2;
        st.introDone = true;
        applyDash(1);
      } else {
        busy = true;
      }
    }

    const want = st.reduced ? 0 : st.hovered ? clamp(cfg.hoverSpeed, 0, 1) : 1;
    if (st.speed !== want) {
      st.speed += (want - st.speed) * (1 - Math.exp(-dt / 0.35));
      if (Math.abs(st.speed - want) < 0.002) st.speed = want;
      busy = true;
    }
    if (st.speed > 0 && cfg.duration > 0) {
      st.lap += (dt * st.speed) / cfg.duration;
      busy = true;
    }

    if (st.drag?.active) {
      busy = true;
    } else if (st.glide) {
      st.manual += st.glide * dt;
      st.glide *= Math.exp(-dt / 0.7);
      if (Math.abs(st.glide) < 0.0004) st.glide = 0;
      busy = true;
    }

    render(now);
    const whole = Math.floor(st.lap);
    if (whole) st.lap -= whole;
    if (!st.drag) st.manual -= Math.floor(st.manual);
    if (busy && st.visible && !st.destroyed) st.raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (st.raf || st.destroyed || !st.visible) return;
    st.last = 0;
    st.raf = requestAnimationFrame(frame);
  };

  const local = (e: PointerEvent): [number, number] => {
    const r = root.getBoundingClientRect();
    const k = root.offsetWidth ? r.width / root.offsetWidth || 1 : 1;
    return [(e.clientX - r.left) / k, (e.clientY - r.top) / k];
  };

  /** Pixels of drag per full lap, measured where the path runs under the front. */
  const dragRate = () => {
    if (!st.lut || !st.scale) return 0;
    const a = sample(st.front - 3 / SAMPLES);
    const b = sample(st.front + 3 / SAMPLES);
    const along = ((b[0] - a[0]) / (6 / SAMPLES)) * st.scale;
    const floor = st.length * st.scale * 0.35;
    return Math.abs(along) < floor ? Math.sign(along || 1) * floor : along;
  };

  const onEnter = () => {
    st.hovered = true;
    wake();
  };

  const onLeave = () => {
    st.hovered = false;
    wake();
  };

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const [x, y] = local(e);
    st.drag = {
      id: e.pointerId,
      x,
      y,
      active: false,
      samples: [],
      rate: dragRate(),
      anchor: 0,
      manual: 0,
    };
  };

  const onMove = (e: PointerEvent) => {
    const d = st.drag;
    if (!d || e.pointerId !== d.id) return;
    const [x, y] = local(e);
    const along = x - d.x;
    if (!d.active) {
      if (Math.abs(along) < DRAG_THRESHOLD_PX) return;
      // A mostly vertical gesture is a page scroll, not a drag.
      if (Math.abs(y - d.y) > Math.abs(along)) {
        st.drag = null;
        return;
      }
      d.active = true;
      d.anchor = along;
      d.manual = st.manual;
      st.glide = 0;
      try {
        root.setPointerCapture(e.pointerId);
      } catch {
        // The pointer may already be gone; dragging still works without capture.
      }
      root.setAttribute("data-dragging", "");
    }
    if (d.rate) st.manual = d.manual + (along - d.anchor) / d.rate;
    const now = performance.now();
    d.samples.push([now, along]);
    while (d.samples.length > 2 && now - (d.samples[0]?.[0] ?? now) > 100) d.samples.shift();
    wake();
  };

  const endDrag = (e: PointerEvent, cancelled: boolean) => {
    const d = st.drag;
    if (!d || e.pointerId !== d.id) return;
    st.drag = null;
    if (!d.active) return;
    root.removeAttribute("data-dragging");
    try {
      root.releasePointerCapture(e.pointerId);
    } catch {
      // Capture was already released.
    }
    const now = performance.now();
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    if (!cancelled && first && last && d.samples.length > 1 && d.rate) {
      const [t0, a0] = first;
      const [t1, a1] = last;
      if (t1 > t0 && now - t1 < 80)
        st.glide = clamp((((a1 - a0) / (t1 - t0)) * 1000) / d.rate, -3, 3);
    }
    wake();
  };

  const onUp = (e: PointerEvent) => endDrag(e, false);
  const onCancel = (e: PointerEvent) => endDrag(e, true);

  const onMotion = () => {
    st.reduced = query.matches;
    wake();
  };

  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onCancel);
  root.addEventListener("lostpointercapture", onCancel);
  query.addEventListener("change", onMotion);

  const resizeObserver = new ResizeObserver(() => {
    layout();
    render(performance.now());
    wake();
  });
  resizeObserver.observe(root);

  const intersection = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      st.visible = entry.isIntersecting;
      if (st.visible) wake();
    },
    { threshold: 0.05 },
  );
  intersection.observe(root);

  const onVisibility = () => {
    if (!document.hidden) wake();
  };
  document.addEventListener("visibilitychange", onVisibility);

  const refresh = () => {
    collect();
    build();
    layout();
    render(performance.now());
    wake();
  };

  const destroy = () => {
    st.destroyed = true;
    if (st.raf) cancelAnimationFrame(st.raf);
    root.removeEventListener("pointerenter", onEnter);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onCancel);
    root.removeEventListener("lostpointercapture", onCancel);
    query.removeEventListener("change", onMotion);
    document.removeEventListener("visibilitychange", onVisibility);
    resizeObserver.disconnect();
    intersection.disconnect();
  };

  return { refresh, wake, destroy };
}
