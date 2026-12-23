import { MathUtils } from "three";

interface GalleryEvents {
  invalidate: () => void;
  hover: (x: number, y: number) => void;
  clearHover: () => void;
  pick: (x: number, y: number) => void;
  enabled: () => boolean;
}

// Positions are measured in card intervals. Only the renderer wraps them, so
// crossing the last card never reverses the direction of travel.
export function galleryInput(canvas: HTMLCanvasElement, events: GalleryEvents) {
  let target = 0;
  let stride = 1;
  let drag: { id: number; x: number; y: number; time: number; moved: boolean } | null = null;
  let speed = 0;
  let snapTimer = 0;
  let lastWheel = 0;
  let wheelStart = 0;

  function stopGesture() {
    window.clearTimeout(snapTimer);
    if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
    drag = null;
    speed = 0;
    motion.directed = false;
    lastWheel = 0;
    canvas.style.cursor = "grab";
    events.clearHover();
  }

  function down(event: PointerEvent) {
    if (!events.enabled() || !event.isPrimary || event.button !== 0) return;
    stopGesture();
    target = motion.position;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, moved: false };
  }

  function move(event: PointerEvent) {
    if (!events.enabled()) return;
    if (!drag) {
      if (event.pointerType !== "touch") events.hover(event.clientX, event.clientY);
      return;
    }
    if (drag.id !== event.pointerId) return;
    const dx = drag.x - event.clientX;
    const dy = drag.y - event.clientY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    canvas.style.cursor = "grabbing";
    const delta = dx / stride;
    speed = MathUtils.lerp(speed, delta / Math.max(8, event.timeStamp - drag.time), 0.55);
    target += delta;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
    events.invalidate();
  }

  function up(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const click = !drag.moved && event.type === "pointerup";
    const momentum = event.timeStamp - drag.time < 85 && event.type === "pointerup" ? speed : 0;
    target = Math.round(target + MathUtils.clamp(momentum * 160, -1.6, 1.6));
    stopGesture();
    if (click) events.pick(event.clientX, event.clientY);
    events.invalidate();
  }

  function wheel(event: WheelEvent) {
    if (!events.enabled() || event.ctrlKey || event.metaKey || drag) return;
    event.preventDefault();
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;
    const pixels = delta * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? stride : 1);
    const now = performance.now();
    motion.directed = false;
    if (!lastWheel || now - lastWheel > 145) wheelStart = target;
    lastWheel = now;
    events.clearHover();
    target += MathUtils.clamp(pixels / 180, -1, 1);
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(() => {
      const distance = target - wheelStart;
      target = Math.abs(distance) > 0.12 && Math.abs(distance) < 0.5
        ? wheelStart + Math.sign(distance)
        : Math.round(target);
      lastWheel = 0;
      events.invalidate();
    }, 130);
    events.invalidate();
  }

  const motion = {
    position: 0,
    directed: false,
    velocity: 0,
    setStride(pixels: number) {
      stride = Math.max(1, pixels);
    },
    reset(index: number) {
      stopGesture();
      target = motion.position = index;
      motion.velocity = 0;
    },
    goTo(index: number, count: number) {
      stopGesture();
      target = index + count * Math.round((target - index) / count);
      motion.directed = true;
      events.invalidate();
    },
    tick(dt: number) {
      const last = motion.position;
      // Settle in ~320ms on non-drag transitions to match --t-carousel.
      motion.position = MathUtils.lerp(last, target, 1 - Math.exp(-(drag ? 27 : 14) * dt));
      if (Math.abs(motion.position - target) < 0.0005) {
        motion.position = target;
        motion.directed = false;
      }
      const instantaneous = MathUtils.clamp((motion.position - last) / (dt * 6), -1, 1);
      motion.velocity = MathUtils.lerp(motion.velocity, instantaneous, 1 - Math.exp(-13 * dt));
      if (Math.abs(motion.velocity) < 0.001) motion.velocity = 0;
      return motion.position !== target || motion.velocity !== 0;
    },
    dispose() {
      stopGesture();
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("pointerleave", events.clearHover);
    },
  };

  canvas.addEventListener("wheel", wheel, { passive: false });
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("pointerleave", events.clearHover);
  return motion;
}
