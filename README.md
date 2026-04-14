<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# ZenKyo

ZenKyo is a Japanese learning platform focused on JLPT N5 with lesson-based Kanji, Vocabulary, Grammar, Quiz, and Flashcard learning flows.

## Core Stack
- React + Vite + TypeScript
- Firebase Authentication + Firestore
- Motion UI transitions
- Theme system with dark/light modes

## Local Development

Prerequisites:
- Node.js 20+
- Firebase project configured

Steps:
1. Install dependencies
   - `npm install`
2. Ensure Firebase config exists in `firebase-applet-config.json`
3. Start local server
   - `npm run dev`
4. Build for production
   - `npm run build`
5. Type check
   - `npm run lint`

## GitHub-Ready Workflow

Branch strategy:
- `main`: production-ready branch
- `develop`: integration branch
- `feat/<area>-<name>` for features
- `fix/<area>-<name>` for fixes

Pull request requirements:
- CI must pass (`lint` and `build`)
- Include screenshots for UI changes
- Mention Firestore path/rules impact
- Confirm manual checks for auth, lessons, and module data loading

Automation included:
- GitHub Actions CI at `.github/workflows/ci.yml`
- PR template at `.github/PULL_REQUEST_TEMPLATE.md`
- Issue templates at `.github/ISSUE_TEMPLATE/`

## Phase-by-Phase Implementation

Detailed plan:
- `docs/IMPLEMENTATION_PLAN.md`

Execution summary:
1. Phase 1: Foundations and stability (auth, loading/error states, theme consistency)
2. Phase 2: Lessons and content coverage (1-50 lesson data + subcollections)
3. Phase 3: Learning loops (progress persistence, SRS flashcards, quiz analytics)
4. Phase 4: Personalization (word of the day, smart resume, weak-area guidance)
5. Phase 5: Release readiness (rules hardening, CI gates, smoke tests)

## Firestore Structure

Recommended paths:
- `lessons/{lessonId}`
- `lessons/{lessonId}/kanji/{docId}`
- `lessons/{lessonId}/vocab/{docId}`
- `lessons/{lessonId}/grammar/{docId}`
- `users/{uid}`
- `users/{uid}/progress/{progressId}`

## AI Studio Link

https://ai.studio/apps/6eff7007-ea6e-4e85-be55-67f77557f10d
