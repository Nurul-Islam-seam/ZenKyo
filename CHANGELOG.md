# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]
### Added
- GitHub CI workflow for lint and build checks.
- PR and issue templates for repository hygiene.
- Phase-based implementation plan and smoke-test checklist.
- Flashcards navigation and due-review mode.
- SRS review scheduling (`Again`, `Good`, `Easy`) with persisted review metadata.
- Dashboard insights: due reviews, weak area, continue lesson, and dynamic word of the day.
- Quiz attempt analytics persisted per user.
- Global runtime error fallback wrapper.

### Changed
- Data layer now supports `lessons/{lessonId}/kanji|vocab|grammar` with backward-compatible fallback.
- Seed process now writes lesson subcollections in addition to top-level datasets.
- Progress writes moved to `users/{uid}/progress` with fallback reads for legacy path.
- Firestore rules extended for lesson subcollections and user progress/reviews.

### Fixed
- Quiz option generation edge cases for sparse datasets.
- Duplicate seed overwrite risk by using stable document IDs.
- Profile screen context field mismatch and invalid progress field usage.
