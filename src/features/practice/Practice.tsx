import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Bookmark, CheckCircle2, Lightbulb, ArrowRight } from 'lucide-react';
import { InteractiveBackdrop } from '../../components/visual/InteractiveBackdrop';
import { Reveal } from '../../components/motion/Reveal';
import { ScenePreview } from '../visuals/ScenePreview';
import { questions, questionById, topics, topicNames, kindNames, quizQuestions, grade, type Topic, type Kind, type Question } from './catalog';
import { usePractice } from './store';
type QuizState = {
    id: string;
    questions: Question[];
    index: number;
    answers: Record<string, string>;
    hints: number;
    finished: boolean;
};
export default function Practice() {
    const [params, setParams] = useSearchParams(), topic = topics.includes(params.get('topic') as Topic) ? params.get('topic') as Topic : 'all', mode = params.get('mode') === 'quiz' ? 'quiz' : 'practice';
    const [focus, setFocus] = useState<string | null>(null), [kind, setKind] = useState<Kind | 'all'>('all'), [filter, setFilter] = useState('all'), [query, setQuery] = useState(''), [quiz, setQuiz] = useState<QuizState | null>(null);
    const state = usePractice(), visible = questions.filter(q => (topic === 'all' || q.topic === topic) && (kind === 'all' || q.kind === kind) && (filter !== 'bookmarked' || state.bookmarks.includes(q.id)) && (filter !== 'unsolved' || !state.attempts[q.id]?.solved) && `${q.title} ${q.prompt}`.toLowerCase().includes(query.toLowerCase())), current = (focus ? questionById.get(focus) : undefined) ?? visible.find(q => q.id === params.get('question')) ?? visible[0];
    const setTopic = (value: string) => { setFocus(null); setParams({ topic: value, mode }); setQuiz(null); };
    const startQuiz = () => { const qs = quizQuestions(topic); setQuiz({ id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, questions: qs, index: 0, answers: {}, hints: 0, finished: false }); };
    return <div className="practice-zone network-lab">
    <InteractiveBackdrop />
    <div className="practice-hero">
    <Reveal>
    <span className="eyebrow">KNOW IT. TRACE IT. EXPLAIN IT.</span>
    <h1>Make understanding stick.</h1>
    <p>Test your intuition, work through a challenge, and find the next idea to strengthen.</p>
    <div className="practice-links">
    <Link className="button outline" to="/dashboard">Your progress</Link>
    <Link className="button outline" to="/roadmap">Learning roadmap</Link>
    </div>
    </Reveal>
    <div className="practice-illustration">
    <ScenePreview />
    </div>
    </div>
 {state.storageError && <p role="alert">Local storage is unavailable or contained invalid data. You can keep practicing, but new progress may not survive a reload.</p>}
 <div className="practice-mode" role="group" aria-label="Practice mode">{(['practice', 'quiz'] as const).map(m => <button className={`button ${mode === m ? 'primary' : ''}`} aria-pressed={mode === m} key={m} onClick={() => { setFocus(null); setParams({ topic, mode: m }); setQuiz(null); }}>{m === 'practice' ? 'Guided practice' : 'Topic quiz'}</button>)}</div>
 <div className="practice-toolbar">
    <label>Topic<select aria-label="Practice topic" value={topic} onChange={e => setTopic(e.target.value)}>
    <option value="all">All topics</option>{topics.map(t => <option key={t} value={t}>{topicNames[t]}</option>)}</select>
    </label>{mode === 'practice' && <>
        <label>Question type<select aria-label="Question type" value={kind} onChange={e => { setFocus(null); setKind(e.target.value as Kind | 'all'); }}>
        <option value="all">All formats</option>{Object.entries(kindNames).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        </label>
        <label>Show<select aria-label="Question status" value={filter} onChange={e => { setFocus(null); setFilter(e.target.value); }}>
        <option value="all">All questions</option>
        <option value="bookmarked">Bookmarked</option>
        <option value="unsolved">Not yet solved</option>
        </select>
        </label>
        <label>Find a question<input aria-label="Search practice questions" value={query} onChange={e => { setFocus(null); setQuery(e.target.value); }}/>
        </label>
        </>}</div>
 {mode === 'practice' ? <div className="practice-grid">
        <aside className="panel practice-question-list">
        <h2>{visible.length} questions</h2>{visible.map(q => <button className={q.id === current?.id ? 'is-current' : ''} aria-current={q.id === current?.id ? 'true' : undefined} key={q.id} onClick={() => { setFocus(null); setParams({ topic, mode, question: q.id }); }}>
            <span>{kindNames[q.kind]}</span>
            <b>{q.title}</b>
            <small>{state.attempts[q.id]?.solved ? 'Solved' : state.attempts[q.id] ? 'Review needed' : 'Not attempted'}{state.bookmarks.includes(q.id) ? ' · Bookmarked' : ''}</small>
            </button>)}</aside>{current ? <QuestionCard key={current.id} question={current} onAnswer={() => setFocus(current.id)}/> : <section className="panel">
            <h2>No questions match.</h2>
            <button className="button" onClick={() => { setKind('all'); setFilter('all'); setQuery(''); setTopic('all'); }}>Clear filters</button>
            </section>}</div> : <section className="practice-quiz">{!quiz ? <div className="panel">
            <h2>A focused check-in</h2>
            <p>{quizQuestions(topic).length} questions · {topic === 'all' ? 'A mix of topics and formats' : topicNames[topic]} · No time limit</p>
            <p>Each quiz locks an answer after submission. Hints are allowed and recorded. An unfinished quiz is not scored; completed scores are saved on this device.</p>
            <button className="button primary" onClick={startQuiz}>Start quiz</button>
            </div> : quiz.finished ? <QuizResult quiz={quiz} onAgain={startQuiz}/> : <>
            <div className="panel practice-quiz-progress">
            <span>Question {quiz.index + 1} of {quiz.questions.length}</span>
            <progress aria-label="Quiz completion" max={quiz.questions.length} value={Object.keys(quiz.answers).length}/>
            <button className="button" onClick={() => setQuiz(null)}>Leave quiz</button>
            </div>
            <QuestionCard key={`${quiz.id}-${quiz.index}`} question={quiz.questions[quiz.index]} quiz onAnswer={(answer, hints) => setQuiz(s => s ? { ...s, answers: { ...s.answers, [s.questions[s.index].id]: answer }, hints: s.hints + hints } : s)}/>
            <button className="button primary practice-next" disabled={quiz.answers[quiz.questions[quiz.index].id] === undefined} onClick={() => { if (quiz.index + 1 < quiz.questions.length)
                setQuiz({ ...quiz, index: quiz.index + 1 });
            else {
                state.finishQuiz(quiz.id, quiz.questions.map(q => q.id), quiz.answers, quiz.hints);
                setQuiz({ ...quiz, finished: true });
            } }}>{quiz.index + 1 === quiz.questions.length ? 'Finish quiz' : 'Next question'}<ArrowRight size={16}/>
            </button>
            </>}</section>}
 </div>;
}
function QuestionCard({ question: q, quiz = false, onAnswer }: {
    question: Question;
    quiz?: boolean;
    onAnswer?: (answer: string, hints: number) => void;
}) {
    const previous = usePractice(s => s.attempts[q.id]), bookmarked = usePractice(s => s.bookmarks.includes(q.id)), record = usePractice(s => s.recordAnswer), toggle = usePractice(s => s.toggleBookmark), [answer, setAnswer] = useState(quiz ? '' : previous?.answer ?? ''), [submitted, setSubmitted] = useState(!quiz && Boolean(previous)), [hints, setHints] = useState(!quiz ? previous?.hints ?? 0 : 0), correct = submitted && grade(q, answer);
    return <section className="panel practice-card" aria-label={`Question: ${q.title}`}>
    <header>
    <div>
    <span className="eyebrow">{topicNames[q.topic]} · {kindNames[q.kind]}</span>
    <h2>{q.title}</h2>
    </div>
    <button className="icon-button" aria-label={`${bookmarked ? 'Remove bookmark' : 'Bookmark'}: ${q.title}`} aria-pressed={bookmarked} onClick={() => toggle(q.id)}>
    <Bookmark fill={bookmarked ? 'currentColor' : 'none'} size={20}/>
    </button>
    </header>
    <p className="practice-prompt">{q.prompt}</p>{q.code && <pre className="practice-code">
        <code>{q.code}</code>
        </pre>}<form onSubmit={e => { e.preventDefault(); if (submitted || !answer.trim())
        return; record(q.id, answer, hints); setSubmitted(true); onAnswer?.(answer, hints); }}>{q.options ? <fieldset className="practice-options" disabled={submitted}>
        <legend className="sr-only">Choose an answer</legend>{q.options.map(option => <label key={option} className={submitted && option === q.answer ? 'answer-correct' : submitted && option === answer ? 'answer-wrong' : ''}>
            <input type="radio" name={`answer-${q.id}`} value={option} checked={answer === option} onChange={() => setAnswer(option)}/>
            <span>{option}</span>
            </label>)}</fieldset> : <label className="practice-short-answer">Your answer<input aria-label="Challenge answer" maxLength={200} disabled={submitted} value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Enter a number or comma-separated values"/>
        <small>Short-answer challenge. Use the requested value or sequence; code is not executed.</small>
        </label>}<div className="practice-actions">
    <button className="button primary" type="submit" disabled={submitted || !answer.trim()}>Check answer</button>
    <button className="button outline" type="button" disabled={submitted || hints === q.hints.length} onClick={() => setHints(h => h + 1)}>
    <Lightbulb size={16}/>Show hint ({hints}/{q.hints.length})</button>{submitted && !quiz && <button type="button" className="button" onClick={() => { setSubmitted(false); setAnswer(''); setHints(0); }}>Try again</button>}</div>
    </form>{hints > 0 && <aside className="practice-hints" aria-label="Hints">{q.hints.slice(0, hints).map((hint, i) => <p key={i}>
            <b>Hint {i + 1}:</b> {hint}</p>)}</aside>}{submitted && <div className={`practice-feedback ${correct ? 'is-correct' : 'needs-review'}`} role="status">
        <h3>{correct ? <>
            <CheckCircle2 size={20}/>Correct. Keep connecting the dots.</> : 'Not quite. Here’s how to reason it through.'}</h3>
        <p>
        <b>Answer:</b> {q.answer}</p>
        <p>{q.explanation}</p>
        <p className="practice-note">{hints ? `${hints} hint${hints === 1 ? '' : 's'} used. ` : ''}{quiz ? 'This answer is locked for this quiz.' : 'Solved status records any correct attempt; dashboard accuracy uses your first attempt.'}</p>
        </div>}</section>;
}
function QuizResult({ quiz, onAgain }: {
    quiz: QuizState;
    onAgain: () => void;
}) {
    const score = quiz.questions.filter(q => grade(q, quiz.answers[q.id])).length;
    return <section className="panel practice-results">
    <span className="eyebrow">CHECK-IN COMPLETE</span>
    <h2>Quiz score: {score}/{quiz.questions.length}</h2>
    <p>{Math.round(score / quiz.questions.length * 100)}% correct · {quiz.hints} hints used · Saved locally when storage is available</p>{quiz.questions.map(q => <article key={q.id}>
        <h3>{q.title} · {grade(q, quiz.answers[q.id]) ? 'Correct' : 'Review'}</h3>
        <p>Your answer: {quiz.answers[q.id]}</p>
        <p>Correct answer: {q.answer}</p>
        <p>{q.explanation}</p>
        </article>)}<div className="practice-actions">
    <button className="button primary" onClick={onAgain}>New quiz</button>
    <Link className="button outline" to="/dashboard">See your progress</Link>
    </div>
    </section>;
}
