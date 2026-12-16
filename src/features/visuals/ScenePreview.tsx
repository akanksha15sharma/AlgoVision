import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { generateFrames } from "../algorithms/engine";
import { usePlayback } from "../algorithms/usePlayback";
import { useVisualPreferences } from "../../lib/appearance";
import Fallback from "./fallback/AlgorithmScene";
const Scene = lazy(() => import("@scene-renderer"));
const demoFrames = generateFrames([64, 34, 78, 25, 52, 42], "Bubble Sort");
class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function ScenePreview() {
  const { dark, reduceMotion } = useVisualPreferences();
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageActive, setPageActive] = useState(() => !document.hidden);
  const [webgl, setWebgl] = useState(false);
  const [yaw, setYaw] = useState(0);
  const checkedWebgl = useRef(false);
  const handleRendererFailure = useCallback(() => setWebgl(false), []);
  const drag = useRef<number | null>(null);
  const { step, playing, setStep, setPlaying } = usePlayback(demoFrames, 2);
  const frame = demoFrames[step];
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0].isIntersecting),
      { rootMargin: "80px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const update = () => setPageActive(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (
      !visible ||
      !pageActive ||
      reduceMotion ||
      checkedWebgl.current ||
      typeof WebGL2RenderingContext === "undefined"
    )
      return;
    checkedWebgl.current = true;
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2");
      setWebgl(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setWebgl(false);
    }
  }, [visible, pageActive, reduceMotion]);
  const active = visible && pageActive;
  useEffect(() => {
    if (!active || reduceMotion) setPlaying(false);
  }, [active, reduceMotion, setPlaying]);
  const props = {
    frame,
    dark,
    reduceMotion,
    active,
    yaw,
    onContextLost: handleRendererFailure,
  };
  const fallback = <Fallback {...props} />;
  return (
    <div className="sculpture" data-active={active} ref={host}>
      <div className="sculpture-caption">
        <span className="live-mark" /> THE SORTING STUDIO{" "}
        <span>EXPERIMENT 01</span>
      </div>
      <div
        className="sculpture-stage"
        role="img"
        aria-label={`Three-dimensional Bubble Sort illustration. ${frame.message}`}
        onPointerDown={(e) => {
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) {
            const delta = (e.clientX - drag.current) / 180;
            setYaw((y) => Math.max(-1, Math.min(1, y + delta)));
            drag.current = e.clientX;
          }
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div className="scene-halo" />
        {active && webgl && !reduceMotion ? (
          <SceneBoundary fallback={fallback} onFailure={handleRendererFailure}>
            <Suspense fallback={fallback}>
              <Scene {...props} />
            </Suspense>
          </SceneBoundary>
        ) : (
          fallback
        )}
        <div className="floating-note note-comparison">
          <span className="tiny-icon">
            {step === demoFrames.length - 1 ? "✓" : "↔"}
          </span>
          <div>
            {step === 0
              ? "A little out of order."
              : step === demoFrames.length - 1
                ? "Everything in its place."
                : "One comparison closer."}
            <small>
              {frame.active.length
                ? `Comparing ${frame.values[frame.active[0]]} & ${frame.values[frame.active[1]]}`
                : "Small steps. Clear understanding."}
            </small>
          </div>
        </div>
        <div className="floating-note note-complexity">
          <span>TIME COMPLEXITY</span>
          <strong>O(n²)</strong>
          <small>Bubble Sort · worst case</small>
        </div>
        <div className="scene-coordinate coordinate-x">x</div>
        <div className="scene-coordinate coordinate-y">y</div>
      </div>
      <div className="demo-controls">
        <div>
          <span>Bubble Sort</span>
          <small>Play with the idea.</small>
        </div>
        <button
          className="icon-button"
          aria-label="Reset 3D demonstration"
          onClick={() => {
            setStep(0);
            setPlaying(false);
            setYaw(0);
          }}
        >
          <RotateCcw size={16} />
        </button>
        <button
          className="demo-play"
          aria-label={
            playing ? "Pause 3D demonstration" : "Play 3D demonstration"
          }
          onClick={() => {
            if (step === demoFrames.length - 1) setStep(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button
          className="icon-button"
          aria-label="Step 3D demonstration"
          disabled={step === demoFrames.length - 1}
          onClick={() => {
            setPlaying(false);
            setStep((s) => s + 1);
          }}
        >
          <SkipForward size={17} />
        </button>
      </div>
      <div className="scene-foot">
        <label>
          Rotate the scene
          <input
            type="range"
            min="-1"
            max="1"
            step="0.05"
            value={yaw}
            onChange={(e) => setYaw(Number(e.target.value))}
            aria-label="Rotate 3D illustration"
          />
        </label>
        <span>
          {step} / {demoFrames.length - 1} steps
        </span>
      </div>
    </div>
  );
}
