import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { PlaygroundProps } from "../PlaygroundProps";
import { barState } from "../barState";
export default function PlaygroundScene({
  frame,
  yaw,
  zoom,
  duration,
  reduceMotion,
}: PlaygroundProps) {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const update = () => {
      const width = node.getBoundingClientRect().width;
      if (width > 0) setWidth(width);
    };
    update();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(update);
      observer.observe(node);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const worldWidth = frame.values.length * 46 + 60,
    scale = Math.min(1.6, (Math.max(width, 100) - 40) / worldWidth) * zoom;
  const bar = (value: number, id: number, index: number, buffer = false) => (
    <div
      key={`${buffer ? "buffer" : "main"}-${id}`}
      className={`fallback-bar ${buffer ? "buffer-bar" : barState(frame, index)}`}
      style={
        {
          height: 16 + value * 1.9,
          transform: `translate3d(${30 + index * 46}px,0,${buffer ? 65 : 0}px)`,
          transitionDuration: reduceMotion ? "0s" : `${duration}s`,
        } as CSSProperties
      }
    >
      <i className="face-front" />
      <i className="face-side" />
      <i className="face-back" />
      <i className="face-top" />
      <span>{value}</span>
    </div>
  );
  return (
    <div className="fallback-playground" ref={host} aria-hidden="true">
      <div
        className="fallback-world"
        style={{
          width: worldWidth,
          transform: `translateX(-50%) rotateX(12deg) rotateY(${yaw}rad) scale(${scale})`,
        }}
      >
        <div className="fallback-floor" />
        {frame.values.map((v, i) => bar(v, frame.ids[i], i))}
        {frame.buffer?.items.map((item, i) =>
          bar(item.value, item.id, frame.buffer!.start + i, true),
        )}
      </div>
    </div>
  );
}
