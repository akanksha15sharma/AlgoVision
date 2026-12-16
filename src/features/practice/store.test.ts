import { describe, it, expect } from 'vitest';
import { createPracticeStore, progressStats, sanitize } from './store';
import { questions, questionById, topics, roadmap, quizQuestions, grade } from './catalog';
function memory() { const values = new Map<string, string>(); return { values, getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } }; }
describe('question bank', () => {
    it('covers every topic and format with unique IDs, valid options and detailed answers', () => { expect(new Set(questions.map(q => q.id)).size).toBe(36); for (const topic of topics) {
        const pool = questions.filter(q => q.topic === topic);
        expect(new Set(pool.map(q => q.kind)).size).toBe(4);
    } for (const q of questions) {
        expect(q.explanation.length).toBeGreaterThan(80);
        expect(q.hints).toHaveLength(2);
        if (q.options) {
            expect(q.options).toContain(q.answer);
            expect(new Set(q.options).size).toBe(q.options.length);
        }
        expect(grade(q, q.answer)).toBe(true);
        expect(grade(q, 'incorrect response')).toBe(false);
    } });
    it('accepts equivalent sequence formatting but not the wrong order', () => { const q = questionById.get('sorting-challenge')!; expect(grade(q, '[1, 2, 4, 4, 7, 8]')).toBe(true); expect(grade(q, '1 2 4 4 7 8')).toBe(true); expect(grade(q, '1,2,4,7,4,8')).toBe(false); });
    it('makes bounded, unique topic quizzes and mixed-format quizzes', () => { for (const topic of topics) {
        const quiz = quizQuestions(topic);
        expect(quiz).toHaveLength(4);
        expect(quiz.every(q => q.topic === topic)).toBe(true);
    } const quiz = quizQuestions('all'); expect(quiz).toHaveLength(5); expect(new Set(quiz.map(q => q.topic)).size).toBe(5); expect(new Set(quiz.map(q => q.kind)).size).toBe(4); expect(quizQuestions('all', 99)).toHaveLength(10); });
});
describe('local practice progress', () => {
    it('persists attempts, hints, bookmarks, milestones and quizzes across rehydration', () => { const storage = memory(), store = createPracticeStore(storage), q = questions[0]; store.getState().recordAnswer(q.id, q.answer, 1); store.getState().toggleBookmark(q.id); store.getState().toggleLesson(roadmap[0].id); store.getState().finishQuiz('quiz-1', [q.id], { [q.id]: q.answer }, 1); const restored = createPracticeStore(storage).getState(); expect(restored.attempts[q.id]).toMatchObject({ correct: true, solved: true, attempts: 1, hints: 1 }); expect(restored.bookmarks).toEqual([q.id]); expect(restored.lessons).toEqual([roadmap[0].id]); expect(restored.quizzes[0]).toMatchObject({ correct: 1, total: 1, hints: 1 }); });
    it('keeps first-attempt accuracy and ever-solved status after retries', () => { const store = createPracticeStore(memory()), q = questions[0]; store.getState().recordAnswer(q.id, 'wrong', 0); store.getState().recordAnswer(q.id, q.answer, 2); store.getState().recordAnswer(q.id, 'wrong again', 0); expect(store.getState().attempts[q.id]).toMatchObject({ firstCorrect: false, correct: false, solved: true, attempts: 3 }); expect(progressStats(store.getState())).toMatchObject({ attempted: 1, solved: 1, accuracy: 0 }); });
    it('toggles completion and bookmarks without duplicates, ignoring invalid IDs', () => { const store = createPracticeStore(memory()), s = store.getState(); s.toggleBookmark(questions[0].id); s.toggleBookmark(questions[0].id); s.toggleBookmark('stale'); s.toggleLesson(roadmap[0].id); s.toggleLesson(roadmap[0].id); s.toggleLesson('stale'); s.recordAnswer('unknown', 'answer', 0); expect(store.getState().bookmarks).toEqual([]); expect(store.getState().lessons).toEqual([]); expect(store.getState().attempts).toEqual({}); });
    it('computes scores itself, prevents duplicate quiz saves, and retains only 50 quizzes', () => { const store = createPracticeStore(memory()), q = questions[0]; for (let i = 0; i < 55; i++)
        store.getState().finishQuiz(`quiz-${i}`, [q.id], { [q.id]: i % 2 ? q.answer : 'wrong' }, 0); const last = store.getState().quizzes.at(-1)!; expect(store.getState().quizzes).toHaveLength(50); expect(store.getState().quizzes[0].id).toBe('quiz-5'); expect(last.correct).toBe(0); store.getState().finishQuiz(last.id, [q.id], { [q.id]: q.answer }, 0); expect(store.getState().quizzes.at(-1)!.correct).toBe(0); store.getState().finishQuiz('incomplete', [q.id], {}, 0); expect(store.getState().quizzes).toHaveLength(50); });
    it('sanitizes corrupt or stale local records, recomputing quiz scores', () => { const q = questions[0], data = sanitize({ bookmarks: [q.id, q.id, 'old'], lessons: ['old', roadmap[0].id], attempts: { [q.id]: { answer: q.answer, firstCorrect: true, solved: false, correct: false, attempts: 1, hints: 0, at: 1 }, old: {} }, quizzes: [{ id: 'q', questionIds: [q.id], answers: { [q.id]: 'wrong' }, correct: 999, total: 999, hints: 0, at: 1 }, { id: 'bad', questionIds: ['old'], answers: { old: 'x' }, hints: 0, at: 1 }] }); expect(data.bookmarks).toEqual([q.id]); expect(data.lessons).toEqual([roadmap[0].id]); expect(data.attempts[q.id].solved).toBe(true); expect(data.quizzes).toHaveLength(1); expect(data.quizzes[0]).toMatchObject({ correct: 0, total: 1 }); expect(sanitize(null).attempts).toEqual({}); });
    it('survives malformed JSON or blocked storage without a write loop', async () => { let writes = 0; const broken = { getItem: () => '{bad json', setItem: () => { writes++; throw Error('quota'); }, removeItem: () => { throw Error('blocked'); } }, store = createPracticeStore(broken); await Promise.resolve(); expect(store.getState().storageError).toBe(true); store.getState().recordAnswer(questions[0].id, questions[0].answer, 0); await Promise.resolve(); expect(store.getState().attempts[questions[0].id].solved).toBe(true); expect(writes).toBeLessThan(5); });
    it('recommends weak topics, then unattempted topics and handles completed banks', () => { const store = createPracticeStore(memory()); expect(progressStats(store.getState()).accuracy).toBeNull(); expect(progressStats(store.getState()).nextTopic).toBe('arrays'); store.getState().recordAnswer('dp-mcq', 'wrong', 0); expect(progressStats(store.getState()).nextTopic).toBe('dp'); for (const q of questions)
        store.getState().recordAnswer(q.id, q.answer, 0); expect(progressStats(store.getState()).solved).toBe(36); });
});
