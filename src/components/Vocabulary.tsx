import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw,
  BookOpen,
  CheckCircle2,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Vocabulary as VocabType, Lesson } from '../types';
import { dataService } from '../services/dataService';
import { useUser } from '../UserContext';
import { LessonPicker } from './LessonPicker';

import { speechService } from '../services/speechService';

interface VocabularyProps {
  dueOnly?: boolean;
}

const getSavedLessonId = () => {
  const saved = Number(localStorage.getItem('zenkyo:selectedLessonId'));
  return Number.isFinite(saved) && saved > 0 ? saved : 1;
};

export const Vocabulary: React.FC<VocabularyProps> = ({ dueOnly = false }) => {
  const { user } = useUser();
  const [vocabList, setVocabList] = useState<VocabType[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<number>(getSavedLessonId());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSavingReview, setIsSavingReview] = useState(false);

  const handleSpeak = (text: string) => {
    speechService.speak(text);
  };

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
    const loadData = async () => {
      setLoading(true);
      const fetchedLessons = await dataService.getLessons();
      let fetchedVocab: VocabType[] = [];

      if (dueOnly && user?.uid) {
        const dueReviews = await dataService.getDueReviews(user.uid);
        fetchedVocab = dueReviews
          .filter((item) => item.item_type === 'vocab')
          .map((item) => ({
            id: item.item_id,
            word: item.prompt || item.item_id,
            reading: `Lesson ${item.lesson_id}`,
            meaning_en: item.answer || 'Review item',
            meaning_bn: 'রিভিউ আইটেম',
            type: 'Review',
            lesson_id: item.lesson_id
          }));

        if (fetchedVocab.length === 0) {
          fetchedVocab = await dataService.getVocabByLesson(selectedLesson);
        }
      } else {
        fetchedVocab = await dataService.getVocabByLesson(selectedLesson);
      }

      setLessons(fetchedLessons);
      setVocabList(fetchedVocab);
      setCurrentIndex(0);
      setIsFlipped(false);
      setLoading(false);
    };
    loadData();
  }, [selectedLesson, dueOnly, user?.uid]);

  const currentWord = vocabList[currentIndex];

  const nextWord = () => {
    if (currentIndex < vocabList.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  const prevWord = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  const reviewCurrentWord = async (quality: 0 | 1 | 2) => {
    if (!user?.uid || !currentWord) return;
    setIsSavingReview(true);
    await dataService.reviewItem(user.uid, currentWord.id, 'vocab', currentWord.lesson_id, quality, {
      prompt: currentWord.word,
      answer: currentWord.meaning_en
    });
    setIsSavingReview(false);
    nextWord();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 zen-nocturne-bg rounded-3xl p-4 md:p-6">
      <section className="card-zen zen-glass p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-tertiary/10" />
        <div className="relative z-10 lg:col-span-7 space-y-3">
          <p className="label-zen text-primary">Daily Deck</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter">
            {dueOnly ? 'Review Queue' : 'Vocabulary Deck'}
          </h2>
          <p className="text-[var(--text-muted)] max-w-2xl">
            Bengali-first memory cues with fast listening and spaced review loops.
          </p>
        </div>
        <div className="relative z-10 lg:col-span-5 zen-image-panel h-44 md:h-52 border border-white/10">
          <img
            src="https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80"
            alt="Japanese desk study scene"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 z-10 p-4 flex items-end">
            <p className="text-white font-bold">Immersive vocabulary context</p>
          </div>
        </div>
      </section>

    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10">
      {/* Left: Flashcard Area */}
      <div className="xl:col-span-8 flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-4xl font-black tracking-tighter">{dueOnly ? 'Flashcards' : 'Vocabulary'}</h2>
            <LessonPicker lessons={lessons} value={selectedLesson} onChange={setSelectedLessonTarget} />
          </div>
          <div className="flex items-center gap-4">
            <span className="label-zen">Progress</span>
            <div className="w-32 h-2 bg-[var(--surface-variant)] rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: vocabList.length > 0 ? `${((currentIndex + 1) / vocabList.length) * 100}%` : '0%' }}
              />
            </div>
            <span className="text-sm font-bold">{vocabList.length > 0 ? currentIndex + 1 : 0} / {vocabList.length}</span>
          </div>
        </div>

        {vocabList.length > 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-8">
            <div 
              className="relative w-full max-w-xl aspect-[4/3] cursor-pointer perspective-1000"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <motion.div 
                className="w-full h-full transition-all duration-500 preserve-3d"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
              >
                {/* Front */}
                <div className="absolute inset-0 card-zen zen-glass p-6 md:p-12 flex flex-col items-center justify-center gap-6 md:gap-8 backface-hidden shadow-2xl">
                  <div className="text-6xl md:text-8xl font-black tracking-tighter text-primary text-center">{currentWord.word}</div>
                  <div className="text-lg md:text-2xl font-serif italic text-[var(--text-muted)] text-center">{currentWord.reading}</div>
                  <div className="absolute top-8 right-8 flex gap-4">
<button 
  onClick={(e) => {
    e.stopPropagation();
    handleSpeak(currentWord.word);
  }}
  className="p-3 bg-[var(--surface-variant)] rounded-xl hover:text-primary transition-all"
>
  <Volume2 className="w-6 h-6" />
</button>
                    <button className="p-3 bg-[var(--surface-variant)] rounded-xl hover:text-primary transition-all">
                      <Star className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="label-zen mt-8 text-primary/40">Click to reveal meaning</div>
                </div>

                {/* Back */}
                <div className="absolute inset-0 card-zen zen-glass p-6 md:p-12 flex flex-col items-center justify-center gap-6 md:gap-8 backface-hidden shadow-2xl rotate-y-180 bg-primary/5">
                  <div className="space-y-2 text-center">
                    <div className="label-zen">English</div>
                    <div className="text-3xl md:text-5xl font-black">{currentWord.meaning_en}</div>
                  </div>
                  <div className="space-y-2 text-center">
                    <div className="label-zen">Bengali</div>
                    <div className="text-2xl md:text-4xl font-bold font-bengali">{currentWord.meaning_bn}</div>
                  </div>
                  <div className="px-6 py-2 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-widest">
                    {currentWord.type}
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="flex items-center gap-4 md:gap-8">
              <button 
                onClick={prevWord}
                disabled={currentIndex === 0}
                className="p-6 rounded-3xl bg-[var(--surface-variant)] hover:opacity-80 disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button 
                onClick={() => setIsFlipped(!isFlipped)}
                className="px-6 md:px-12 py-4 md:py-5 rounded-3xl bg-primary text-white font-black text-base md:text-xl shadow-xl shadow-primary/20 hover:scale-105 transition-all"
              >
                {isFlipped ? 'Show Word' : 'Show Meaning'}
              </button>
              <button 
                onClick={nextWord}
                disabled={currentIndex === vocabList.length - 1}
                className="p-6 rounded-3xl bg-[var(--surface-variant)] hover:opacity-80 disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </div>

            {user?.uid && (
              <div className="flex flex-wrap items-center gap-3 md:gap-4">
                <button
                  onClick={() => reviewCurrentWord(0)}
                  disabled={isSavingReview}
                  className="px-8 py-3 rounded-2xl bg-secondary text-white font-bold disabled:opacity-60"
                >
                  Again
                </button>
                <button
                  onClick={() => reviewCurrentWord(1)}
                  disabled={isSavingReview}
                  className="px-8 py-3 rounded-2xl bg-[var(--surface-variant)] font-bold disabled:opacity-60"
                >
                  Good
                </button>
                <button
                  onClick={() => reviewCurrentWord(2)}
                  disabled={isSavingReview}
                  className="px-8 py-3 rounded-2xl bg-tertiary text-white font-bold disabled:opacity-60"
                >
                  Easy
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-muted)] gap-3">
            <p>{dueOnly ? 'No due flashcards right now.' : 'No vocabulary found for this lesson.'}</p>
            {dueOnly && <p className="text-sm">Try selecting a lesson to practice and generate due reviews.</p>}
          </div>
        )}
      </div>

      {/* Right: Word List */}
      <div className="xl:col-span-4 flex flex-col gap-8 overflow-hidden">
        <h3 className="text-3xl font-black tracking-tighter">Lesson Deck</h3>
        <div className="card-zen zen-glass p-5 space-y-2">
          <p className="label-zen text-tertiary">Culture Note</p>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Pair each word with a short phrase in Bengali and Japanese for faster retention.
            Example: みず → জল → 水をください.
          </p>
        </div>
        <div className="flex-1 overflow-y-auto pr-4 space-y-6 scrollbar-hide">
          {vocabList.map((word, i) => (
            <motion.div
              key={word.word}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "p-6 card-zen flex items-center justify-between cursor-pointer group border-2 border-transparent",
                i === currentIndex 
                  ? "border-primary bg-primary/5 shadow-lg shadow-primary/5" 
                  : "bg-[var(--surface-color)] hover:bg-[var(--surface-variant)]"
              )}
              onClick={() => {
                setCurrentIndex(i);
                setIsFlipped(false);
              }}
            >
              <div className="space-y-1">
                <div className="text-2xl font-black group-hover:text-primary transition-colors">{word.word}</div>
                <div className="label-zen text-[var(--text-muted)]">{word.reading}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black font-bengali text-primary">{word.meaning_bn}</div>
                <div className="label-zen opacity-40">{word.type}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
    </div>
  );
};
