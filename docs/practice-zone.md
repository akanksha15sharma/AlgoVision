# Practice Zone and learning progress

Routes: `/practice`, `/roadmap`, and `/dashboard`. These are standalone frontend features with no remote account, code execution service, or platform dependency.

## Content and interactions

The question bank has 36 original questions across nine topics: arrays/complexity, linked lists, stacks/queues/deques, sorting, searching, trees, graphs, recursion/backtracking, and dynamic programming. Each topic has one concept MCQ, one JavaScript output prediction, one complexity question, and one short-answer algorithm challenge. Challenges ask for a value or sequence; they do not execute user code or claim to judge arbitrary implementations.

Questions have stable IDs, two progressive hints, a canonical answer, and a worked explanation. Explanations appear after submission. Guided practice supports retries and restores the latest answer when revisiting a question. Topic, format, bookmark, unsolved, and search filters can be combined. Completing a question while using the unsolved filter keeps its feedback visible until another question or filter is selected.

A topic quiz contains its four questions. A mixed quiz contains five questions spanning topics and formats. Each submitted answer is locked for that quiz; hints are permitted and recorded. The completed review includes every answer and explanation. Leaving or changing topics discards an unfinished quiz without saving a score; previously submitted question attempts still count as practice. Only completed quiz scores persist.

## Progress semantics

- **Solved:** the question has ever been answered correctly. A later incorrect retry does not erase that achievement.
- **First-attempt accuracy:** correct first submissions divided by distinct attempted questions. Retrying cannot inflate this statistic.
- **Quiz accuracy:** correct answers divided by graded answers across the latest 50 completed quizzes. Hints are reported separately, without a score penalty.
- **Milestones:** nine explicitly reversible roadmap completion flags. Lab exploration, question mastery, and milestone completion remain separate signals.
- **Recommendations:** prioritize attempted, unfinished topics with lower first-attempt accuracy, then topics with unsolved questions. When every question is solved, suggest a mixed quiz.

Existing `algovision-progress` algorithm exploration data is preserved and displayed in the dashboard. Practice uses the independent `algovision-practice-v1` key, storing the latest answer, first correctness, ever-solved status, attempt count, hints, timestamp, bookmarks, milestones, and the latest 50 quiz records. There is no cross-device synchronization.

## Architecture and resilience

`catalog.ts` owns typed content, grading normalization, quiz selection, and roadmap definitions. `store.ts` owns persistence, score calculation, record validation, and progress selectors. `Practice.tsx` owns draft answers, filter state, and the current unsaved quiz. `Dashboard.tsx` renders recommendations, mastery, history, bookmarks, and roadmap actions.

Stored records are validated on hydration. Unknown IDs, malformed records, and duplicate bookmarks are discarded. Quiz scores are recomputed from saved answers instead of trusting stored totals. Blocked storage, quota failures, and malformed JSON fall back to in-memory progress with a visible notice; failures do not create repeated write loops. State actions and the storage warning are excluded from serialized data.

The Practice hero reuses the actual optional Three.js/R3F scene, with the local dimensional fallback when graphics are unavailable or motion is reduced. Shared Reveal and backdrop components provide bounded transitions. Explicit question and quiz interactions remain available with decorative effects disabled. Browser layout and actual GPU output are not verified by jsdom tests.

## Verification

Tests cover the complete bank and grading contract, all filters, hints, wrong/correct retry behavior, feedback persistence, output predictions, short-answer normalization, quiz locking, completed and abandoned quizzes, score history, duplicate-save prevention, storage round trips, malformed/unavailable storage, bookmark and milestone toggles, existing algorithm progress, and personalized recommendations.
