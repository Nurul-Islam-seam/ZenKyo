import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ChevronRight, 
  Languages, 
  BookOpen, 
  Star,
  Zap,
  CheckCircle2,
  Volume2,
  RotateCcw,
  ArrowRight,
  PlayCircle,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Grammar as GrammarType, Lesson } from '../types';
import { dataService } from '../services/dataService';
import { LessonPicker } from './LessonPicker';

const getSavedLessonId = () => {
  const saved = Number(localStorage.getItem('zenkyo:selectedLessonId'));
  return Number.isFinite(saved) && saved > 0 ? saved : 1;
};

import { speechService } from '../services/speechService';

export const Grammar: React.FC = () => {
  const [grammarList, setGrammarList] = useState<GrammarType[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<number>(getSavedLessonId());
  const [selectedPoint, setSelectedPoint] = useState<GrammarType | null>(null);
  const [loading, setLoading] = useState(true);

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
      const [fetchedLessons, fetchedGrammar] = await Promise.all([
        dataService.getLessons(),
        dataService.getGrammarByLesson(selectedLesson)
      ]);
      setLessons(fetchedLessons);
      setGrammarList(fetchedGrammar);
      setSelectedPoint(fetchedGrammar[0] || null);
      setLoading(false);
    };
    loadData();
  }, [selectedLesson]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10">
      {/* Left: Grammar List */}
      <div className="xl:col-span-5 flex flex-col gap-8 overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-4xl font-black tracking-tighter">Grammar Mastery</h2>
            <LessonPicker lessons={lessons} value={selectedLesson} onChange={setSelectedLessonTarget} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-4 space-y-6 scrollbar-hide">
          {grammarList.map((point, i) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => setSelectedPoint(point)}
              className={cn(
                "p-8 card-zen flex flex-col gap-6 cursor-pointer group border-2 border-transparent",
                selectedPoint?.title === point.title ? "border-primary bg-primary/5 shadow-lg shadow-primary/5" : ""
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[var(--surface-variant)] rounded-2xl flex items-center justify-center group-hover:bg-primary/20 transition-all">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <h4 className="text-2xl font-black tracking-tighter">{point.title}</h4>
                </div>
                <ChevronRight className="w-6 h-6 text-[var(--text-muted)] group-hover:translate-x-2 transition-all" />
              </div>
              {point.examples?.[0] && (
                <div className="flex flex-col gap-2">
                  <p className="text-xl font-bold text-[var(--text-muted)]">{point.examples[0].jp}</p>
                  <p className="text-lg font-bengali text-primary font-bold">{point.examples[0].bn}</p>
                </div>
              )}
            </motion.div>
          ))}
          {grammarList.length === 0 && (
            <div className="text-center py-20 text-[var(--text-muted)]">
              No grammar points found for this lesson.
            </div>
          )}
        </div>
      </div>

      {/* Right: Grammar Details */}
      <div className="xl:col-span-7">
        <AnimatePresence mode="wait">
          {selectedPoint ? (
            <motion.div
              key={selectedPoint.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card-zen h-full flex flex-col gap-8 p-6 md:p-10 xl:p-12 overflow-y-auto scrollbar-hide"
            >
              <div className="space-y-6">
                <span className="px-6 py-2 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-widest border border-primary/20">
                  N5 Grammar Point
                </span>
                <h3 className="text-5xl font-black tracking-tighter leading-tight">{selectedPoint.title}</h3>
                <div className="space-y-4">
                  <p className="text-2xl font-bengali text-primary font-bold leading-relaxed">
                    {selectedPoint.explanation_bn}
                  </p>
                  <p className="text-xl text-[var(--text-muted)] leading-relaxed">
                    {selectedPoint.explanation_en}
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                <h4 className="text-2xl font-black tracking-tighter flex items-center gap-4">
                  <PlayCircle className="w-8 h-8 text-tertiary" />
                  Example Sentences
                </h4>
                <div className="space-y-6">
                  {selectedPoint.examples.map((example, i) => (
                    <div key={i} className="p-8 bg-[var(--surface-variant)] rounded-3xl space-y-4 hover:opacity-80 transition-all group">
                      <div className="flex items-center justify-between">
                        <p className="text-3xl font-black tracking-tight">{example.jp}</p>
<button 
  onClick={() => handleSpeak(example.jp)}
  className="p-4 bg-white/10 rounded-full hover:bg-primary/20 transition-all"
>
  <Volume2 className="w-6 h-6 text-primary" />
</button>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xl font-bengali text-primary font-bold">{example.bn}</p>
                        <p className="text-lg text-[var(--text-muted)]">{example.en}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-10 border-t border-[var(--surface-variant)] flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex -space-x-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-12 h-12 rounded-full border-4 border-[var(--surface-color)] bg-[var(--surface-variant)] flex items-center justify-center text-xs font-bold">
                        {i}
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-[var(--text-muted)] font-bold">120 students mastered this</p>
                </div>
                <button className="btn-primary flex items-center gap-4 px-12 py-5 shadow-xl shadow-primary/20">
                  <span>Take Quiz</span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="card-zen h-full flex flex-col items-center justify-center text-center p-12 space-y-8">
              <div className="w-32 h-32 bg-[var(--surface-variant)] rounded-full flex items-center justify-center">
                <BookOpen className="w-12 h-12 text-[var(--text-muted)] opacity-20" />
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl font-black tracking-tighter">Select a Grammar Point</h3>
                <p className="text-[var(--text-muted)] leading-relaxed">
                  Choose a grammar rule from the list to see detailed explanations and examples in Bengali and English.
                </p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
