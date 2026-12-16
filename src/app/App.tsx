import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router";
import { BookOpen, Eye, EyeOff, Menu, Moon, Play, Sun, X } from "lucide-react";
import { motion, MotionConfig } from "@motion-runtime";
import {
  AppearanceProvider,
  useAppearance,
  useVisualPreferences,
} from "../lib/appearance";
import Workspace from "../features/algorithms/Workspace";
import Practice from "../features/practice/Practice";
import Dashboard, { LearningRoadmap } from "../features/practice/Dashboard";
import ComparisonStudio from "../features/comparison/Studio";
import RecursionLab from "../features/recursion/Lab";
import NetworkLab from "../features/networks/Lab";
import Lab from "../features/structures/Lab";
import Home from "../features/home/Home";
import { Library, Guide } from "./pages";
function Brand() {
  return (
    <Link className="brand" to="/" aria-label="AlgoVision home">
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>
        algo<span>vision</span>
        <span className="brand-period">.</span>
      </span>
    </Link>
  );
}
function HomeRoute() {
  const [params] = useSearchParams();
  return params.has("algorithm") ? (
    <Navigate replace to={`/visualizer?${params.toString()}`} />
  ) : (
    <Home />
  );
}
function SiteApp() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { dark, reduceMotion } = useVisualPreferences();
  const { setTheme, effects, toggleEffects } = useAppearance();
  useEffect(() => {
    setMenuOpen(false);
    document.documentElement.scrollTop = 0;
    const titles: Record<string, string> = {
      "/": "See algorithms differently",
      "/visualizer": "Algorithm playground",
      "/networks": "Trees and Graphs Lab",
      "/recursion": "Recursion and DP Lab",
      "/compare": "Algorithm Comparison Studio",
      "/practice": "Practice Zone",
      "/dashboard": "Your progress",
      "/library": "Algorithm library",
      "/roadmap": "Your learning path",
      "/guide": "Interview studio",
    };
    document.title = `${titles[location.pathname] ?? "Page not found"} — AlgoVision`;
  }, [location.pathname]);
  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
      <div className="app-shell">
        <a
          className="skip-link"
          href="#main-content"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById("main-content")?.focus();
          }}
        >
          Skip to content
        </a>
        <header className="site-header">
          <div className="header-inner">
            <Brand />
            <nav
              id="primary-navigation"
              className={`primary-navigation ${menuOpen ? "is-open" : ""}`}
              aria-label="Main navigation"
            >
              <NavLink to="/" end>
                Overview
              </NavLink>
              <NavLink to="/visualizer">Playground</NavLink>
              <NavLink to="/practice">Practice</NavLink>
              <NavLink to="/dashboard">Progress</NavLink>
              <NavLink to="/compare">Compare</NavLink>
              <NavLink to="/recursion">Recursion & DP</NavLink>
              <NavLink to="/networks">Trees & Graphs</NavLink>
              <NavLink to="/structures">Structures</NavLink>
              <NavLink to="/library">Library</NavLink>
              <NavLink to="/roadmap">Learning path</NavLink>
              <NavLink to="/guide">Interview prep</NavLink>
            </nav>
            <div className="header-tools">
              <button
                className="icon-button effects-toggle"
                aria-label={
                  effects
                    ? "Turn decorative motion off"
                    : "Turn decorative motion on"
                }
                aria-pressed={effects}
                onClick={toggleEffects}
              >
                {effects ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
              <button
                className="icon-button theme-toggle"
                aria-label={
                  dark ? "Switch to light theme" : "Switch to dark theme"
                }
                aria-pressed={dark}
                onClick={() => setTheme(dark ? "light" : "dark")}
              >
                {dark ? <Sun size={19} /> : <Moon size={19} />}
              </button>
              <Link to="/visualizer" className="header-cta">
                Let’s explore <Play size={12} fill="currentColor" />
              </Link>
              <button
                className="icon-button menu-toggle"
                aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={menuOpen}
                aria-controls="primary-navigation"
                onClick={() => setMenuOpen((p) => !p)}
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          <motion.div
            key={location.pathname}
            className={
              location.pathname === "/"
                ? "route-content"
                : `route-content studio-page section-width ${location.pathname === "/visualizer" ? "playground-page" : ""}`
            }
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.32 }}
          >
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/visualizer" element={<Workspace />} />
              <Route path="/compare" element={<ComparisonStudio />} />
              <Route path="/recursion" element={<RecursionLab />} />
              <Route path="/networks" element={<NetworkLab />} />
              <Route path="/structures" element={<Lab />} />
              <Route path="/library" element={<Library />} />
              <Route path="/roadmap" element={<LearningRoadmap />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/guide" element={<Guide />} />
              <Route
                path="*"
                element={
                  <section className="not-found">
                    <span className="eyebrow">A SMALL DETOUR</span>
                    <h1>
                      Let’s get you back
                      <br />
                      to the good stuff.
                    </h1>
                    <p>This page doesn’t exist. Your next idea still does.</p>
                    <Link className="button primary" to="/visualizer">
                      Open the playground
                    </Link>
                  </section>
                }
              />
            </Routes>
          </motion.div>
        </main>
        <footer className="site-footer section-width">
          <div className="footer-top">
            <div>
              <Brand />
              <p>
                A different way to see.
                <br />A better way to understand.
              </p>
            </div>
            <div className="footer-links">
              <div>
                <span>THE STUDIO</span>
                <Link to="/visualizer">Algorithm playground</Link>
                <Link to="/library">Explore algorithms</Link>
              </div>
              <div>
                <span>YOUR NEXT STEP</span>
                <Link to="/roadmap">Your learning path</Link>
                <Link to="/guide">Interview preparation</Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>Made for curious minds.</span>
            <span>
              <BookOpen size={14} /> Learn a little. Understand a lot.
            </span>
            <span>© {new Date().getFullYear()} AlgoVision</span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
export default function App() {
  return (
    <AppearanceProvider>
      <SiteApp />
    </AppearanceProvider>
  );
}
