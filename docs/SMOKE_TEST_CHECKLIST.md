# ZenKyo Smoke Test Checklist

## Authentication
- [ ] Google login works
- [ ] ID/password admin login works (`admin` / `admin1`)
- [ ] Logout clears session and returns to login screen

## Data and Lessons
- [ ] Lessons 1-50 appear in lesson selector
- [ ] Lesson page loads without empty/error state after seeding
- [ ] Kanji module shows content for selected lesson
- [ ] Vocabulary module shows content for selected lesson
- [ ] Grammar module shows content for selected lesson

## Quiz and Flashcards
- [ ] Quiz generates questions for selected lesson
- [ ] Quiz completes and records analytics
- [ ] Flashcards screen shows due items when available
- [ ] Again/Good/Easy review actions update schedule

## Dashboard Intelligence
- [ ] Continue Learning reflects progress
- [ ] Due Reviews count updates
- [ ] Word of the Day renders from real data
- [ ] Weak area label updates after quiz attempts

## Themes and Settings
- [ ] Dark/light toggle works
- [ ] Theme persists after refresh
- [ ] Language selection updates profile

## Safety States
- [ ] Loading state visible during data fetch
- [ ] Empty state visible with clear message
- [ ] Error fallback screen appears for unhandled runtime failures

## Build and Release
- [ ] `npm run lint` passes
- [ ] `npm run build` passes
- [ ] Firestore rules deployed
- [ ] Seed action run successfully for lessons and subcollections
