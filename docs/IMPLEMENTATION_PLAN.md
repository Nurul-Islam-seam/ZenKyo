# ZenKyo GitHub-Ready Implementation Plan

## Current Status Snapshot
- Phase 1: Complete in code (awaiting environment smoke validation)
- Phase 2: Complete in code (awaiting Firestore reseed verification in deployed environment)
- Phase 3: Complete in code (SRS scheduling, due reviews, quiz analytics wired)
- Phase 4: Complete in code baseline (word of day, continue learning, weak area wired)
- Phase 5: In progress (rules and release artifacts updated; deployment and final release tag pending)

## Product Goal
Deliver a production-grade JLPT N5 web platform with stable auth, lessons 1-50, Kanji/Vocab/Grammar modules, quiz and flashcards, multilingual UI, and reliable progress tracking.

## Phase 1: Foundations and Stability (Week 1)
### Deliverables
- Stabilize authentication flows (Google + ID/password admin fallback).
- Confirm Firestore path consistency for lessons and subcollections.
- Add loading, empty, and error states across all modules.
- Enforce theme token consistency (primary, secondary, tertiary, neutral).

### Acceptance Criteria
- Login and logout work in all supported flows.
- No module shows silent failure; user sees explicit state.
- Theme toggle persists across reload.
- `npm run lint` and `npm run build` pass.

## Phase 2: Lessons and Content Coverage (Week 1-2)
### Deliverables
- Seed Lessons 1-50 documents in Firestore.
- Seed N5 Kanji/Vocab/Grammar starter datasets aligned with Genki I and Minna no Nihongo.
- Wire module queries to lesson subcollections:
  - `lessons/{lessonId}/kanji`
  - `lessons/{lessonId}/vocab`
  - `lessons/{lessonId}/grammar`

### Acceptance Criteria
- Lesson dropdown lists all 50 lessons.
- Each module displays data for selected lesson.
- Quiz question pool is generated from available module content.

## Phase 3: Learning Loops (Week 2)
### Deliverables
- Implement progress tracking at item level (`review`, `mastered`, score history).
- Implement flashcard review flow with spaced repetition metadata.
- Implement quiz analytics summary by category.

### Acceptance Criteria
- User progress persists per account.
- Flashcards schedule next review date.
- Quiz results reflect in dashboard metrics.

## Phase 4: Intelligence and Personalization (Week 3)
### Deliverables
- Word of the day from weak-topic or due-review pool.
- Smart continue-learning recommendation.
- Basic weak area detection and remediation prompts.

### Acceptance Criteria
- Dashboard recommendation changes based on real progress.
- Weak areas are visible in quiz analytics and suggested review items.

## Phase 5: Quality, Security, and Release Readiness (Week 3-4)
### Deliverables
- Harden Firestore rules and validate all read/write paths.
- Add automated CI checks and PR quality gate.
- Add smoke-test checklist for key user journeys.
- Create release tagging and changelog process.

### Acceptance Criteria
- CI passes on every pull request.
- Firestore rules block unauthorized writes.
- Release checklist passes for dashboard, lessons, modules, quiz, flashcards, and settings.

## GitHub Workflow
- `main`: production-ready branch.
- `develop`: integration branch.
- Feature branches: `feat/<area>-<short-name>`.
- Fix branches: `fix/<area>-<short-name>`.

## Pull Request Policy
- Keep PR scope to one module or one cross-cutting concern.
- Include screenshots for UI changes.
- Include Firestore path changes in PR notes.
- Required checks: lint, build, and manual smoke test.

## Next Phase Backlog (Release Readiness)
1. Deploy latest `firestore.rules` to the target Firebase project and verify unauthorized write denial.
2. Reseed production Firestore lesson subcollections and verify lesson/module parity for lessons 1-50.
3. Execute full smoke-test checklist for login, dashboard, lessons, kana, kanji, quiz, flashcards, and settings.
4. Add route-level code-splitting for heavy modules to address bundle-size warning.
5. Cut release tag and update `CHANGELOG.md` with deployment date and verification evidence.
