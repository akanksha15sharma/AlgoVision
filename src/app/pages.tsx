import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Layers,
  Play,
  Search,
  Target,
} from "lucide-react";
import { algorithms, type Algorithm } from "../features/algorithms/engine";
import { usePreferences } from "../stores/preferences";
import { AlgorithmArt } from "../components/illustrations/AlgorithmArt";
import { Reveal } from "../components/motion/Reveal";
import { Button } from "../components/ui/button";
const notes: Record<Algorithm, { idea: string; time: string; tag: string }> = {
  "Bubble Sort": {
    idea: "Compare neighbors. Swap when needed. Watch the largest values find their place.",
    time: "O(n²)",
    tag: "A great first step",
  },
  "Selection Sort": {
    idea: "Find the smallest. Put it first. Repeat until everything falls into place.",
    time: "O(n²)",
    tag: "Find the pattern",
  },
  "Insertion Sort": {
    idea: "Build a sorted sequence, one thoughtfully placed element at a time.",
    time: "O(n²)",
    tag: "Build your intuition",
  },
  "Linear Search": {
    idea: "Sometimes the clearest path is checking each possibility, one by one.",
    time: "O(n)",
    tag: "Start with the basics",
  },
  "Binary Search": {
    idea: "A sorted array. A middle point. Half as many possibilities after every step.",
    time: "O(log n)",
    tag: "Think a little smarter",
  },
};
export function Library() {
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();
  const category =
    params.get("category") === "sorting"
      ? "sorting"
      : params.get("category") === "searching"
        ? "searching"
        : "all";
  const visible = algorithms.filter(
    (a) =>
      a.toLowerCase().includes(query.toLowerCase()) &&
      (category === "all" ||
        (category === "sorting" ? a.includes("Sort") : a.includes("Search"))),
  );
  return (
    <>
      <div className="page-heading">
        <Reveal>
          <div className="eyebrow">THE ALGORITHM COLLECTION</div>
          <h1>
            A little exploration.
            <br />
            <span>A lot of understanding.</span>
          </h1>
          <p>Five ideas worth getting to know. Pick one and make it yours.</p>
        </Reveal>
        <span className="page-icon">
          <Layers size={32} />
        </span>
      </div>
      <div className="library-toolbar">
        <div
          className="category-filters"
          role="group"
          aria-label="Algorithm category"
        >
          {["all", "sorting", "searching"].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              className={category === c ? "active" : ""}
              onClick={() => setParams(c === "all" ? {} : { category: c })}
            >
              {c === "all"
                ? "All algorithms"
                : c === "sorting"
                  ? "Sorting"
                  : "Searching"}
              <span>{c === "all" ? 5 : c === "sorting" ? 3 : 2}</span>
            </button>
          ))}
        </div>
        <div className="library-search">
          <Search size={18} />
          <input
            aria-label="Search algorithms"
            placeholder="Find an algorithm…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="collection-caption">
        <span>
          {visible.length} {visible.length === 1 ? "idea" : "ideas"} to explore
        </span>
        <span>BEGINNER FRIENDLY · INTERACTIVE BY DESIGN</span>
      </div>
      <div className="library-grid">
        {visible.map((a, i) => (
          <Reveal key={a} delay={i * 0.04}>
            <Link
              to={`/visualizer?algorithm=${encodeURIComponent(a)}`}
              className={`library-card interactive-card ${a.includes("Search") ? "search-card" : ""}`}
            >
              <div className="card-art">
                <span className="category-label">
                  {a.includes("Search") ? "SEARCHING" : "SORTING"}
                </span>
                <AlgorithmArt
                  kind={a.includes("Search") ? "searching" : "sorting"}
                />
                <span className="art-index">
                  {String(algorithms.indexOf(a) + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="library-card-content">
                <div className="card-kicker">{notes[a].tag}</div>
                <h2>{a}</h2>
                <p>{notes[a].idea}</p>
                <div className="card-meta">
                  <span>
                    <Code2 size={14} />
                    {notes[a].time} time
                  </span>
                  <span>O(1) space</span>
                </div>
                <span className="text-link">
                  Explore the idea <Play size={14} />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      {!visible.length && (
        <div className="empty-state">
          <Search size={32} />
          <h2>No algorithms found.</h2>
          <p>Try another name, or explore a different category.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setParams({});
            }}
          >
            Show all algorithms
          </Button>
        </div>
      )}
      <Reveal className="library-callout">
        <Compass size={26} />
        <div>
          <h3>A little direction goes a long way.</h3>
          <p>
            Not sure where to begin? Your learning path has a good first step.
          </p>
        </div>
        <Link to="/roadmap" className="button outline">
          Find your path
        </Link>
      </Reveal>
    </>
  );
}
export function Roadmap() {
  const completed = usePreferences((s) => s.completed);
  return (
    <>
      <div className="page-heading">
        <Reveal>
          <div className="eyebrow">YOUR OWN PACE. YOUR OWN PROGRESS.</div>
          <h1>
            Small steps.
            <br />
            <span>Stronger foundations.</span>
          </h1>
          <p>
            You don’t have to understand everything today. Just the next idea.
          </p>
        </Reveal>
        <span className="page-icon">
          <Compass size={32} />
        </span>
      </div>
      <Reveal className="path-summary">
        <div>
          <span className="category-label">
            A LITTLE FURTHER THAN YESTERDAY
          </span>
          <h2>
            {completed.length} of {algorithms.length} algorithms explored
          </h2>
          <p>
            {completed.length === 0
              ? "Your first aha moment is a click away."
              : completed.length === 5
                ? "You’ve explored every idea in this collection. Revisit one and notice something new."
                : "Look at you, connecting the dots. Keep that curiosity going."}
          </p>
          <progress
            aria-label="Algorithms explored"
            max={algorithms.length}
            value={completed.length}
          />
          <span className="progress-caption">
            {Math.round((completed.length / algorithms.length) * 100)}% explored
            · Saved on this device
          </span>
        </div>
        <AlgorithmArt kind="path" />
      </Reveal>
      <div className="path-heading">
        <h2>The foundations path</h2>
        <span>START HERE. GO ANYWHERE.</span>
      </div>
      <div className="path-list">
        {algorithms.map((a, i) => (
          <Reveal key={a} delay={i * 0.04}>
            <Link
              className={`path-step interactive-card ${completed.includes(a) ? "completed" : ""}`}
              to={`/visualizer?algorithm=${encodeURIComponent(a)}`}
            >
              <span className="path-step-number">
                {completed.includes(a) ? (
                  <Check size={22} />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </span>
              <div className="path-step-copy">
                <span>
                  {a.includes("Sort")
                    ? "CREATE A LITTLE ORDER"
                    : "FIND A LITTLE CLARITY"}
                </span>
                <h3>{a}</h3>
                <p>{notes[a].idea}</p>
              </div>
              <span
                className={`path-status ${completed.includes(a) ? "is-complete" : ""}`}
              >
                {completed.includes(a) ? (
                  <>
                    <CheckCircle2 size={15} /> Explored
                  </>
                ) : (
                  <>
                    <Play size={14} /> Explore
                  </>
                )}
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
      <div className="path-finish">
        <Target size={25} />
        <div>
          <h3>Understanding is only the beginning.</h3>
          <p>
            Turn what you’ve learned into something you can explain with
            confidence.
          </p>
        </div>
        <Link className="button outline" to="/guide">
          Visit interview prep
        </Link>
      </div>
    </>
  );
}
export function Guide() {
  return (
    <>
      <div className="page-heading">
        <Reveal>
          <div className="eyebrow">THE INTERVIEW STUDIO</div>
          <h1>
            Know the idea.
            <br />
            <span>Own the conversation.</span>
          </h1>
          <p>You’ve seen it work. Now make your thinking just as clear.</p>
        </Reveal>
        <span className="page-icon">
          <Target size={32} />
        </span>
      </div>
      <Reveal className="interview-banner">
        <div>
          <span className="category-label">THINK OUT LOUD</span>
          <h2>
            A good answer starts
            <br />
            with a better question.
          </h2>
          <p>
            Before you write a line of code, understand the problem. The
            interviewer wants to see how you think, not just what you remember.
          </p>
        </div>
        <AlgorithmArt kind="code" />
      </Reveal>
      <div className="section-heading compact">
        <h2>A workflow you can trust.</h2>
        <span className="eyebrow">FOUR HABITS TO TAKE WITH YOU</span>
      </div>
      <div className="interview-grid">
        {[
          {
            icon: Search,
            title: "Make the problem clear.",
            text: "Ask about inputs, constraints, and the expected result. Walk through one small example before you reach for a solution.",
            prompt: "“Can the array contain duplicates?”",
          },
          {
            icon: Compass,
            title: "Find a starting point.",
            text: "Explain a straightforward approach first. State your invariant, then choose the data structure that serves it.",
            prompt: "“After this pass, the largest value is settled.”",
          },
          {
            icon: Code2,
            title: "Show your thinking.",
            text: "Write the solution in small steps. Dry-run it on a tiny input, then check sorted data, repeated values, and missing targets.",
            prompt: "“Let me trace this with [3, 1, 2].”",
          },
          {
            icon: Target,
            title: "Talk about the tradeoffs.",
            text: "Explain worst-case time and auxiliary space. Mention when a different approach would be a better fit.",
            prompt: "“This is simple, but O(n²) won’t suit large inputs.”",
          },
        ].map(({ icon: Icon, ...s }, i) => (
          <Reveal key={s.title} delay={i * 0.05}>
            <article className="interview-card">
              <div className="interview-card-top">
                <Icon size={22} />
                <span>0{i + 1}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <blockquote>{s.prompt}</blockquote>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal className="project-story">
        <div>
          <div className="eyebrow">MAKE THIS PROJECT PART OF YOUR STORY</div>
          <h2>
            Explain the engineering,
            <br />
            <span className="muted-heading">not just the interface.</span>
          </h2>
          <p>
            “I separated algorithm execution from animation. Pure TypeScript
            functions produce immutable snapshots; React renders one snapshot at
            a time. That makes replay and reverse stepping deterministic.”
          </p>
        </div>
        <div className="story-points">
          <div>
            <Layers size={19} />
            <h3>Clear responsibilities</h3>
            <p>
              The execution engine, playback hook, UI components, and persisted
              progress each have one job.
            </p>
          </div>
          <div>
            <BookOpen size={19} />
            <h3>Thoughtful tradeoffs</h3>
            <p>
              Precomputed frames make small educational examples easy to
              explore. Larger inputs would benefit from checkpoints or a worker.
            </p>
          </div>
          <div>
            <CheckCircle2 size={19} />
            <h3>Evidence, not assumptions</h3>
            <p>
              Correctness, input validation, navigation, and playback are
              covered by automated tests.
            </p>
          </div>
        </div>
      </Reveal>
      <div className="guide-action">
        <span>
          <Play size={18} /> A small dry run is worth a long explanation.
        </span>
        <Link className="button primary" to="/visualizer">
          Practice in the playground
        </Link>
      </div>
    </>
  );
}
