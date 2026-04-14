export type Language = 'en' | 'bn' | 'jp';
export type Theme = 'light' | 'dark';
export type ItemType = 'kanji' | 'vocab' | 'grammar' | 'kana';
export type Screen = 'dashboard' | 'hiragana' | 'katakana' | 'kanji' | 'vocabulary' | 'grammar' | 'quiz' | 'flashcards' | 'lesson' | 'profile' | 'settings';

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  language: Language;
  theme: Theme;
  streak: number;
  lastActive: string;
  xp: number;
  level: number;
  role?: 'user' | 'admin';
}

export interface Lesson {
  id: number;
  title: string;
  description?: string;
  order?: number;
  lessonNumber?: number;
  level?: string;
}

export interface Kanji {
  id: string;
  character: string;
  meaning_en: string;
  meaning_bn: string;
  onyomi: string[];
  kunyomi: string[];
  stroke_order_url?: string;
  mnemonic_en?: string;
  mnemonic_bn?: string;
  examples?: {
    jp: string;
    en: string;
    bn: string;
  }[];
  lesson_id: number;
}

export interface Vocabulary {
  id: string;
  word: string;
  reading: string;
  meaning_en: string;
  meaning_bn: string;
  audio_url?: string;
  type: string;
  lesson_id: number;
}

export interface Grammar {
  id: string;
  title: string;
  explanation_en: string;
  explanation_bn: string;
  examples: {
    jp: string;
    en: string;
    bn: string;
  }[];
  lesson_id: number;
}

export interface UserProgress {
  id: string;
  uid: string;
  item_id: string;
  item_type: ItemType;
  mastery_level: number;
  last_reviewed: string;
  next_review: string;
  lesson_id?: number;
  status?: 'review' | 'mastered';
  score_history?: number[];
}

export interface ReviewItem {
  id: string;
  uid: string;
  item_id: string;
  item_type: ItemType;
  lesson_id: number;
  ease: number;
  interval: number;
  repetitions: number;
  nextReview: string;
  lastReviewed: string;
  prompt?: string;
  answer?: string;
}

export interface QuizAttempt {
  id: string;
  uid: string;
  lesson_id: number;
  total: number;
  correct: number;
  accuracy: number;
  created_at: string;
  weak_area: ItemType | 'mixed';
}

export interface DashboardInsights {
  dueReviews: number;
  continueLessonId: number;
  weakArea: ItemType | 'mixed';
  wordOfTheDay: {
    word: string;
    reading?: string;
    meaning_en: string;
    meaning_bn: string;
  } | null;
}
