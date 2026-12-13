import { useState } from "react";
import { Link } from "react-router";
import {
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  Command,
  Compass,
  Focus,
  Layers,
  MousePointer2,
  Play,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Reveal } from "../../components/motion/Reveal";
import { AlgorithmArt } from "../../components/illustrations/AlgorithmArt";
import { InteractiveBackdrop } from "../../components/visual/InteractiveBackdrop";
import { ScenePreview } from "../visuals/ScenePreview";
const questions = [
  [
    "Do I need to know DSA before I start?",
    "No. Start with Bubble Sort, watch a few comparisons, then try your own array. Every algorithm includes a plain-language overview and interview notes.",
  ],
  [
    "Can I control the visualization?",
    "Yes. Play, pause, change the speed, step forward or backward, and reset at any time. Use your own input or generate a fresh array.",
  ],
  [
    "Where is my learning progress saved?",
    "Your completed algorithms are saved in this browser. There is no account or server: your progress stays on your device. Clearing browser data clears that progress.",
  ],
  [
    "Does it work without 3D graphics?",
    "Yes. Every learning tool works independently of the 3D illustration. A lightweight dimensional illustration is shown if WebGL is unavailable, and reduced-motion preferences are respected.",
  ],
];
export default function Home() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="home-page">
      <InteractiveBackdrop />
      <section className="hero section-width">
        <div className="hero-copy">
          <Reveal>
            <div className="eyebrow">
              <span className="eyebrow-line" /> MADE FOR THE WAY YOU THINK
            </div>
            <h1>
              A new dimension
              <br />
              of <span className="gradient-word">understanding.</span>
            </h1>
            <p className="hero-description">
              Algorithms aren’t just lines of code.
              <br className="desktop-break" /> They’re ideas in motion. Come see
              them for yourself.
            </p>
            <div className="hero-actions">
              <Button asChild>
                <Link to="/visualizer">
                  <Play size={16} fill="currentColor" />
                  Enter the playground
                </Link>
              </Button>
              <Link className="quiet-link" to="/library">
                <Layers size={17} />
                Explore the library
              </Link>
            </div>
            <div className="hero-assurance">
              <span>
                <Check size={14} /> No sign-up needed
              </span>
              <span>
                <Check size={14} /> Learn at your own pace
              </span>
            </div>
          </Reveal>
          <div className="hero-side-note">
            <span /> A little curiosity. A lot of clarity.
          </div>
        </div>
        <Reveal className="hero-visual" delay={0.12}>
          <ScenePreview />
        </Reveal>
        <div className="hero-orb" aria-hidden="true" />
      </section>
      <div className="principle-strip section-width">
        <span>
          LESS MEMORIZING.
          <br />
          <strong>MORE MAKING SENSE.</strong>
        </span>
        <div>
          <Focus size={22} />
          <p>
            See the invisible<small>Every comparison, made clear</small>
          </p>
        </div>
        <div>
          <SlidersHorizontal size={22} />
          <p>
            Set your own pace<small>Pause. Rewind. Try again.</small>
          </p>
        </div>
        <div>
          <Code2 size={22} />
          <p>
            Connect it to code<small>Intuition meets implementation</small>
          </p>
        </div>
      </div>
      <section className="section-width discovery-section">
        <Reveal className="section-heading">
          <div>
            <div className="eyebrow">YOUR NEXT “OH, I GET IT.”</div>
            <h2>
              Big ideas.
              <br />
              <span className="muted-heading">Beautifully unpacked.</span>
            </h2>
          </div>
          <p>
            A focused collection of algorithms.
            <br />A different way to understand each one.
          </p>
        </Reveal>
        <div className="topic-grid">
          <Reveal>
            <Link
              to="/library?category=sorting"
              className="topic-card interactive-card"
            >
              <div className="topic-top">
                <span className="category-label">ORDER FROM CHAOS</span>
                <span className="topic-count">06 algorithms</span>
              </div>
              <AlgorithmArt kind="sorting" />
              <div className="topic-copy">
                <h3>Sorting, without the confusion.</h3>
                <p>
                  Watch order emerge, one comparison at a time. Explore all six
                  sorting algorithms, from Bubble to Merge, Quick, and Heap
                  Sort.
                </p>
                <span className="text-link">
                  Explore sorting <Layers size={16} />
                </span>
              </div>
            </Link>
          </Reveal>
          <Reveal delay={0.08}>
            <Link
              to="/library?category=searching"
              className="topic-card interactive-card topic-mint"
            >
              <div className="topic-top">
                <span className="category-label">FIND THE RIGHT THING</span>
                <span className="topic-count">02 algorithms</span>
              </div>
              <AlgorithmArt kind="searching" />
              <div className="topic-copy">
                <h3>The art of finding faster.</h3>
                <p>
                  Check every possibility, or cut the search in half. See the
                  difference for yourself.
                </p>
                <span className="text-link">
                  Explore searching <ScanLine size={17} />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>
      <section className="studio-feature section-width">
        <Reveal className="studio-feature-copy">
          <div className="eyebrow">YOUR PERSONAL ALGORITHM LAB</div>
          <h2>
            Don’t just follow along.
            <br />
            <span>Get your hands on it.</span>
          </h2>
          <p>
            The best questions start with “what if?” Change the input. Slow
            things down. Find the exact moment it makes sense.
          </p>
          <ul className="feature-checks">
            <li>
              <MousePointer2 size={18} />
              <span>
                Your input. Your experiment.
                <small>Make an array, then see what happens.</small>
              </span>
            </li>
            <li>
              <Command size={18} />
              <span>
                Every step has a story.
                <small>Code, comparisons, and context move together.</small>
              </span>
            </li>
            <li>
              <ShieldCheck size={18} />
              <span>
                A space to try things.
                <small>No scores. No pressure. Just understanding.</small>
              </span>
            </li>
          </ul>
          <Button asChild variant="outline">
            <Link to="/visualizer">
              Open the visualizer <SlidersHorizontal size={16} />
            </Link>
          </Button>
        </Reveal>
        <Reveal className="studio-window-reveal" delay={0.1}>
          <div className="studio-window">
            <div className="window-title">
              <span className="window-dots">
                <i />
                <i />
                <i />
              </span>
              <span>the moment it clicks.js</span>
              <Code2 size={16} />
            </div>
            <div className="mini-code">
              <span className="code-comment">
                // A small swap. A clearer picture.
              </span>
              <span>
                <em>if</em> (arr[j] &gt; arr[j + 1]) {"{"}
              </span>
              <span className="code-indent">swap(arr, j, j + 1);</span>
              <span>{"}"}</span>
            </div>
            <div className="mini-array">
              {[12, 25, 34, 64, 42].map((v, i) => (
                <div
                  key={v}
                  className={
                    i === 3
                      ? "mini-value comparing"
                      : i === 4
                        ? "mini-value next"
                        : "mini-value"
                  }
                >
                  <span>{v}</span>
                  <small>{i}</small>
                </div>
              ))}
            </div>
            <div className="mini-explanation">
              <Sparkles size={18} />
              <p>
                64 is greater than 42.
                <br />
                <strong>Let’s switch their places.</strong>
              </p>
              <span>ONE STEP CLOSER</span>
            </div>
            <div className="studio-float">
              <Check size={16} />
              <span>That’s the idea.</span>
            </div>
          </div>
        </Reveal>
      </section>
      <section className="section-width learning-section">
        <Reveal className="section-heading">
          <div>
            <div className="eyebrow">SMALL STEPS. LASTING UNDERSTANDING.</div>
            <h2>
              A good place to start.
              <br />
              <span className="muted-heading">A clear path forward.</span>
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link to="/roadmap">
              <Compass size={17} />
              Find your learning path
            </Link>
          </Button>
        </Reveal>
        <div className="learning-grid">
          {[
            {
              icon: Compass,
              title: "Start with curiosity.",
              text: "Pick a familiar idea. Try Bubble Sort and see how a few simple rules create order.",
              link: "/visualizer?algorithm=Bubble%20Sort",
              label: "Try your first algorithm",
              art: "sorting" as const,
            },
            {
              icon: BookOpen,
              title: "Build your intuition.",
              text: "Connect what you see to what you read. Explore the code, the patterns, and the tradeoffs.",
              link: "/library",
              label: "Keep exploring",
              art: "code" as const,
            },
            {
              icon: Target,
              title: "Explain it with confidence.",
              text: "Take your understanding into the interview. Practice the why, not just the how.",
              link: "/guide",
              label: "Get interview ready",
              art: "path" as const,
            },
          ].map(({ icon: Icon, ...item }, i) => (
            <Reveal key={item.title} delay={i * 0.07}>
              <Link className="learning-card interactive-card" to={item.link}>
                <div className="learning-icon">
                  <Icon size={20} />
                </div>
                <AlgorithmArt kind={item.art} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span className="text-link">
                  {item.label}
                  <span>↗</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="question-section section-width">
        <Reveal>
          <div className="eyebrow">A FEW THINGS YOU MIGHT BE WONDERING</div>
          <h2>Before you dive in.</h2>
          <p>Made to be simple from the very first click.</p>
        </Reveal>
        <div className="faq-list">
          {questions.map(([q, a], i) => (
            <div key={q} className={`faq-item ${open === i ? "is-open" : ""}`}>
              <h3>
                <button
                  aria-expanded={open === i}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  {q}
                  <ChevronDown size={18} />
                </button>
              </h3>
              <div id={`faq-${i}`} hidden={open !== i}>
                <p>{a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <Reveal className="section-width">
        <section className="closing-section">
          <div className="closing-orbit" aria-hidden="true" />
          <div className="eyebrow">YOUR NEXT AHA MOMENT IS WAITING</div>
          <h2>
            Let’s make it <span>click.</span>
          </h2>
          <p>One algorithm. One small experiment. A whole new perspective.</p>
          <Button asChild>
            <Link to="/visualizer">
              <Play size={16} fill="currentColor" />
              Start exploring
            </Link>
          </Button>
          <span className="closing-note">
            Just you, your curiosity, and a little clarity.
          </span>
        </section>
      </Reveal>
    </div>
  );
}
