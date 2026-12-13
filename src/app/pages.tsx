import { useState } from "react";
import { Link } from "react-router";
import { BarChart3, Check, ChevronRight, Search } from "lucide-react";
import { algorithms } from "../features/algorithms/engine";
import { usePreferences } from "../stores/preferences";
export function Library() {
  const [query, setQuery] = useState("");
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">EXPLORE & UNDERSTAND</div>
          <h1>Algorithm library</h1>
          <p>Your next breakthrough starts with one algorithm.</p>
        </div>
      </div>
      <div className="library-search">
        <Search size={18} />
        <input
          aria-label="Search algorithms"
          placeholder="Search algorithms…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="library-grid">
        {algorithms
          .filter((a) => a.toLowerCase().includes(query.toLowerCase()))
          .map((a) => (
            <Link
              to={`/?algorithm=${encodeURIComponent(a)}`}
              className="panel library-card"
              key={a}
            >
              <BarChart3 />
              <span className="small-tag">
                {a.includes("Search") ? "SEARCHING" : "SORTING"}
              </span>
              <h2>{a}</h2>
              <p>Explore each comparison and understand the core idea.</p>
              <span className="text-link">
                Open workspace <ChevronRight size={16} />
              </span>
            </Link>
          ))}
      </div>
      {!algorithms.some((a) =>
        a.toLowerCase().includes(query.toLowerCase()),
      ) && <p>No algorithms match your search.</p>}
    </>
  );
}
export function Roadmap() {
  const completed = usePreferences((s) => s.completed);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">A LITTLE PROGRESS, EVERY DAY</div>
          <h1>Your learning path</h1>
          <p>Build intuition first. Then build interview confidence.</p>
        </div>
      </div>
      <div className="panel roadmap">
        <h2>
          {completed.length} of {algorithms.length} algorithms explored
        </h2>
        <progress
          aria-label="Algorithms explored"
          max={algorithms.length}
          value={completed.length}
        />
        {algorithms.map((a, i) => (
          <Link to={`/?algorithm=${encodeURIComponent(a)}`} key={a}>
            <span className={completed.includes(a) ? "done" : "number"}>
              {completed.includes(a) ? <Check size={18} /> : i + 1}
            </span>
            <div>
              <h3>{a}</h3>
              <p>
                {completed.includes(a)
                  ? "Visualization completed"
                  : "Play a visualization to completion to mark it explored."}
              </p>
            </div>
            <ChevronRight />
          </Link>
        ))}
      </div>
    </>
  );
}
export function Guide() {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">PLACEMENT PREP</div>
          <h1>From intuition to interview.</h1>
          <p>
            A repeatable workflow for explaining your solution and your project.
          </p>
        </div>
      </div>
      <section className="panel guide">
        <h2>Your problem-solving workflow</h2>
        {[
          "Clarify the inputs, constraints, and expected output.",
          "Work through a small example and explain a brute-force approach.",
          "State the invariant and choose an appropriate data structure.",
          "Implement, dry-run edge cases, and discuss time and space tradeoffs.",
        ].map((s, i) => (
          <p key={s}>
            <b>0{i + 1}</b>
            {s}
          </p>
        ))}
        <h2>Explain AlgoVision’s architecture</h2>
        <p>
          Pure TypeScript algorithms generate immutable frames. React renders
          the selected frame; local state controls playback. Zustand persists
          learning progress. React Router separates the workspace, library,
          roadmap, and interview guide. Reusable shadcn-style UI primitives keep
          interactions consistent.
        </p>
        <h2>Discuss the engineering tradeoff</h2>
        <p>
          Precomputed frames make reverse stepping deterministic and easy to
          test, but use additional memory. Input is limited to 24 elements;
          larger datasets would benefit from generators, checkpoints, or a Web
          Worker. The displayed space complexity describes the algorithm, not
          the visualization’s stored trace.
        </p>
      </section>
    </>
  );
}
