import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Target, 
  ChevronRight, 
  Play, 
  Star,
  Clock,
  Loader2,
  AlertCircle,
  BookOpen,
  Layers,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { useUser } from '../UserContext';
import { dataService } from '../services/dataService';
import { DashboardInsights, Lesson, Screen, UserProgress } from '../types';

interface DashboardProps {
  onScreenChange?: (screen: Screen) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onScreenChange }) => {
  const { profile, user } = useUser();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [insights, setInsights] = useState<DashboardInsights | null>(null);
  const [lessonProgress, setLessonProgress] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const summarizeLessonProgress = (progressRows: UserProgress[]): Record<number, number> => {
      const bucket: Record<number, { total: number; count: number }> = {};

      progressRows.forEach((item) => {
        if (typeof item.lesson_id !== 'number') return;
        const lessonId = item.lesson_id;
        const mastery = Math.min(5, Math.max(0, item.mastery_level || 0));

        if (!bucket[lessonId]) {
          bucket[lessonId] = { total: 0, count: 0 };
        }

        bucket[lessonId].total += mastery;
        bucket[lessonId].count += 1;
      });

      const output: Record<number, number> = {};
      Object.entries(bucket).forEach(([lessonId, stats]) => {
        const percentage = stats.count > 0 ? Math.round((stats.total / (stats.count * 5)) * 100) : 0;
        output[Number(lessonId)] = percentage;
      });

      return output;
    };

    const loadLessons = async () => {
      setLoading(true);
      setError(null);
      try {
        const [fetchedLessons, dashboardInsights, progress] = await Promise.all([
          dataService.getLessons(),
          user?.uid ? dataService.getDashboardInsights(user.uid) : Promise.resolve(null),
          user?.uid ? dataService.getUserProgress(user.uid) : Promise.resolve([])
        ]);

        if (!active) return;

        setLessons(fetchedLessons);
        setInsights(dashboardInsights);
        setLessonProgress(summarizeLessonProgress(progress));
      } catch {
        if (!active) return;
        setError('Dashboard data could not be loaded. Please refresh or check Firebase connectivity.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadLessons();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const greeting = (() => {
    const hour = new Date().getHours();
    if (profile?.language === 'bn') {
      if (hour < 12) return 'শুভ সকাল';
      if (hour < 17) return 'শুভ অপরাহ্ন';
      return 'শুভ সন্ধ্যা';
    }

    if (profile?.language === 'jp') {
      if (hour < 12) return 'おはよう';
      if (hour < 17) return 'こんにちは';
      return 'こんばんは';
    }

    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  })();

  const handleOpenLesson = (lessonId: number) => {
    localStorage.setItem('zenkyo:selectedLessonId', String(lessonId));
    window.dispatchEvent(new CustomEvent('zenkyo:lessonSelected', { detail: { lessonId } }));
    onScreenChange?.('lesson');
  };

  const handleOpenModule = (lessonId: number, screen: Screen, event: React.MouseEvent) => {
    event.stopPropagation();
    localStorage.setItem('zenkyo:selectedLessonId', String(lessonId));
    window.dispatchEvent(new CustomEvent('zenkyo:lessonSelected', { detail: { lessonId } }));
    onScreenChange?.(screen);
  };

  const handleWeakAreaNavigate = () => {
    const weak = insights?.weakArea ?? 'mixed';
    if (weak === 'kanji') {
      onScreenChange?.('kanji');
      return;
    }
    if (weak === 'grammar') {
      onScreenChange?.('grammar');
      return;
    }
    onScreenChange?.('vocabulary');
  };

  const featuredImages = [
    'https://images.unsplash.com/photo-1558862107-d49ef2a04d72?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1400&q=80'
  ];
  const heroImage = featuredImages[((insights?.continueLessonId ?? 1) - 1) % featuredImages.length];

  const stats = [
    { label: 'Daily Streak', value: `${profile?.streak || 0} Days`, icon: Zap, color: 'text-primary' },
    { label: 'Total XP', value: `${profile?.xp || 0} XP`, icon: Star, color: 'text-yellow-500' },
    { label: 'JLPT Level', value: 'N5', icon: Target, color: 'text-tertiary' },
    { label: 'Due Reviews', value: `${insights?.dueReviews ?? 0}`, icon: Clock, color: 'text-secondary' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-zen max-w-3xl mx-auto p-8 md:p-12 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-primary mx-auto" />
        <h2 className="text-3xl font-black tracking-tighter">Dashboard Unavailable</h2>
        <p className="text-[var(--text-muted)]">{error}</p>
        <button className="btn-primary" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 md:space-y-12 zen-nocturne-bg rounded-3xl p-4 md:p-6">
      {/* Hero Section */}
      <section className="relative min-h-[22rem] md:min-h-[24rem] rounded-[2rem] md:rounded-[3rem] overflow-hidden bg-primary/10 px-6 md:px-16 py-10 group">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent z-0"></div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center h-full">
          <div className="lg:col-span-7 space-y-5 max-w-2xl">
            <div className="space-y-2">
              <p className="label-zen text-primary">Welcome Back, {profile?.displayName || 'Learner'}</p>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight">
                {greeting}
              </h2>
              <p className="text-base md:text-xl text-[var(--text-muted)] leading-relaxed">
                You're on a <span className="font-bold text-[var(--text-color)]">{profile?.streak || 0} day streak</span>.
                Ready to master Japanese today?
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleOpenLesson(insights?.continueLessonId ?? 1)}
                className="btn-primary flex items-center gap-4 group-hover:scale-105 transition-all"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>Continue Lesson {insights?.continueLessonId ?? 1}</span>
              </button>
              <button
                onClick={() => onScreenChange?.('quiz')}
                className="btn-ghost zen-glass px-5 py-3 rounded-xl flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Quick Quiz
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="zen-image-panel h-[15rem] md:h-[18rem] border border-white/10 shadow-2xl">
              <img src={heroImage} alt="Featured lesson visual" className="w-full h-full object-cover" />
              <div className="absolute inset-0 z-10 p-5 flex flex-col justify-end">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-bold">Featured lesson</p>
                <p className="text-xl md:text-2xl font-black text-white">Lesson {insights?.continueLessonId ?? 1} Focus Session</p>
                <p className="text-sm text-white/80 mt-1">Guided progression tuned to your recent mistakes.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute right-20 top-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute right-40 top-1/4 w-32 h-32 bg-tertiary/5 rounded-full blur-2xl"></div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card-zen flex items-center gap-4 md:gap-6"
          >
            <div className={`p-4 rounded-2xl bg-[var(--surface-variant)] ${stat.color}`}>
              <stat.icon className="w-6 h-6 md:w-8 md:h-8" />
            </div>
            <div>
              <p className="label-zen">{stat.label}</p>
              <p className="text-xl md:text-2xl font-black mt-1">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 md:gap-10">
        {/* Lesson Roadmap */}
        <section className="xl:col-span-8 space-y-6 md:space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl md:text-3xl font-black tracking-tighter">Learning Roadmap</h3>
            <button onClick={handleWeakAreaNavigate} className="text-primary font-bold flex items-center gap-2 hover:gap-4 transition-all">
              <span>Weak Area: {insights?.weakArea ?? 'mixed'}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="max-h-[600px] overflow-y-auto pr-1 md:pr-4 space-y-3 md:space-y-4 scrollbar-hide">
            {lessons.map((lesson) => (
              <div
                key={lesson.id}
                onClick={() => handleOpenLesson(lesson.id)}
                className="card-zen flex flex-col md:flex-row md:items-center md:justify-between gap-4 group cursor-pointer hover:bg-[var(--surface-variant)]"
              >
                <div className="flex items-center gap-4 md:gap-8">
                  <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center font-black text-lg md:text-xl ${
                    (lessonProgress[lesson.id] ?? 0) > 0 ? 'bg-primary/10 text-primary' : 
                    'bg-[var(--surface-variant)] text-[var(--text-muted)]'
                  }`}>
                    {lesson.id}
                  </div>
                  <div>
                    <h4 className="text-lg md:text-xl font-bold">{lesson.title}</h4>
                    <p className="text-sm text-[var(--text-muted)] mt-1">{lesson.description}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button
                        onClick={(event) => handleOpenModule(lesson.id, 'kanji', event)}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-primary/10 text-primary hover:bg-primary/20"
                      >
                        Kanji
                      </button>
                      <button
                        onClick={(event) => handleOpenModule(lesson.id, 'vocabulary', event)}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-tertiary/10 text-tertiary hover:bg-tertiary/20"
                      >
                        Vocabulary
                      </button>
                      <button
                        onClick={(event) => handleOpenModule(lesson.id, 'grammar', event)}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-secondary/10 text-secondary hover:bg-secondary/20"
                      >
                        Grammar
                      </button>
                      <button
                        onClick={(event) => handleOpenModule(lesson.id, 'quiz', event)}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-[var(--surface-variant)] text-[var(--text-color)] hover:opacity-80"
                      >
                        Quiz
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 md:gap-8 w-full md:w-auto">
                  <div className="w-full md:w-48 h-2 bg-[var(--surface-variant)] rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${lessonProgress[lesson.id] ?? 0}%` }}
                      className="h-full bg-primary"
                    />
                  </div>
                  <span className="font-bold w-12 text-right">{lessonProgress[lesson.id] ?? 0}%</span>
                  <ChevronRight className="w-6 h-6 text-[var(--text-muted)] group-hover:text-primary transition-all" />
                </div>
              </div>
            ))}
            {lessons.length === 0 && (
              <div className="text-center py-20 card-zen border-2 border-dashed border-[var(--surface-variant)]">
                <p className="text-[var(--text-muted)] font-serif italic">No lessons found. Please seed data in Settings.</p>
              </div>
            )}
          </div>
        </section>

        {/* Word of the Day */}
        <section className="xl:col-span-4 space-y-6 md:space-y-8">
          <h3 className="text-2xl md:text-3xl font-black tracking-tighter">Word of the Day</h3>
          <div className="card-zen bg-primary text-white space-y-8 relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-all duration-1000"></div>
            
            <div className="space-y-2 relative z-10">
              <p className="label-zen text-white/60">Vocabulary</p>
              <h4 className="jp-single-line text-5xl md:text-6xl font-black tracking-tight">{insights?.wordOfTheDay?.word || '先生'}</h4>
              <p className="jp-single-line text-2xl font-serif italic text-white/80">{insights?.wordOfTheDay?.reading || 'Sensei'}</p>
            </div>

            <div className="space-y-4 relative z-10">
              <div className="space-y-1">
                <p className="label-zen text-white/60">English</p>
                <p className="text-2xl font-bold">{insights?.wordOfTheDay?.meaning_en || 'Teacher / Master'}</p>
              </div>
              <div className="space-y-1">
                <p className="label-zen text-white/60">Bengali</p>
                <p className="text-2xl font-bold font-bengali">{insights?.wordOfTheDay?.meaning_bn || 'শিক্ষক'}</p>
              </div>
            </div>

            <button
              className="w-full py-4 rounded-2xl bg-white text-primary font-black hover:bg-white/90 transition-all relative z-10"
              onClick={() => onScreenChange?.('flashcards')}
            >
              Add to Flashcards
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
            <button
              onClick={() => onScreenChange?.('kanji')}
              className="card-zen zen-glass p-5 flex items-center justify-between text-left"
            >
              <div>
                <p className="label-zen">Kanji Practice</p>
                <p className="font-bold mt-1">Daily radicals and stroke drills</p>
              </div>
              <BookOpen className="w-5 h-5 text-primary" />
            </button>
            <button
              onClick={() => onScreenChange?.('flashcards')}
              className="card-zen zen-glass p-5 flex items-center justify-between text-left"
            >
              <div>
                <p className="label-zen">Flashcard Loop</p>
                <p className="font-bold mt-1">{insights?.dueReviews ?? 0} cards due for review</p>
              </div>
              <Layers className="w-5 h-5 text-tertiary" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
