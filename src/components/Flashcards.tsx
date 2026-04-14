import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Loader2, RotateCcw } from 'lucide-react';
import { dataService } from '../services/dataService';
import { Lesson, ReviewItem, Vocabulary } from '../types';
import { useUser } from '../UserContext';
import { LessonPicker } from './LessonPicker';

interface DeckCard {
  id: string;
  lesson_id: number;
  prompt: string;
  answer: string;
  reading?: string;
}

const getSavedLessonId = () => {
  const saved = Number(localStorage.getItem('zenkyo:selectedLessonId'));
  return Number.isFinite(saved) && saved > 0 ? saved : 1;
};

export const Flashcards: React.FC = () => {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState(getSavedLessonId());
  const [dueItems, setDueItems] = useState<ReviewItem[]>([]);
  const [lessonVocab, setLessonVocab] = useState<Vocabulary[]>([]);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const setSelectedLessonTarget = (lessonId: number) => {
    localStorage.setItem('zenkyo:selectedLessonId', String(lessonId));
    window.dispatchEvent(new CustomEvent('zenkyo:lessonSelected', { detail: { lessonId } }));
    setSelectedLesson(lessonId);
  };

  useEffect(() => {
    const handleLessonSelected = (event: Event) => {
      const customEvent = event as CustomEvent<{ lessonId?: number }>;
      const lessonId = Number(customEvent.detail?.lessonId);
      if (Number.isFinite(lessonId)) {
        setSelectedLesson(lessonId);
      }
    };

    window.addEventListener('zenkyo:lessonSelected', handleLessonSelected as EventListener);
    return () => window.removeEventListener('zenkyo:lessonSelected', handleLessonSelected as EventListener);
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const fetchedLessons = await dataService.getLessons();
      const fetchedVocab = await dataService.getVocabByLesson(selectedLesson);
      const due = user?.uid ? await dataService.getDueReviews(user.uid) : [];

      setLessons(fetchedLessons);
      setLessonVocab(fetchedVocab);
      setDueItems(due.filter((item) => item.item_type === 'vocab'));
      setIndex(0);
      setShowAnswer(false);
      setLoading(false);
    };

    load();
  }, [selectedLesson, user?.uid]);

  const deck = useMemo<DeckCard[]>(() => {
    if (dueItems.length > 0) {
      return dueItems.map((item) => ({
        id: item.id,
        lesson_id: item.lesson_id,
        prompt: item.prompt || item.item_id,
        answer: item.answer || 'Review this item'
      }));
    }

    return lessonVocab.map((item) => ({
      id: item.id,
      lesson_id: item.lesson_id,
      prompt: item.word,
      answer: item.meaning_en,
      reading: item.reading
    }));
  }, [dueItems, lessonVocab]);

  const card = deck[index];

  const review = async (quality: 0 | 1 | 2) => {
    if (!user?.uid || !card) return;
    await dataService.reviewItem(user.uid, card.id, 'vocab', card.lesson_id, quality, {
      prompt: card.prompt,
      answer: card.answer
    });

    setShowAnswer(false);
    setIndex((prev) => (prev + 1 >= deck.length ? 0 : prev + 1));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black tracking-tighter">Flashcards</h2>
          <p className="text-[var(--text-muted)]">{dueItems.length > 0 ? `${dueItems.length} due review cards` : 'No due cards, using lesson deck fallback'}</p>
        </div>
        <LessonPicker lessons={lessons} value={selectedLesson} onChange={setSelectedLessonTarget} />
      </div>

      {deck.length === 0 ? (
        <div className="card-zen p-12 text-center text-[var(--text-muted)]">
          No cards available for this lesson yet.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="card-zen p-8 md:p-12 min-h-[300px] md:min-h-[360px] flex flex-col items-center justify-center text-center gap-4">
            <p className="label-zen text-primary">Card {index + 1} / {deck.length}</p>
            <div className="text-5xl md:text-7xl font-black tracking-tight text-primary">{card.prompt}</div>
            {card.reading && <p className="text-xl text-[var(--text-muted)]">{card.reading}</p>}
            {showAnswer && <p className="text-3xl md:text-4xl font-black">{card.answer}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => setIndex((p) => Math.max(0, p - 1))} className="p-3 rounded-xl bg-[var(--surface-variant)]">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => setShowAnswer((p) => !p)} className="px-6 py-3 rounded-xl bg-primary text-white font-bold">
              {showAnswer ? 'Hide Answer' : 'Show Answer'}
            </button>
            <button onClick={() => setIndex((p) => Math.min(deck.length - 1, p + 1))} className="p-3 rounded-xl bg-[var(--surface-variant)]">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => review(0)} className="px-5 py-2 rounded-xl bg-secondary text-white font-bold">Again</button>
            <button onClick={() => review(1)} className="px-5 py-2 rounded-xl bg-[var(--surface-variant)] font-bold">Good</button>
            <button onClick={() => review(2)} className="px-5 py-2 rounded-xl bg-tertiary text-white font-bold">Easy</button>
          </div>
        </div>
      )}
    </div>
  );
};
