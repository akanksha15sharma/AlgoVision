import { NavLink, Routes, Route, Link } from "react-router";
import {
  Activity,
  BookOpen,
  ChevronRight,
  Compass,
  GraduationCap,
  Layers,
  Sparkles,
  Target,
} from "lucide-react";
import Workspace from "../features/algorithms/Workspace";
import { Library, Roadmap, Guide } from "./pages";

export default function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Activity size={22} />
          </span>
          Algo<span>Vision</span>
        </Link>
        <div className="sidebar-label">WORKSPACE</div>
        <nav>
          <NavLink to="/" end>
            <Compass size={19} />
            Visualizer<span className="nav-pill">PLAY</span>
          </NavLink>
          <NavLink to="/library">
            <Layers size={19} />
            Algorithm library
          </NavLink>
          <NavLink to="/roadmap">
            <Target size={19} />
            Learning path
          </NavLink>
          <NavLink to="/guide">
            <GraduationCap size={19} />
            Interview prep
          </NavLink>
        </nav>
        <div className="sidebar-tip">
          <div>
            <Sparkles size={18} /> Aha moments await.
          </div>
          <p>The best way to understand an algorithm? Watch it think.</p>
          <Link to="/roadmap">
            Find your learning path <ChevronRight size={15} />
          </Link>
        </div>
        <div className="sidebar-bottom">
          <div className="avatar">AV</div>
          <div>
            Your learning space<small>Stay curious. Keep building.</small>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header>
          <div className="breadcrumb">
            Workspace <ChevronRight size={14} />
            <span>AlgoVision lab</span>
          </div>
          <Link to="/guide">
            <BookOpen size={16} />
            Quick guide
          </Link>
          <span className="version">v1.0</span>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Workspace />} />
            <Route path="/library" element={<Library />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/guide" element={<Guide />} />
            <Route
              path="*"
              element={
                <div className="panel guide">
                  <h1>Page not found</h1>
                  <Link to="/">Return to workspace</Link>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
