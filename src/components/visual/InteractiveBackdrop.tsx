import { useEffect, useRef } from "react";
import { useVisualPreferences } from "../../lib/appearance";
/** Decorative pointer parallax updates CSS variables once per frame, never React state. */
export function InteractiveBackdrop() {
  const host = useRef<HTMLDivElement>(null);
  const { reduceMotion } = useVisualPreferences();
  useEffect(() => {
    const node = host.current,
      parent = node?.parentElement;
    if (!node || !parent) return;
    let frame: number | null = null,
      visible = typeof IntersectionObserver === "undefined",
      latest = { x: 0, y: 0 };
    const active = () => {
      node.dataset.active = String(
        visible && !document.hidden && !reduceMotion,
      );
    };
    const reset = () => {
      latest = { x: 0, y: 0 };
      node.style.setProperty("--ambient-x", "0px");
      node.style.setProperty("--ambient-y", "0px");
    };
    active();
    if (reduceMotion) {
      reset();
      return;
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver((entries) => {
            visible = Boolean(entries[0]?.isIntersecting);
            active();
          });
    observer?.observe(node);
    const paint = () => {
      frame = null;
      if (!visible || document.hidden) return;
      node.style.setProperty("--ambient-x", `${latest.x}px`);
      node.style.setProperty("--ambient-y", `${latest.y}px`);
    };
    const move = (event: PointerEvent) => {
      if (!visible || document.hidden) return;
      const box = node.getBoundingClientRect();
      if (!box.width || !box.height) return;
      latest = {
        x:
          (Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) -
            0.5) *
          52,
        y:
          (Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)) -
            0.5) *
          38,
      };
      if (frame === null) frame = requestAnimationFrame(paint);
    };
    const fine =
      typeof matchMedia === "function" && matchMedia("(pointer: fine)").matches;
    if (fine) {
      parent.addEventListener("pointermove", move, { passive: true });
      parent.addEventListener("pointerleave", reset);
    }
    document.addEventListener("visibilitychange", active);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer?.disconnect();
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", active);
      node.dataset.active = "false";
      reset();
    };
  }, [reduceMotion]);
  return (
    <div
      ref={host}
      className="interactive-backdrop"
      aria-hidden="true"
      data-active="false"
    >
      <div className="ambient-orb ambient-violet" />
      <div className="ambient-orb ambient-mint" />
      <div className="ambient-grid" />
      <svg className="ambient-constellation" viewBox="0 0 1000 650" fill="none">
        <path
          d="M610 75L780 140L690 290L900 370L785 520M210 190L340 260L180 430"
          stroke="currentColor"
          strokeDasharray="3 8"
        />
        {[
          [610, 75],
          [780, 140],
          [690, 290],
          [900, 370],
          [785, 520],
          [210, 190],
          [340, 260],
          [180, 430],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 5 : 3} fill="currentColor" />
        ))}
      </svg>
    </div>
  );
}
