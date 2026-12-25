# Project Guidelines

## Git Auto-Commit
- After every completed code or configuration change (once checks like `npx tsc --noEmit` pass), automatically stage only the relevant changed files and create a local git commit.
- Use Conventional Commits matching this repository's history (e.g., `feat(scope): ...`, `fix(scope): ...`, `chore(scope): ...`, `refine(scope): ...`).
- Never stage secret files (such as `.env.local`), build outputs, or unrelated changes.
- Do not push to `origin` unless the user explicitly asks to push.
