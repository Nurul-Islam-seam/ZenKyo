import { 
  db, 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  handleFirestoreError,
  OperationType
} from '../firebase';
import { Kanji, Vocabulary, Grammar, Lesson, UserProgress, ItemType, ReviewItem, QuizAttempt, DashboardInsights } from '../types';
import { FULL_LESSONS, FULL_KANJI, FULL_VOCAB, FULL_GRAMMAR } from '../data/curriculum';

const lessonDocId = (lessonId: number) => `lesson_${lessonId}`;
const isLocalSessionUid = (uid: string) => uid.startsWith('local_');

const mapSnapshot = <T,>(snapshot: Awaited<ReturnType<typeof getDocs>>): T[] => {
  return snapshot.docs.map((itemDoc) => {
    const data = itemDoc.data() as Record<string, unknown>;
    return { id: itemDoc.id, ...data } as T;
  });
};

const nowIso = () => new Date().toISOString();

const buildSrsSchedule = (repetitions: number, ease: number, quality: 0 | 1 | 2) => {
  let nextRepetitions = repetitions;
  let nextEase = ease;
  let interval = 1;

  if (quality === 0) {
    nextRepetitions = 0;
    nextEase = Math.max(1.3, ease - 0.2);
    interval = 1;
  } else if (quality === 1) {
    nextRepetitions = repetitions + 1;
    nextEase = Math.max(1.3, ease);
    interval = nextRepetitions <= 1 ? 1 : Math.round(nextRepetitions * nextEase);
  } else {
    nextRepetitions = repetitions + 1;
    nextEase = Math.min(3.0, ease + 0.15);
    interval = nextRepetitions <= 1 ? 3 : Math.round(nextRepetitions * nextEase * 1.5);
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  return {
    nextRepetitions,
    nextEase,
    interval,
    nextReview: nextDate.toISOString()
  };
};

const parseLessonNumberFromDocId = (docId: string): number | null => {
  const match = docId.match(/(\d+)/);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isFinite(value) ? value : null;
};

const normalizeLesson = (
  docId: string,
  raw: Record<string, unknown>
): Lesson => {
  const idFromField = typeof raw.id === 'number' ? raw.id : null;
  const lessonNumberFromField = typeof raw.lessonNumber === 'number' ? raw.lessonNumber : null;
  const orderFromField = typeof raw.order === 'number' ? raw.order : null;
  const parsedFromDocId = parseLessonNumberFromDocId(docId);
  const resolvedLessonNumber = lessonNumberFromField ?? idFromField ?? orderFromField ?? parsedFromDocId ?? 0;

  return {
    id: resolvedLessonNumber,
    lessonNumber: resolvedLessonNumber,
    title: typeof raw.title === 'string' ? raw.title : `Lesson ${resolvedLessonNumber}`,
    description: typeof raw.description === 'string' ? raw.description : '',
    order: orderFromField ?? resolvedLessonNumber,
    level: typeof raw.level === 'string' ? raw.level : 'N5'
  };
};

export const dataService = {
  // Lessons
  async getLessons(): Promise<Lesson[]> {
    try {
      const snapshot = await getDocs(collection(db, 'lessons'));

      if (snapshot.docs.length === 0) {
        return FULL_LESSONS;
      }

      return snapshot.docs
        .map((lessonDoc) => normalizeLesson(lessonDoc.id, lessonDoc.data()))
        .sort((a, b) => (a.lessonNumber ?? a.id) - (b.lessonNumber ?? b.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'lessons');
      return FULL_LESSONS;
    }
  },

  async getLessonContent(lessonId: number): Promise<{ kanji: Kanji[]; vocab: Vocabulary[]; grammar: Grammar[] }> {
    const [kanji, vocab, grammar] = await Promise.all([
      this.getKanjiByLesson(lessonId),
      this.getVocabByLesson(lessonId),
      this.getGrammarByLesson(lessonId)
    ]);

    return { kanji, vocab, grammar };
  },

  // Kanji
  async getKanjiByLesson(lessonId: number): Promise<Kanji[]> {
    try {
      const lessonPath = collection(db, 'lessons', lessonDocId(lessonId), 'kanji');
      const nestedSnapshot = await getDocs(lessonPath);
      if (nestedSnapshot.docs.length > 0) {
        return mapSnapshot<Kanji>(nestedSnapshot);
      }

      const q = query(collection(db, 'kanji'), where('lesson_id', '==', lessonId));
      const fallbackSnapshot = await getDocs(q);
      if (fallbackSnapshot.docs.length > 0) {
        return mapSnapshot<Kanji>(fallbackSnapshot);
      }

      return FULL_KANJI.filter((item) => item.lesson_id === lessonId);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'kanji');
      return FULL_KANJI.filter((item) => item.lesson_id === lessonId);
    }
  },

  // Vocabulary
  async getVocabByLesson(lessonId: number): Promise<Vocabulary[]> {
    try {
      const lessonPath = collection(db, 'lessons', lessonDocId(lessonId), 'vocab');
      const nestedSnapshot = await getDocs(lessonPath);
      if (nestedSnapshot.docs.length > 0) {
        return mapSnapshot<Vocabulary>(nestedSnapshot);
      }

      const q = query(collection(db, 'vocabulary'), where('lesson_id', '==', lessonId));
      const fallbackSnapshot = await getDocs(q);
      if (fallbackSnapshot.docs.length > 0) {
        return mapSnapshot<Vocabulary>(fallbackSnapshot);
      }

      return FULL_VOCAB.filter((item) => item.lesson_id === lessonId);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'vocabulary');
      return FULL_VOCAB.filter((item) => item.lesson_id === lessonId);
    }
  },

  // Grammar
  async getGrammarByLesson(lessonId: number): Promise<Grammar[]> {
    try {
      const lessonPath = collection(db, 'lessons', lessonDocId(lessonId), 'grammar');
      const nestedSnapshot = await getDocs(lessonPath);
      if (nestedSnapshot.docs.length > 0) {
        return mapSnapshot<Grammar>(nestedSnapshot);
      }

      const q = query(collection(db, 'grammar'), where('lesson_id', '==', lessonId));
      const fallbackSnapshot = await getDocs(q);
      if (fallbackSnapshot.docs.length > 0) {
        return mapSnapshot<Grammar>(fallbackSnapshot);
      }

      return FULL_GRAMMAR.filter((item) => item.lesson_id === lessonId);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'grammar');
      return FULL_GRAMMAR.filter((item) => item.lesson_id === lessonId);
    }
  },

  // User Progress
  async getUserProgress(uid: string): Promise<UserProgress[]> {
    try {
      if (isLocalSessionUid(uid)) {
        return [];
      }

      const nestedSnapshot = await getDocs(collection(db, 'users', uid, 'progress'));
      if (nestedSnapshot.docs.length > 0) {
        return mapSnapshot<UserProgress>(nestedSnapshot);
      }

      const q = query(collection(db, 'progress'), where('uid', '==', uid));
      const snapshot = await getDocs(q);
      return mapSnapshot<UserProgress>(snapshot);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'progress');
      return [];
    }
  },

  async updateProgress(uid: string, itemId: string, itemType: ItemType, masteryLevel: number, lessonId?: number): Promise<void> {
    try {
      if (isLocalSessionUid(uid)) {
        return;
      }

      const progressId = `${uid}_${itemId}`;
      const progressDoc = doc(db, 'users', uid, 'progress', progressId);
      const now = new Date().toISOString();
      
      // Basic SRS logic: mastery level 1 = 1 day, 2 = 3 days, 3 = 7 days, 4 = 14 days, 5 = 30 days
      const intervals = [0, 1, 3, 7, 14, 30];
      const nextReview = new Date();
      nextReview.setDate(nextReview.getDate() + intervals[Math.min(masteryLevel, intervals.length - 1)]);

      await setDoc(progressDoc, {
        uid,
        item_id: itemId,
        item_type: itemType,
        mastery_level: masteryLevel,
        last_reviewed: now,
        next_review: nextReview.toISOString(),
        status: masteryLevel >= 4 ? 'mastered' : 'review',
        lesson_id: lessonId ?? null
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'progress');
    }
  },

  async reviewItem(
    uid: string,
    itemId: string,
    itemType: ItemType,
    lessonId: number,
    quality: 0 | 1 | 2,
    preview?: { prompt?: string; answer?: string }
  ): Promise<void> {
    try {
      if (isLocalSessionUid(uid)) {
        return;
      }

      const reviewDoc = doc(db, 'users', uid, 'reviews', `${itemType}_${itemId}`);
      const reviewSnapshot = await getDoc(reviewDoc);
      const existing = reviewSnapshot.exists() ? (reviewSnapshot.data() as Partial<ReviewItem>) : null;

      const schedule = buildSrsSchedule(existing?.repetitions || 0, existing?.ease || 2.5, quality);
      const currentTime = nowIso();

      await setDoc(reviewDoc, {
        uid,
        item_id: itemId,
        item_type: itemType,
        lesson_id: lessonId,
        ease: schedule.nextEase,
        interval: schedule.interval,
        repetitions: schedule.nextRepetitions,
        nextReview: schedule.nextReview,
        lastReviewed: currentTime,
        prompt: preview?.prompt || existing?.prompt || '',
        answer: preview?.answer || existing?.answer || ''
      }, { merge: true });

      const mastery = Math.min(5, Math.max(1, schedule.nextRepetitions + 1));
      await this.updateProgress(uid, itemId, itemType, mastery, lessonId);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/reviews`);
    }
  },

  async getDueReviews(uid: string): Promise<ReviewItem[]> {
    try {
      if (isLocalSessionUid(uid)) {
        return [];
      }

      const reviewSnapshot = await getDocs(collection(db, 'users', uid, 'reviews'));
      const now = new Date();

      return mapSnapshot<ReviewItem>(reviewSnapshot)
        .filter((item) => new Date(item.nextReview) <= now)
        .sort((a, b) => new Date(a.nextReview).getTime() - new Date(b.nextReview).getTime());
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/reviews`);
      return [];
    }
  },

  async recordQuizAttempt(
    uid: string,
    lessonId: number,
    total: number,
    correct: number,
    weakArea: ItemType | 'mixed'
  ): Promise<void> {
    try {
      if (isLocalSessionUid(uid)) {
        return;
      }

      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
      const attemptId = `${lessonId}_${Date.now()}`;

      await setDoc(doc(db, 'users', uid, 'quizAttempts', attemptId), {
        uid,
        lesson_id: lessonId,
        total,
        correct,
        accuracy,
        created_at: nowIso(),
        weak_area: weakArea
      } as Omit<QuizAttempt, 'id'>);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/quizAttempts`);
    }
  },

  async getDashboardInsights(uid: string): Promise<DashboardInsights> {
    try {
      if (isLocalSessionUid(uid)) {
        const lessons = await this.getLessons();
        const fallbackLesson = lessons[0]?.id || 1;
        return {
          dueReviews: 0,
          continueLessonId: fallbackLesson,
          weakArea: 'mixed',
          wordOfTheDay: null
        };
      }

      const [dueReviews, lessons, progress, quizAttempts, sampleVocab] = await Promise.all([
        this.getDueReviews(uid),
        this.getLessons(),
        this.getUserProgress(uid),
        getDocs(collection(db, 'users', uid, 'quizAttempts')),
        getDocs(query(collection(db, 'vocabulary')))
      ]);

      const lessonProgress = new Set(progress.map((p) => p.lesson_id).filter((id): id is number => typeof id === 'number'));
      const continueLesson = lessons.find((l) => !lessonProgress.has(l.id))?.id || 1;

      const quizData = mapSnapshot<QuizAttempt>(quizAttempts);
      const weakAreaFromQuiz = quizData.length > 0
        ? quizData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0].weak_area
        : 'mixed';

      const weakArea = weakAreaFromQuiz;

      const dueVocab = dueReviews.find((r) => r.item_type === 'vocab');
      const vocabList = mapSnapshot<Vocabulary>(sampleVocab);
      const pickedWord = dueVocab
        ? vocabList.find((v) => v.id === dueVocab.item_id)
        : vocabList[Math.floor(Math.random() * Math.max(1, vocabList.length))];

      return {
        dueReviews: dueReviews.length,
        continueLessonId: continueLesson,
        weakArea,
        wordOfTheDay: pickedWord
          ? {
              word: pickedWord.word,
              reading: pickedWord.reading,
              meaning_en: pickedWord.meaning_en,
              meaning_bn: pickedWord.meaning_bn
            }
          : null
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/dashboard`);
      return {
        dueReviews: 0,
        continueLessonId: 1,
        weakArea: 'mixed',
        wordOfTheDay: null
      };
    }
  }
};
