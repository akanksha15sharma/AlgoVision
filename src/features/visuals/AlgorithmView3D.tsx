import { Suspense, lazy, useRef, useState } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { Frame } from "../algorithms/engine";
import { useVisualPreferences } from "../../lib/appearance";
import { useSceneAvailability } from "./useSceneAvailability";
import { RendererBoundary } from "./RendererBoundary";
import Fallback from "./fallback/PlaygroundScene";
import { barState } from "./barState";
const Scene = lazy(() => import("@playground-renderer"));
export function AlgorithmView3D({
  frame,
  speed,
}: {
  frame: Frame;
  speed: number;
}) {
  const { dark, reduceMotion } = useVisualPreferences(),
    host = useRef<HTMLDivElement>(null),
    drag = useRef<number | null>(null);
  const { active, webgl, fail } = useSceneAvailability(host, reduceMotion);
  const [yaw, setYaw] = useState(-0.25),
    [zoom, setZoom] = useState(1);
  const props = {
    frame,
    dark,
    reduceMotion,
    active,
    yaw,
    zoom,
    duration: Math.min(0.36, (0.65 / speed) * 0.75),
    onContextLost: fail,
  };
  const fallback = <Fallback {...props} />;
  return (
    <div className="algorithm-3d" ref={host}>
      <div
        className="algorithm-3d-stage"
        role="img"
        aria-label={`3D array: ${frame.values.join(", ")}. ${frame.message}`}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const delta = (e.clientX - drag.current) / 130;
          drag.current = e.clientX;
          setYaw((y) => Math.max(-Math.PI, Math.min(Math.PI, y + delta)));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <div className="playground-aura" />
        {active && webgl && !reduceMotion ? (
          <RendererBoundary fallback={fallback} onFailure={fail}>
            <Suspense fallback={fallback}>
              <Scene {...props} />
            </Suspense>
          </RendererBoundary>
        ) : (
          fallback
        )}
        <span className="scene-view-label">
          {reduceMotion
            ? "Reduced motion"
            : webgl
              ? "Interactive 3D"
              : "Dimensional preview"}
        </span>
      </div>
      <div className="camera-controls">
        <label>
          Rotate
          <input
            aria-label="Camera rotation"
            type="range"
            min={-Math.PI}
            max={Math.PI}
            step="0.01"
            value={yaw}
            onChange={(e) => setYaw(Number(e.target.value))}
          />
        </label>
        <button
          className="icon-button"
          aria-label="Zoom out"
          disabled={zoom <= 0.65}
          onClick={() => setZoom((z) => Math.max(0.65, z - 0.15))}
        >
          <ZoomOut size={17} />
        </button>
        <label className="zoom-control">
          <span className="sr-only">Camera zoom</span>
          <input
            aria-label="Camera zoom"
            type="range"
            min="0.65"
            max="1.75"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
          <output>{Math.round(zoom * 100)}%</output>
        </label>
        <button
          className="icon-button"
          aria-label="Zoom in"
          disabled={zoom >= 1.75}
          onClick={() => setZoom((z) => Math.min(1.75, z + 0.15))}
        >
          <ZoomIn size={17} />
        </button>
        <button
          className="icon-button"
          aria-label="Reset camera"
          onClick={() => {
            setYaw(-0.25);
            setZoom(1);
          }}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <div className="array-readout" aria-label="Array values and indices">
        {frame.values.map((v, i) => (
          <span
            key={frame.ids[i]}
            className={barState(frame, i)}
            title={`Index ${i}: ${v}`}
          >
            <b>{v}</b>
            <small>{i}</small>
          </span>
        ))}
      </div>
    </div>
  );
}
