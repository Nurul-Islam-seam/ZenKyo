import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  PenTool, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Volume2, 
  CheckCircle2,
  BookOpen,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { dataService } from '../services/dataService';
import { Lesson as LessonType } from '../types';
import { LessonPicker } from './LessonPicker';
import { HIRAGANA_SET } from '../data/kana';

import { speechService } from '../services/speechService';
import { Screen } from '../types';

interface LessonProps {
  onScreenChange?: (screen: Screen) => void;
}

export const Lesson: React.FC<LessonProps> = () => {
  const [lessons, setLessons] = useState<LessonType[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<number>(1);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleSpeak = (text: string) => {
    speechService.speak(text);
  };

  const basicHiragana = useMemo(() => HIRAGANA_SET.filter((item) => item.category === 'basic'), []);

  useEffect(() => {
    const loadLessons = async () => {
      setLoading(true);
      const fetchedLessons = await dataService.getLessons();
      setLessons(fetchedLessons);
      if (fetchedLessons.length > 0) {
        const savedLesson = Number(localStorage.getItem('zenkyo:selectedLessonId'));
        const hasSavedLesson = Number.isFinite(savedLesson) && fetchedLessons.some((l) => l.id === savedLesson);
        setSelectedLessonId(hasSavedLesson ? savedLesson : fetchedLessons[0].id);
      }
      setLoading(false);
    };
    loadLessons();
  }, []);

  useEffect(() => {
    const onLessonSelected = (event: Event) => {
      const customEvent = event as CustomEvent<{ lessonId?: number }>;
      const lessonId = Number(customEvent.detail?.lessonId);
      if (!Number.isFinite(lessonId)) return;
      setSelectedLessonId(lessonId);
      setCurrentStep(0);
      clearCanvas();
    };

    window.addEventListener('zenkyo:lessonSelected', onLessonSelected as EventListener);
    return () => window.removeEventListener('zenkyo:lessonSelected', onLessonSelected as EventListener);
  }, []);

  useEffect(() => {
    setCurrentStep(0);
    clearCanvas();
  }, [selectedLessonId]);

  const hiragana = useMemo(() => {
    if (basicHiragana.length === 0) return [];
    const chunkSize = 5;
    const start = ((selectedLessonId - 1) * chunkSize) % basicHiragana.length;

    return Array.from({ length: chunkSize }, (_, idx) => {
      const item = basicHiragana[(start + idx) % basicHiragana.length];
      return {
        char: item.symbol,
        romaji: item.romaji,
        bengali: item.romaji,
        mnemonic: item.lessonHint
      };
    });
  }, [basicHiragana, selectedLessonId]);

  const activeLesson = lessons.find((lesson) => lesson.id === selectedLessonId);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? (e as React.TouchEvent).touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? (e as React.TouchEvent).touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;

    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#E63946';

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className="max-w-3xl mx-auto card-zen p-12 text-center space-y-6">
        <h2 className="text-4xl font-black tracking-tighter">No Lessons Found</h2>
        <p className="text-[var(--text-muted)]">
          Seed the Firestore <strong>lessons</strong> collection from Settings, then refresh this page.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 md:space-y-12">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-4xl font-black tracking-tighter">Interactive Lesson</h2>
          <LessonPicker
            lessons={lessons}
            value={selectedLessonId}
            onChange={(id) => {
              localStorage.setItem('zenkyo:selectedLessonId', String(id));
              window.dispatchEvent(new CustomEvent('zenkyo:lessonSelected', { detail: { lessonId: id } }));
              setSelectedLessonId(id);
              setCurrentStep(0);
            }}
          />
          <p className="text-sm text-[var(--text-muted)]">
            {activeLesson?.title || `Lesson ${selectedLessonId}`} • Practice set tuned for this lesson
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="w-64 h-2 bg-[var(--surface-variant)] rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-500" 
              style={{ width: `${((currentStep + 1) / hiragana.length) * 100}%` }}
            />
          </div>
          <span className="text-sm font-bold">{currentStep + 1} / {hiragana.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10">
        {/* Left: Character Info */}
        <div className="xl:col-span-5 space-y-8">
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentStep}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="card-zen p-12 space-y-10"
            >
              <div className="flex items-center justify-between">
                <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                  <BookOpen className="w-8 h-8" />
                </div>
<button 
  onClick={() => handleSpeak(hiragana[currentStep].char)}
  className="p-4 bg-[var(--surface-variant)] rounded-2xl hover:text-primary transition-all"
>
  <Volume2 className="w-6 h-6" />
</button>
              </div>

              <div className="space-y-6 text-center">
                <div className="text-[12rem] font-black leading-none text-primary">{hiragana[currentStep].char}</div>
                <div className="space-y-2">
                  <p className="text-4xl font-bold">{hiragana[currentStep].romaji}</p>
                  <p className="text-2xl font-bengali text-[var(--text-muted)]">{hiragana[currentStep].bengali}</p>
                </div>
              </div>

              <div className="p-6 bg-[var(--surface-variant)] rounded-3xl space-y-2">
                <p className="label-zen text-primary">Mnemonic</p>
                <p className="text-sm leading-relaxed italic">"{hiragana[currentStep].mnemonic}"</p>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-4">
            <button 
              onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
              className="flex-1 py-5 rounded-3xl bg-[var(--surface-variant)] font-black flex items-center justify-center gap-3 disabled:opacity-30"
            >
              <ChevronLeft className="w-6 h-6" />
              <span>Previous</span>
            </button>
            <button 
              onClick={() => setCurrentStep(prev => Math.min(hiragana.length - 1, prev + 1))}
              disabled={currentStep === hiragana.length - 1}
              className="flex-1 py-5 rounded-3xl bg-primary text-white font-black flex items-center justify-center gap-3 shadow-xl shadow-primary/20"
            >
              <span>Next Step</span>
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Right: Writing Practice */}
        <div className="xl:col-span-7 space-y-8">
          <div className="card-zen p-12 space-y-8 h-full flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-tertiary/10 rounded-2xl text-tertiary">
                  <PenTool className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tighter">Writing Practice</h3>
                  <p className="text-sm text-[var(--text-muted)]">Draw the character below</p>
                </div>
              </div>
              <button 
                onClick={clearCanvas}
                className="p-4 bg-[var(--surface-variant)] rounded-2xl hover:text-secondary transition-all"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 relative bg-[var(--surface-variant)] rounded-[3rem] overflow-hidden border-4 border-dashed border-[var(--surface-color)] group">
              {/* Stroke Guides (Conceptual) */}
              <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none select-none">
                <div className="text-[25rem] font-black">{hiragana[currentStep].char}</div>
              </div>
              
              <canvas 
                ref={canvasRef}
                width={600}
                height={500}
                onMouseDown={startDrawing}
                onMouseUp={stopDrawing}
                onMouseOut={stopDrawing}
                onMouseMove={draw}
                onTouchStart={startDrawing}
                onTouchEnd={stopDrawing}
                onTouchMove={draw}
                className="w-full h-full cursor-crosshair relative z-10"
              />

              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-2 bg-white/80 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest text-primary shadow-xl opacity-0 group-hover:opacity-100 transition-all">
                Practice Stroke Order
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 rounded-full bg-tertiary"></div>
                <p className="text-sm font-bold">Good accuracy!</p>
              </div>
              <button className="btn-secondary flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5" />
                <span>Verify Stroke</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
