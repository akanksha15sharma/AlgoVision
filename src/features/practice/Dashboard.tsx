import { Link } from 'react-router';
import { Bookmark, Target, CheckCircle2 } from 'lucide-react';
import { InteractiveBackdrop } from '../../components/visual/InteractiveBackdrop';
import { AlgorithmArt } from '../../components/illustrations/AlgorithmArt';
import { Reveal } from '../../components/motion/Reveal';
import { usePreferences } from '../../stores/preferences';
import { questions, questionById, topicNames, roadmap } from './catalog';
import { usePractice, progressStats } from './store';
export default function Dashboard() {
    const state = usePractice(), stats = progressStats(state), explored = usePreferences(s => s.completed), quizAnswers = state.quizzes.reduce((n, q) => n + q.total, 0), quizCorrect = state.quizzes.reduce((n, q) => n + q.correct, 0), nextQuestion = questions.find(q => q.topic === stats.nextTopic && !state.attempts[q.id]?.solved), nextLesson = roadmap.find(m => !state.lessons.includes(m.id));
    return <div className="practice-zone network-lab">
    <InteractiveBackdrop />
    <div className="page-heading">
    <Reveal>
    <span className="eyebrow">YOUR EFFORT, MADE VISIBLE</span>
    <h1>Your learning dashboard</h1>
    <p>A personal view of what’s sticking and where to go next. Saved on this device; no account required.</p>
    </Reveal>
    <AlgorithmArt kind="path"/>
    </div>{state.storageError && <p role="alert">Local storage is unavailable or invalid. Current progress may not survive a reload.</p>}<div className="practice-stat-grid">
    <Stat label="Questions solved" value={`${stats.solved}/${questions.length}`}/>
    <Stat label="First-attempt accuracy" value={stats.accuracy === null ? '—' : `${stats.accuracy}%`}/>
    <Stat label="Roadmap milestones" value={`${state.lessons.length}/${roadmap.length}`}/>
    <Stat label="Completed quizzes" value={String(state.quizzes.length)}/>
    </div>
    <section className="panel practice-recommendation">
    <Target size={30}/>
    <div>
    <span className="eyebrow">YOUR NEXT GOOD STEP</span>
    <h2>{nextQuestion ? `Strengthen ${topicNames[stats.nextTopic].toLowerCase()}` : 'Every question solved. Keep your reasoning fresh.'}</h2>
    <p>{nextQuestion ? `${nextQuestion.title}: revisit a topic that needs work, or begin an unattempted one.` : 'Try a mixed quiz, review your bookmarks, or explain a solution aloud.'}</p>
    <Link className="button primary" to={nextQuestion ? `/practice?topic=${nextQuestion.topic}&question=${nextQuestion.id}` : '/practice?mode=quiz'}>{nextQuestion ? 'Practice this idea' : 'Take a mixed quiz'}</Link>
    </div>
    </section>
    <div className="lab-details">
    <section className="panel">
    <h2>Topic mastery</h2>
    <p>Mastery counts questions ever answered correctly. Accuracy uses the first attempt, so retries don’t inflate it.</p>{stats.byTopic.map(t => <Link className="practice-topic-progress" key={t.topic} to={`/practice?topic=${t.topic}`}>
        <div>
        <b>{topicNames[t.topic]}</b>
        <span>{t.solved}/{t.total} solved · {t.accuracy === null ? 'Not attempted' : `${t.accuracy}% first try`}</span>
        </div>
        <progress aria-label={`${topicNames[t.topic]} mastery`} max={t.total} value={t.solved}/>
        </Link>)}</section>
    <section className="panel">
    <h2>Continue your roadmap</h2>{nextLesson ? <>
        <h3>{nextLesson.title}</h3>
        <p>{nextLesson.description}</p>
        <Link className="button outline" to="/roadmap">Continue learning</Link>
        </> : <p>All milestones are marked complete. Review any stage whenever you need.</p>}<h3>Algorithms explored</h3>
    <p>{explored.length} algorithms marked explored in the playground.</p>
    <Link to="/library">Open the algorithm library</Link>
    <h3>Quiz accuracy</h3>
    <p>{quizAnswers ? `${Math.round(quizCorrect / quizAnswers * 100)}% across ${quizAnswers} graded answers` : 'Complete a quiz to see your score here.'}</p>
    <p className="practice-note">Quiz history keeps your latest 50 completed quizzes. Unfinished quizzes are not saved.</p>
    </section>
    </div>
    <section className="panel">
    <h2>
    <Bookmark size={20}/> Your bookmarks ({state.bookmarks.length})</h2>{state.bookmarks.length ? <div className="practice-bookmark-grid">{state.bookmarks.map(id => {
                const q = questionById.get(id)!;
                return <article key={id}>
                <Link to={`/practice?topic=${q.topic}&question=${id}`}>
                <b>{q.title}</b>
                <span>{topicNames[q.topic]}</span>
                </Link>
                <button className="button" aria-label={`Remove bookmark: ${q.title}`} onClick={() => state.toggleBookmark(id)}>Remove</button>
                </article>;
            })}</div> : <p>Save questions with the bookmark button in Practice Zone, then return to them here.</p>}</section>
    <section className="panel">
    <h2>Quiz history</h2>{state.quizzes.length ? <div className="network-table">
        <table>
        <caption>Latest completed quizzes</caption>
        <thead>
        <tr>
        <th>Date</th>
        <th>Score</th>
        <th>Accuracy</th>
        <th>Hints used</th>
        </tr>
        </thead>
        <tbody>{[...state.quizzes].reverse().map(q => <tr key={q.id}>
            <td>{new Date(q.at).toLocaleDateString()}</td>
            <td>{q.correct}/{q.total}</td>
            <td>{Math.round(q.correct / q.total * 100)}%</td>
            <td>{q.hints}</td>
            </tr>)}</tbody>
        </table>
        </div> : <p>No completed quizzes yet. Your first check-in starts in the Practice Zone.</p>}<Link className="button outline" to="/practice?mode=quiz">Start a quiz</Link>
    </section>
    </div>;
}
function Stat({ label, value }: {
    label: string;
    value: string;
}) {
    return <Reveal className="panel practice-stat">
    <span>{label}</span>
    <strong>{value}</strong>
    </Reveal>;
}
export function LearningRoadmap() {
    const state = usePractice(), explored = usePreferences(s => s.completed);
    return <div className="practice-zone network-lab">
    <InteractiveBackdrop />
    <div className="page-heading">
    <Reveal>
    <span className="eyebrow">A CLEAR PATH. YOUR OWN PACE.</span>
    <h1>Your DSA learning roadmap</h1>
    <p>Move from foundations to connected problems. Explore a lab, practice the topic, then mark the milestone when you feel confident.</p>
    </Reveal>
    <AlgorithmArt kind="path"/>
    </div>{state.storageError && <p role="alert">Local storage is unavailable. Milestone changes may not survive a reload.</p>}<section className="panel">
    <h2>{state.lessons.length} of {roadmap.length} milestones complete</h2>
    <progress aria-label="Learning roadmap completion" max={roadmap.length} value={state.lessons.length}/>
    <p>{explored.length} algorithms already explored in the playground. Exploration and milestone completion are tracked separately.</p>
    <Link to="/dashboard">See your personalized dashboard</Link>
    </section>
    <div className="practice-roadmap">{roadmap.map((m, i) => {
            const done = state.lessons.includes(m.id), solved = questions.filter(q => q.topic === m.topic && state.attempts[q.id]?.solved).length;
            return <Reveal key={m.id}>
            <section className={`panel practice-milestone ${done ? 'is-complete' : ''}`}>
            <span className="practice-milestone-number">{done ? <CheckCircle2 size={25}/> : String(i + 1).padStart(2, '0')}</span>
            <div>
            <span className="eyebrow">{i < 3 ? 'FOUNDATIONS' : i < 6 ? 'CORE ALGORITHMS' : 'CONNECTED PROBLEMS'}</span>
            <h2>{m.title}</h2>
            <p>{m.description}</p>
            <p className="practice-note">{solved}/4 practice questions solved{m.explore && explored.includes(m.explore) ? ' · Related algorithm explored' : ''}</p>
            <div className="practice-actions">
            <Link className="button outline" to={m.href}>Explore the lab</Link>
            <Link className="button outline" to={`/practice?topic=${m.topic}`}>Practice topic</Link>
            <button className={`button ${done ? '' : 'primary'}`} aria-pressed={done} aria-label={`${done ? 'Mark incomplete' : 'Complete milestone'}: ${m.title}`} onClick={() => state.toggleLesson(m.id)}>{done ? 'Completed' : 'Mark complete'}</button>
            </div>
            </div>
            </section>
            </Reveal>;
        })}</div>
    <Link className="button primary" to="/practice?mode=quiz">Check your understanding</Link>
    </div>;
}
