import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ChevronRight, 
  PenTool, 
  BookOpen, 
  Star,
  Zap,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Kanji, Lesson } from '../types';
import { dataService } from '../services/dataService';

import { speechService } from '../services/speechService';
import { LessonPicker } from './LessonPicker';
import { StrokePractice, StrokeStep } from './StrokePractice';

const getSavedLessonId = () => {
  const saved = Number(localStorage.getItem('zenkyo:selectedLessonId'));
  return Number.isFinite(saved) && saved > 0 ? saved : 1;
};

export const KanjiMaster: React.FC = () => {
  const [kanjiList, setKanjiList] = useState<Kanji[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<number>(getSavedLessonId());
  const [selectedKanji, setSelectedKanji] = useState<Kanji | null>(null);
  const [detailTab, setDetailTab] = useState<'overview' | 'practice' | 'examples'>('overview');
  const [loading, setLoading] = useState(true);

  const buildKanjiSteps = (kanji: Kanji): StrokeStep[] => {
    const count = Math.max(2, Math.min(8, kanji.character.length + (kanji.kunyomi.length || 1) + 1));
    return Array.from({ length: count }, (_, i) => ({
      order: i + 1,
      instruction: `Stroke ${i + 1} for ${kanji.character}`,
      direction: i % 2 === 0 ? 'Top to Bottom' : 'Left to Right'
    }));
  };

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
      const [fetchedLessons, fetchedKanji] = await Promise.all([
        dataService.getLessons(),
        dataService.getKanjiByLesson(selectedLesson)
      ]);
      setLessons(fetchedLessons);
      setKanjiList(fetchedKanji);
      setSelectedKanji(fetchedKanji[0] || null);
      setLoading(false);
    };
    loadData();
  }, [selectedLesson]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10">
      {/* Left: Kanji Grid */}
      <div className="xl:col-span-8 flex flex-col gap-8 overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-4xl font-black tracking-tighter">Kanji Master</h2>
            <LessonPicker lessons={lessons} value={selectedLesson} onChange={setSelectedLessonTarget} />
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input 
                type="text" 
                placeholder="Search kanji..."
                className="input-zen pl-12 py-2 text-sm w-64"
              />
            </div>
            <button className="p-3 bg-[var(--surface-variant)] rounded-xl hover:opacity-80 transition-all">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-4 space-y-8 scrollbar-hide">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {kanjiList.map((kanji, i) => (
                <motion.button
                  key={kanji.character}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedKanji(kanji)}
                  className={cn(
                    "aspect-square card-zen flex flex-col items-center justify-center gap-4 group relative overflow-hidden border-2 border-transparent",
                    selectedKanji?.character === kanji.character ? "border-primary bg-primary/5" : ""
                  )}
                >
                  <div className="text-6xl font-black group-hover:scale-110 transition-transform duration-300">{kanji.character}</div>
                  <div className="label-zen text-center">{kanji.meaning_en}</div>
                  
                  {/* Progress indicator */}
                  <div className="absolute bottom-0 left-0 h-1.5 bg-primary/20 w-full">
                    <div className="h-full bg-primary" style={{ width: i % 3 === 0 ? '100%' : '0%' }} />
                  </div>
                </motion.button>
              ))}
              {kanjiList.length === 0 && (
                <div className="col-span-4 text-center py-20 text-[var(--text-muted)]">
                  No kanji found for this lesson.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Kanji Details */}
      <div className="xl:col-span-4">
        <AnimatePresence mode="wait">
          {selectedKanji ? (
            <motion.div
              key={selectedKanji.character}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="card-zen h-full flex flex-col gap-8 sticky top-0"
            >
              <div className="flex flex-col items-center gap-8">
                <div className="w-48 h-48 bg-[var(--surface-variant)] rounded-[2.5rem] flex items-center justify-center text-9xl font-black text-primary border-4 border-primary/10 shadow-2xl shadow-primary/5">
                  {selectedKanji.character}
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-4xl font-black tracking-tighter">{selectedKanji.meaning_en}</h3>
                  <p className="text-xl font-bengali text-primary font-bold">{selectedKanji.meaning_bn}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button onClick={() => setDetailTab('overview')} className={`px-4 py-2 rounded-xl font-bold ${detailTab === 'overview' ? 'bg-primary text-white' : 'bg-[var(--surface-variant)]'}`}>Overview</button>
                <button onClick={() => setDetailTab('practice')} className={`px-4 py-2 rounded-xl font-bold ${detailTab === 'practice' ? 'bg-primary text-white' : 'bg-[var(--surface-variant)]'}`}>Practice</button>
                <button onClick={() => setDetailTab('examples')} className={`px-4 py-2 rounded-xl font-bold ${detailTab === 'examples' ? 'bg-primary text-white' : 'bg-[var(--surface-variant)]'}`}>Examples</button>
              </div>

              <div className="space-y-8 flex-1 overflow-y-auto pr-2">
                {detailTab === 'overview' && (
                  <div className="space-y-4">
<div 
  onClick={() => handleSpeak(selectedKanji.onyomi[0])}
  className="p-6 bg-[var(--surface-variant)] rounded-3xl cursor-pointer hover:opacity-80 transition-all"
>
  <p className="label-zen text-primary mb-2">Onyomi (Chinese Reading)</p>
  <p className="text-2xl font-black tracking-tight">{selectedKanji.onyomi.join(', ')}</p>
</div>
<div 
  onClick={() => handleSpeak(selectedKanji.kunyomi[0])}
  className="p-6 bg-[var(--surface-variant)] rounded-3xl cursor-pointer hover:opacity-80 transition-all"
>
  <p className="label-zen text-tertiary mb-2">Kunyomi (Japanese Reading)</p>
  <p className="text-2xl font-black tracking-tight">{selectedKanji.kunyomi.join(', ')}</p>
</div>
                  </div>
                )}

                {detailTab === 'practice' && (
                  <StrokePractice symbol={selectedKanji.character} steps={buildKanjiSteps(selectedKanji)} title="Kanji Stroke Guide" />
                )}

                {detailTab === 'examples' && (
                  <div className="space-y-4">
                    <p className="label-zen">Example Usage</p>
                    {(selectedKanji.examples || []).map((example, idx) => (
                      <div key={`${selectedKanji.id}_ex_${idx}`} className="p-5 rounded-2xl bg-[var(--surface-variant)] space-y-1">
                        <p className="text-2xl font-black">{example.jp}</p>
                        <p className="text-sm text-[var(--text-muted)]">{example.en}</p>
                        <p className="text-sm font-bengali text-primary">{example.bn}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setDetailTab('practice')} className="btn-primary flex items-center justify-center gap-3 py-5">
                  <PenTool className="w-6 h-6" />
                  <span>Practice</span>
                </button>
                <button onClick={() => setDetailTab('examples')} className="btn-ghost bg-[var(--surface-variant)] flex items-center justify-center gap-3 py-5">
                  <BookOpen className="w-6 h-6" />
                  <span>Examples</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="card-zen h-full flex flex-col items-center justify-center text-center p-12 space-y-8">
              <div className="w-32 h-32 bg-[var(--surface-variant)] rounded-full flex items-center justify-center">
                <Star className="w-12 h-12 text-[var(--text-muted)] opacity-20" />
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl font-black tracking-tighter">Select a Kanji</h3>
                <p className="text-[var(--text-muted)] leading-relaxed">
                  Click on any kanji from the grid to see detailed readings, Bengali mnemonics, and practice stroke order.
                </p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
