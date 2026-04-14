import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  RotateCcw,
  Award,
  Clock,
  Loader2,
  Trophy,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { dataService } from '../services/dataService';
import { Lesson, Vocabulary, Kanji } from '../types';
import { useUser } from '../UserContext';
import { LessonPicker } from './LessonPicker';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  type: 'vocab' | 'kanji';
}

const getSavedLessonId = () => {
  const saved = Number(localStorage.getItem('zenkyo:selectedLessonId'));
  return Number.isFinite(saved) && saved > 0 ? saved : 1;
};

const shuffled = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5);

const buildOptions = (correct: string, pool: string[]): string[] => {
  const distractors = shuffled(pool.filter((item) => item !== correct)).slice(0, 3);
  return shuffled([correct, ...distractors]);
};

export const Quiz: React.FC = () => {
  const { user } = useUser();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<number>(getSavedLessonId());
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [incorrectByType, setIncorrectByType] = useState<{ vocab: number; kanji: number }>({ vocab: 0, kanji: 0 });
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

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
    const loadLessons = async () => {
      const fetchedLessons = await dataService.getLessons();
      setLessons(fetchedLessons);
    };
    loadLessons();
  }, []);

  useEffect(() => {
    const loadQuestions = async () => {
      setLoading(true);
      const [vocab, kanji] = await Promise.all([
        dataService.getVocabByLesson(selectedLesson),
        dataService.getKanjiByLesson(selectedLesson)
      ]);

      const newQuestions: Question[] = [];
      
      // Generate vocab questions
      vocab.forEach(v => {
        const options = buildOptions(v.meaning_en, vocab.map((item) => item.meaning_en));
        newQuestions.push({
          id: `v_${v.word}`,
          question: `What is the meaning of "${v.word}"?`,
          options,
          correctAnswer: v.meaning_en,
          type: 'vocab'
        });
      });

      // Generate kanji questions
      kanji.forEach(k => {
        const options = buildOptions(k.meaning_en, kanji.map((item) => item.meaning_en));
        newQuestions.push({
          id: `k_${k.character}`,
          question: `What is the meaning of "${k.character}"?`,
          options,
          correctAnswer: k.meaning_en,
          type: 'kanji'
        });
      });

      setQuestions(newQuestions.sort(() => Math.random() - 0.5).slice(0, 10));
      setCurrentIndex(0);
      setScore(0);
      setIsFinished(false);
      setSelectedAnswer(null);
      setIncorrectByType({ vocab: 0, kanji: 0 });
      setLoading(false);
    };
    loadQuestions();
  }, [selectedLesson]);

  useEffect(() => {
    if (loading || isFinished) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, isFinished]);

  useEffect(() => {
    const saveAttempt = async () => {
      if (!isFinished || !user?.uid || questions.length === 0) return;
      const weakArea = incorrectByType.kanji === incorrectByType.vocab
        ? 'mixed'
        : incorrectByType.kanji > incorrectByType.vocab
          ? 'kanji'
          : 'vocab';
      await dataService.recordQuizAttempt(user.uid, selectedLesson, questions.length, score, weakArea);
    };

    saveAttempt();
  }, [isFinished, user?.uid, selectedLesson, questions.length, score, incorrectByType]);

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);
    if (answer === questions[currentIndex].correctAnswer) {
      setScore(prev => prev + 1);
      if (user?.uid) {
        const q = questions[currentIndex];
        dataService.reviewItem(user.uid, q.id, q.type, selectedLesson, 2, {
          prompt: q.question,
          answer: q.correctAnswer
        });
      }
    } else {
      const q = questions[currentIndex];
      setIncorrectByType((prev) => ({ ...prev, [q.type]: prev[q.type] + 1 }));
      if (user?.uid) {
        dataService.reviewItem(user.uid, q.id, q.type, selectedLesson, 0, {
          prompt: q.question,
          answer: q.correctAnswer
        });
      }
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      setIsFinished(true);
    }
  };

  const resetQuiz = () => {
    setCurrentIndex(0);
    setScore(0);
    setIsFinished(false);
    setSelectedAnswer(null);
    setElapsedSeconds(0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-8">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-black tracking-tighter">No Quiz Available</h2>
          <p className="text-xl text-[var(--text-muted)] font-serif italic">Please select another lesson or seed data.</p>
        </div>
        <select 
          value={selectedLesson}
          onChange={(e) => setSelectedLesson(Number(e.target.value))}
          className="bg-transparent border-none text-primary font-serif italic text-2xl outline-none cursor-pointer"
        >
          {lessons.map(l => (
            <option key={l.id} value={l.id} className="bg-[var(--surface-color)] text-[var(--text-color)]">
              Lesson {l.id}: {l.title}
            </option>
          ))}
          {lessons.length === 0 && <option value={1}>Lesson 1</option>}
        </select>
      </div>
    );
  }

  if (isFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto card-zen p-16 text-center space-y-12"
      >
        <div className="space-y-4">
          <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <Trophy className="w-16 h-16 text-primary" />
          </div>
          <h2 className="text-5xl font-black tracking-tighter">Quiz Complete!</h2>
          <p className="text-xl text-[var(--text-muted)] font-serif italic">You've mastered some new concepts today.</p>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="p-8 bg-[var(--surface-variant)] rounded-3xl">
            <p className="text-4xl font-black text-primary">{Math.round((score / questions.length) * 100)}%</p>
            <p className="label-zen">Accuracy</p>
          </div>
          <div className="p-8 bg-[var(--surface-variant)] rounded-3xl">
            <p className="text-4xl font-black text-tertiary">+{score * 10} XP</p>
            <p className="label-zen">XP Earned</p>
          </div>
        </div>

        <div className="flex gap-6">
          <button 
            onClick={resetQuiz}
            className="flex-1 py-5 rounded-3xl bg-[var(--surface-variant)] font-black flex items-center justify-center gap-4 hover:opacity-80 transition-all"
          >
            <RotateCcw className="w-6 h-6" />
            <span>Try Again</span>
          </button>
          <button className="flex-1 py-5 rounded-3xl bg-primary text-white font-black flex items-center justify-center gap-4 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <span>Next Lesson</span>
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </motion.div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const promptToken = currentQuestion.question.match(/"(.+?)"/)?.[1] ?? '?';
  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const seconds = String(elapsedSeconds % 60).padStart(2, '0');

  return (
    <div className="max-w-6xl mx-auto space-y-8 zen-nocturne-bg rounded-3xl p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 zen-glass rounded-2xl p-4 md:p-5">
        <div className="space-y-1">
          <h2 className="text-4xl font-black tracking-tighter">Mastery Quiz</h2>
          <LessonPicker lessons={lessons} value={selectedLesson} onChange={setSelectedLessonTarget} />
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <div className="flex items-center gap-3 text-[var(--text-muted)]">
            <Clock className="w-5 h-5" />
            <span className="font-bold">{minutes}:{seconds}</span>
          </div>
          <div className="w-32 md:w-48 h-2 bg-[var(--surface-variant)] rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-500" 
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
          <span className="text-sm font-bold">{currentIndex + 1} / {questions.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <p className="label-zen text-primary">Question {currentIndex + 1}</p>
          <h3 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight">
            এই অক্ষরটি <span className="text-primary">কী?</span>
          </h3>
          <div className="card-zen zen-glass rounded-3xl min-h-[18rem] md:min-h-[22rem] flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-tertiary/10" />
            <span className="text-7xl md:text-9xl font-black relative z-10 text-[var(--text-color)]">{promptToken}</span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">{currentQuestion.question}</p>
        </div>

        <div className="lg:col-span-7 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:gap-5">
          {currentQuestion.options.map((option, i) => {
            const isCorrect = option === currentQuestion.correctAnswer;
            const isSelected = option === selectedAnswer;
            
            let bgClass = "bg-[var(--surface-color)] border-transparent";
            if (selectedAnswer) {
              if (isCorrect) bgClass = "bg-tertiary/10 border-tertiary text-tertiary";
              else if (isSelected) bgClass = "bg-primary/10 border-primary text-primary";
            }

            return (
              <motion.button
                key={option}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => handleAnswer(option)}
                disabled={!!selectedAnswer}
                className={cn(
                  "p-5 md:p-6 rounded-2xl border text-lg md:text-2xl font-bold text-left transition-all flex items-center justify-between gap-4 group zen-glass",
                  bgClass,
                  !selectedAnswer && 'hover:bg-[var(--surface-variant)] hover:translate-x-1'
                )}
              >
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-lg bg-[var(--surface-variant)] text-primary text-sm grid place-items-center">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{option}</span>
                </div>
                {selectedAnswer && isCorrect && <CheckCircle2 className="w-8 h-8" />}
                {selectedAnswer && isSelected && !isCorrect && <XCircle className="w-8 h-8" />}
              </motion.button>
            );
          })}
        </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedAnswer && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center pt-8"
          >
            <button 
              onClick={nextQuestion}
              className="btn-primary px-16 py-6 text-xl flex items-center gap-4 shadow-2xl shadow-primary/20"
            >
              <span>{currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}</span>
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
