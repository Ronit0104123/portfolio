import type { Orbit, View } from "./camera";

// A drag or a two-finger gesture can never also count as a walk command.
export function bindGestures(
  canvas: HTMLCanvasElement,
  orbit: Orbit,
  view: () => View,
  panMode: () => boolean,
  hover: (e: PointerEvent) => void,
  leave: () => void,
  tap: (e: PointerEvent) => void,
) {
  const active = new Map<number, PointerEvent>();
  let dragged = false;
  let pan = false;
  let start: PointerEvent;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (view() === "screen") return;
      canvas.setPointerCapture(e.pointerId);
      if (!active.size) {
        start = e;
        dragged = false;
        pan = panMode() || e.shiftKey || e.button !== 0;
      } else dragged = true;
      leave();
      active.set(e.pointerId, e);
    },
    options,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      const last = active.get(e.pointerId);
      if (!last) {
        if (!active.size) hover(e);
        return;
      }
      active.set(e.pointerId, e);
      const dx = e.clientX - last.clientX,
        dy = e.clientY - last.clientY;
      if (!dragged && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 5) return;
      dragged = true;
      const map = view() === "map";
      const other = Array.from(active.values()).find((p) => p.pointerId !== e.pointerId);
      if (other) {
        const dist = (p: PointerEvent) =>
          Math.max(10, Math.hypot(other.clientX - p.clientX, other.clientY - p.clientY));
        orbit.zoom(dist(last) / dist(e), map);
        if (map) orbit.pan(dx / 2, dy / 2, canvas.clientHeight);
      } else if (map && pan) orbit.pan(dx, dy, canvas.clientHeight);
      else orbit.rotate((-dx * 5) / Math.min(canvas.clientWidth, 850), (dy * 2.4) / canvas.clientHeight);
    },
    options,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (active.delete(e.pointerId) && !dragged && e.button === 0) tap(e);
    },
    options,
  );
  const cancel = (e: PointerEvent) => {
    if (active.delete(e.pointerId)) dragged = true;
  };
  canvas.addEventListener("pointercancel", cancel, options);
  canvas.addEventListener("lostpointercapture", cancel, options);
  canvas.addEventListener("pointerleave", leave, options);
  canvas.addEventListener("contextmenu", (e) => e.preventDefault(), options);
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (view() !== "map" || e.ctrlKey) return;
      e.preventDefault();
      orbit.zoom(Math.exp(Math.max(-0.35, Math.min(0.35, e.deltaY * (e.deltaMode ? 0.04 : 0.0018)))), true);
    },
    { ...options, passive: false },
  );
  return () => listeners.abort();
}
