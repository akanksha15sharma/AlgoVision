# AlgoVision agent instructions

These instructions apply to this repository and its descendants. All inherited workspace access prohibitions remain in force. In particular, do not call Jira or New Relic, or access any Mosaic Wellness data or systems.

## Complete, verify, commit, and push

- After every successfully completed change, automatically commit the completed work and push it to this repository's configured GitHub upstream without asking for routine confirmation.
- Run checks appropriate to the change before committing. Application changes must pass `npm test`, `npm run typecheck`, and `npm run build`. Documentation-only changes need a diff review and formatting checks.
- Use meaningful commit messages describing the result, for example `feat: add algorithm comparison view` or `fix: preserve playback state when changing speed`.
- Review the exact staged diff and stage only files belonging to the completed task. Preserve unrelated user changes.
- Never commit secrets, tokens, passwords, private keys, credentials, environment files (including `.env.example`), `node_modules`, build artifacts, or test output. Never force-add ignored files. Check staged file names and content before committing; `.gitignore` alone is not sufficient protection for already tracked files.
- Keep `.gitignore` current. Never put credentials in source files, command arguments, logs, repository URLs, or commit messages. Use secure credential helpers or the user's connected GitHub authentication.
- Push normally to the existing upstream. Do not force-push, rewrite published history, or change repository visibility or ownership without an explicit request.
- If checks fail, or commit/push access is unavailable, fix what is possible and report the exact remaining blocker. Do not claim the change is pushed until the remote operation succeeds. Preserve a successful local commit for a later push.

## Project boundaries

- Keep AlgoVision a standalone frontend project. Do not add Sites hosting configuration or platform dependencies.
- Preserve all eight algorithm visualizations, input validation, playback controls, library filtering, learning progress, and interview guide.
- Respect OS reduced-motion preferences and the effects toggle. Keep both themes and mobile navigation usable.
- Keep algorithm execution independent of visual rendering. Unavailable optional graphics packages must not break the core learning tools.
- Report browser/WebGL verification limits honestly. Passing jsdom tests does not constitute real-browser verification.
