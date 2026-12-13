import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  Activity,
  BarChart3,
  BookOpen,
  ChevronDown,
  Code2,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Check,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { algorithms, code, generateFrames, type Algorithm } from "./engine";
import { usePreferences } from "../../stores/preferences";
import { usePlayback } from "./usePlayback";
import { ArrayChart } from "../../components/ArrayChart";
const initial = [64, 34, 25, 12, 82, 47, 58, 19, 73, 42, 91, 31];
export default function Workspace() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("algorithm");
  const algorithm: Algorithm = algorithms.includes(selected as Algorithm)
    ? (selected as Algorithm)
    : "Bubble Sort";
  const setAlgorithm = (value: Algorithm) => setParams({ algorithm: value });
  return (
    <AlgorithmWorkspace
      key={algorithm}
      algorithm={algorithm}
      setAlgorithm={setAlgorithm}
    />
  );
}
function AlgorithmWorkspace({
  algorithm,
  setAlgorithm,
}: {
  algorithm: Algorithm;
  setAlgorithm: (value: Algorithm) => void;
}) {
  const [values, setValues] = useState(initial);
  const [input, setInput] = useState(initial.join(", "));
  const [error, setError] = useState("");
  const [speed, setSpeed] = useState(1);
  const [target, setTarget] = useState(42);
  const [targetInput, setTargetInput] = useState("42");
  const targetError =
    algorithm.includes("Search") &&
    (!/^\d+$/.test(targetInput) ||
      Number(targetInput) < 1 ||
      Number(targetInput) > 100);
  const [tab, setTab] = useState("Overview");
  const markComplete = usePreferences((s) => s.markComplete);
  const frames = useMemo(
    () => generateFrames(values, algorithm, target),
    [values, algorithm, target],
  );
  const { step, playing, setStep, setPlaying } = usePlayback(frames, speed);
  const frame = frames[step];
  useEffect(() => {
    if (step === frames.length - 1 && step > 0) {
      setPlaying(false);
      markComplete(algorithm);
    }
  }, [step, frames.length, algorithm, markComplete, setPlaying]);
  const reset = () => {
    setStep(0);
    setPlaying(false);
  };
  const randomize = () => {
    const next = Array.from(
      { length: values.length },
      () => 10 + Math.floor(Math.random() * 90),
    );
    setValues(next);
    setInput(next.join(", "));
    setError("");
  };
  const apply = () => {
    const parts = input.split(",").map((x) => x.trim());
    const next = parts.map(Number);
    if (
      parts.some((x) => !/^\d+$/.test(x)) ||
      next.length < 3 ||
      next.length > 24 ||
      next.some((x) => !Number.isInteger(x) || x < 1 || x > 100)
    ) {
      setError("Enter 3–24 comma-separated integers between 1 and 100.");
      return;
    }
    setValues(next);
    setError("");
    reset();
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span /> YOUR ALGORITHM PLAYGROUND
          </div>
          <h1>
            Make algorithms <span>click.</span>
          </h1>
          <p>Go beyond the code. See every step, understand every move.</p>
        </div>
        <div className="workspace-badge">
          <span /> Interactive workspace
        </div>
      </div>
      <div className="workspace-grid">
        <section className="panel visualization">
          <div className="panel-heading">
            <div className="heading-icon">
              <BarChart3 size={18} />
            </div>
            <h2>Algorithm visualizer</h2>
            <span className="small-tag">LIVE PREVIEW</span>
          </div>
          <div className="settings-row">
            <label>
              Algorithm
              <div className="select-wrap">
                <select
                  aria-label="Algorithm"
                  value={algorithm}
                  onChange={(e) => setAlgorithm(e.target.value as Algorithm)}
                >
                  {algorithms.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </div>
            </label>
            <div className="complexity-tag">
              {algorithm.includes("Search") ? "Searching" : "Sorting"}
              <span>Beginner friendly</span>
            </div>
          </div>
          <div className="chart-title">
            <span>{algorithm}</span>
            <div className="legend">
              <span>
                <i />
                Unsorted
              </span>
              <span>
                <i className="yellow" />
                Comparing
              </span>
              <span>
                <i className="green" />
                Sorted / found
              </span>
            </div>
          </div>
          <ArrayChart frame={frame} />
          <div className="step-message" aria-live="polite">
            <Lightbulb size={16} />
            <span>{frame.message}</span>
            <small>
              Step {step} / {frames.length - 1}
            </small>
          </div>
          <div className="playback">
            <div className="play-buttons">
              <Button
                variant="ghost"
                aria-label="Reset visualization"
                onClick={reset}
              >
                <RotateCcw size={17} />
              </Button>
              <Button
                variant="ghost"
                aria-label="Previous step"
                disabled={step === 0 || targetError}
                onClick={() => {
                  setPlaying(false);
                  setStep((s) => s - 1);
                }}
              >
                <SkipBack size={18} />
              </Button>
              <Button
                disabled={targetError}
                onClick={() => {
                  if (step === frames.length - 1) setStep(0);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
                {playing ? "Pause" : "Play"}
              </Button>
              <Button
                variant="ghost"
                aria-label="Next step"
                disabled={step === frames.length - 1 || targetError}
                onClick={() => {
                  setPlaying(false);
                  setStep((s) => s + 1);
                }}
              >
                <SkipForward size={18} />
              </Button>
            </div>
            <label className="speed">
              Speed{" "}
              <input
                aria-label="Playback speed"
                type="range"
                min="0.5"
                max="3"
                step="0.5"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              />
              <b>{speed}×</b>
            </label>
          </div>
          <div className="input-section">
            <label htmlFor="array">
              Your array <span>Make it your own</span>
            </label>
            <div className="input-row">
              <input
                id="array"
                value={input}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "array-error array-help" : "array-help"
                }
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && apply()}
              />
              <Button variant="outline" onClick={apply}>
                Apply
              </Button>
              <Button
                variant="outline"
                aria-label="Generate random array"
                onClick={randomize}
              >
                <Shuffle size={16} />
                <span>Randomize</span>
              </Button>
            </div>
            {error && (
              <p id="array-error" role="alert" className="error">
                {error}
              </p>
            )}
            {algorithm.includes("Search") && (
              <label className="target">
                Target{" "}
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={targetInput}
                  aria-invalid={targetError}
                  aria-describedby={targetError ? "target-error" : undefined}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTargetInput(value);
                    setPlaying(false);
                    if (
                      /^\d+$/.test(value) &&
                      Number(value) >= 1 &&
                      Number(value) <= 100
                    )
                      setTarget(Number(value));
                  }}
                />
              </label>
            )}
            {targetError && (
              <p className="error" role="alert" id="target-error">
                Enter a target integer between 1 and 100.
              </p>
            )}
            <small id="array-help">
              Separate values with commas. Between 3 and 24 numbers, from 1 to
              100.
            </small>
          </div>
          <div className="stats">
            <div>
              Comparisons<strong>{frame.comparisons}</strong>
            </div>
            <div>
              Swaps<strong>{frame.swaps}</strong>
            </div>
            <div>
              Array size
              <strong>
                {values.length}
                <small> elements</small>
              </strong>
            </div>
          </div>
        </section>
        <aside className="right-column">
          <section className="panel code-panel">
            <div className="panel-heading">
              <Code2 size={18} />
              <h2>Behind the scenes</h2>
              <span className="language">JavaScript</span>
            </div>
            <div className="code-title">
              <span>
                {algorithm
                  .replaceAll(" ", "")
                  .replace(/^./, (c) => c.toLowerCase())}
                .js
              </span>
              <span className="code-dots">● ● ●</span>
            </div>
            <pre>
              {code[algorithm].map((line, i) => (
                <div key={i} className={frame.line === i ? "active-line" : ""}>
                  <span>{i + 1}</span>
                  <code>{line}</code>
                </div>
              ))}
            </pre>
            <div className="code-foot">
              <span /> Code follows the visualization
            </div>
          </section>
          <section className="panel complexity">
            <div className="panel-heading">
              <Activity size={18} />
              <h2>Complexity at a glance</h2>
            </div>
            <div className="complexity-cells">
              <div>
                <span>Time complexity</span>
                <strong>
                  {algorithm === "Binary Search"
                    ? "O(log n)"
                    : algorithm === "Linear Search"
                      ? "O(n)"
                      : "O(n²)"}
                </strong>
                <small>Worst case</small>
              </div>
              <div>
                <span>Space complexity</span>
                <strong>O(1)</strong>
                <small>Algorithm auxiliary space</small>
              </div>
            </div>
            <p>
              <Lightbulb size={16} />
              {algorithm.includes("Search")
                ? "Search traces show how each candidate is evaluated."
                : "Simple to understand. A great place to start your sorting journey."}
            </p>
          </section>
        </aside>
      </div>
      <section className="panel learn-panel">
        <div className="learn-tabs">
          {["Overview", "How it works", "Interview tips"].map((t) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
          <span>
            <BookOpen size={15} /> A little context goes a long way
          </span>
        </div>
        <div className="learn-content">
          <div>
            <h3>
              {tab === "Overview"
                ? `Meet ${algorithm}`
                : tab === "How it works"
                  ? "One operation at a time"
                  : "Explain it with confidence"}
            </h3>
            <p>
              {tab === "Overview"
                ? algorithm === "Bubble Sort"
                  ? "Bubble Sort repeatedly compares neighboring elements and swaps them if they’re in the wrong order. With each pass, the largest unsorted element “bubbles up” to its correct position."
                  : algorithm === "Selection Sort"
                    ? "Selection Sort finds the smallest remaining element and places it at the beginning of the unsorted region."
                    : algorithm === "Insertion Sort"
                      ? "Insertion Sort grows a sorted prefix, moving each new element left until it reaches the right position."
                      : algorithm === "Binary Search"
                        ? "Binary Search halves a sorted search interval after every comparison. This workspace sorts your input before searching."
                        : "Linear Search checks each element in order until the target is found or the array ends."
                : tab === "How it works"
                  ? "Choose an algorithm and apply an array. Press Play or move one step at a time. Yellow bars identify the current comparison; green bars indicate settled positions or the found target."
                  : "Start with the invariant, walk through a small example, then explain worst-case time and auxiliary space. Discuss duplicates, empty inputs, and when a different algorithm would be a better choice."}
            </p>
          </div>
          <div className="takeaway">
            <div>
              <Sparkles size={16} /> THE KEY IDEA
            </div>
            <p>
              {algorithm === "Binary Search"
                ? "Discard half the candidates each time."
                : algorithm === "Linear Search"
                  ? "Check every candidate until you find a match."
                  : "Small, local decisions build a fully sorted array."}
            </p>
          </div>
        </div>
      </section>
      <div className="bottom-note">
        <span>
          <Check size={14} /> Learn by doing, one step at a time.
        </span>
        <span>Built for curious minds. Ready for your next interview.</span>
      </div>
    </>
  );
}
