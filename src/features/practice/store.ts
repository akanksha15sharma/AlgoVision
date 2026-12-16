import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { grade, questionById, roadmap, questions, topics, type Topic } from './catalog';
export type Attempt = {
    answer: string;
    firstCorrect: boolean;
    correct: boolean;
    solved: boolean;
    attempts: number;
    hints: number;
    at: number;
};
export type Quiz = {
    id: string;
    questionIds: string[];
    answers: Record<string, string>;
    correct: number;
    total: number;
    hints: number;
    at: number;
};
type Data = {
    attempts: Record<string, Attempt>;
    bookmarks: string[];
    lessons: string[];
    quizzes: Quiz[];
};
type Progress = Data & {
    storageError: boolean;
    recordAnswer: (id: string, answer: string, hints: number) => void;
    toggleBookmark: (id: string) => void;
    toggleLesson: (id: string) => void;
    finishQuiz: (id: string, questionIds: string[], answers: Record<string, string>, hints: number) => void;
};
const empty = (): Data => ({ attempts: {}, bookmarks: [], lessons: [], quizzes: [] });
const object = (x: unknown): x is Record<string, unknown> => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
const natural = (n: unknown, max = 1000000): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
/** Ignore stale IDs and malformed local records rather than trusting persisted JSON. */
export function sanitize(value: unknown): Data {
    const clean = empty();
    if (!object(value))
        return clean;
    const ids = (x: unknown, allowed: (s: string) => boolean) => Array.isArray(x) ? [...new Set(x.filter((s): s is string => typeof s === 'string' && allowed(s)))] : [];
    clean.bookmarks = ids(value.bookmarks, id => questionById.has(id));
    clean.lessons = ids(value.lessons, id => roadmap.some(m => m.id === id));
    if (object(value.attempts))
        for (const [id, a] of Object.entries(value.attempts)) {
            const q = questionById.get(id);
            if (q && object(a) && typeof a.answer === 'string' && a.answer.length <= 200 && typeof a.firstCorrect === 'boolean' && typeof a.solved === 'boolean' && natural(a.attempts) && a.attempts > 0 && natural(a.hints, 2) && natural(a.at, Number.MAX_SAFE_INTEGER)) {
                const correct = grade(q, a.answer);
                clean.attempts[id] = { answer: a.answer, firstCorrect: a.firstCorrect, correct, solved: a.solved || correct, attempts: a.attempts, hints: a.hints, at: a.at };
            }
        }
    if (Array.isArray(value.quizzes))
        for (const record of value.quizzes.slice(-50)) {
            if (!object(record) || typeof record.id !== 'string' || !record.id.trim() || record.id.length > 100 || clean.quizzes.some(q => q.id === record.id) || !Array.isArray(record.questionIds) || !object(record.answers) || !natural(record.hints, 20) || !natural(record.at, Number.MAX_SAFE_INTEGER))
                continue;
            const rawAnswers = record.answers;
            const list = ids(record.questionIds, id => questionById.has(id));
            if (!list.length || list.length > 10 || list.length !== record.questionIds.length || list.some(id => typeof rawAnswers[id] !== 'string' || (!(rawAnswers[id] as string).trim() || (rawAnswers[id] as string).length > 200)))
                continue;
            const answers = Object.fromEntries(list.map(id => [id, rawAnswers[id] as string]));
            clean.quizzes.push({ id: record.id, questionIds: list, answers, total: list.length, correct: list.filter(id => grade(questionById.get(id)!, answers[id])).length, hints: record.hints, at: record.at });
        }
    return clean;
}
export function createPracticeStore(provided?: StateStorage) {
    let failed = false;
    const report = () => { if (failed)
        return; failed = true; queueMicrotask(() => store.setState({ storageError: true })); };
    const safe: StateStorage = { getItem: name => { try {
            const raw = provided ? provided.getItem(name) : localStorage.getItem(name);
            if (typeof raw === 'string') {
                JSON.parse(raw);
                return raw;
            }
            return null;
        }
        catch {
            report();
            return null;
        } }, setItem: (name, value) => { try {
            if (provided)
                provided.setItem(name, value);
            else
                localStorage.setItem(name, value);
        }
        catch {
            report();
        } }, removeItem: name => { try {
            if (provided)
                provided.removeItem(name);
            else
                localStorage.removeItem(name);
        }
        catch {
            report();
        } } };
    const store = create<Progress>()(persist((set, get) => ({ ...empty(), storageError: failed,
        recordAnswer: (id, answer, hints) => { const q = questionById.get(id); if (!q || !answer.trim() || answer.length > 200)
            return; const correct = grade(q, answer), previous = get().attempts[id]; set(s => ({ attempts: { ...s.attempts, [id]: { answer, firstCorrect: previous?.firstCorrect ?? correct, correct, solved: previous?.solved || correct, attempts: Math.min(1000000, (previous?.attempts ?? 0) + 1), hints: Math.min(2, Math.max(0, Math.floor(hints) || 0)), at: Date.now() } } })); },
        toggleBookmark: id => { if (questionById.has(id))
            set(s => ({ bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter(x => x !== id) : [...s.bookmarks, id] })); },
        toggleLesson: id => { if (roadmap.some(m => m.id === id))
            set(s => ({ lessons: s.lessons.includes(id) ? s.lessons.filter(x => x !== id) : [...s.lessons, id] })); },
        finishQuiz: (id, questionIds, answers, hints) => { if (get().quizzes.some(q => q.id === id))
            return; const validated = sanitize({ quizzes: [{ id, questionIds, answers, hints, at: Date.now() }] }).quizzes[0]; if (validated)
            set(s => ({ quizzes: [...s.quizzes, validated].slice(-50) })); }
    }), { name: 'algovision-practice-v1', storage: createJSONStorage(() => safe), partialize: state => ({ attempts: state.attempts, bookmarks: state.bookmarks, lessons: state.lessons, quizzes: state.quizzes }), merge: (saved, current) => ({ ...current, ...sanitize(saved) }) }));
    return store;
}
export const usePractice = createPracticeStore();
export function progressStats(data: Data) {
    const attempted = questions.filter(q => data.attempts[q.id]), solved = attempted.filter(q => data.attempts[q.id].solved), firstCorrect = attempted.filter(q => data.attempts[q.id].firstCorrect).length;
    const byTopic = topics.map(topic => { const pool = questions.filter(q => q.topic === topic), seen = pool.filter(q => data.attempts[q.id]), correct = seen.filter(q => data.attempts[q.id].solved).length; return { topic, total: pool.length, attempted: seen.length, solved: correct, accuracy: seen.length ? Math.round(seen.filter(q => data.attempts[q.id].firstCorrect).length / seen.length * 100) : null }; });
    const weak = [...byTopic].filter(t => t.attempted && t.solved < t.total).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0) || a.solved - b.solved)[0];
    const nextTopic: Topic = weak?.topic ?? byTopic.find(t => t.solved < t.total)?.topic ?? 'dp';
    return { attempted: attempted.length, solved: solved.length, accuracy: attempted.length ? Math.round(firstCorrect / attempted.length * 100) : null, byTopic, nextTopic };
}
