import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Zap, 
  Target, 
  Flame, 
  Award, 
  Calendar, 
  Settings as SettingsIcon,
  Edit3,
  BookOpen,
  CheckCircle2,
  Clock,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { useUser } from '../UserContext';
import { dataService } from '../services/dataService';
import { UserProgress } from '../types';
import { cn } from '../lib/utils';

export const Profile: React.FC = () => {
  const { profile } = useUser();
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProgress = async () => {
      if (profile?.uid) {
        setLoading(true);
        const userProgress = await dataService.getUserProgress(profile.uid);
        setProgress(userProgress);
        setLoading(false);
      }
    };
    loadProgress();
  }, [profile?.uid]);

  if (!profile || loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  const completedLessons = new Set(progress.filter(p => p.status === 'mastered').map((p) => p.lesson_id).filter((id): id is number => typeof id === 'number')).size;
  const totalXP = profile.xp || 0;
  const currentLevel = profile.level || 1;
  const streak = profile.streak || 0;

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      {/* Header Section */}
      <div className="relative h-80 rounded-[3rem] overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-tertiary opacity-90"></div>
        <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/japan/1200/400')] bg-cover bg-center mix-blend-overlay"></div>
        
        <div className="absolute inset-0 flex items-end p-12">
          <div className="flex items-center gap-10 w-full">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden shadow-2xl">
                <img 
                  src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.displayName}`} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </div>
              <button className="absolute bottom-0 right-0 p-3 bg-white text-primary rounded-full shadow-lg hover:scale-110 transition-all">
                <Edit3 className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 text-white">
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-5xl font-black tracking-tighter">{profile.displayName}</h1>
                <span className="px-4 py-1 bg-white/20 backdrop-blur-md rounded-full text-sm font-bold border border-white/20">
                  Level {currentLevel}
                </span>
              </div>
              <p className="text-xl opacity-80 font-serif italic">Learning Japanese since March 2024</p>
            </div>

            <div className="flex gap-4">
              <button className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
                <SettingsIcon className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-8">
        {[
          { label: 'Total XP', value: totalXP, icon: Zap, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Day Streak', value: streak, icon: Flame, color: 'text-secondary', bg: 'bg-secondary/10' },
          { label: 'Lessons', value: completedLessons, icon: BookOpen, color: 'text-tertiary', bg: 'bg-tertiary/10' },
          { label: 'Rank', value: '#1,242', icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card-zen p-8 flex items-center gap-6"
          >
            <div className={`p-5 ${stat.bg} ${stat.color} rounded-2xl`}>
              <stat.icon className="w-8 h-8" />
            </div>
            <div>
              <p className="label-zen opacity-60">{stat.label}</p>
              <p className="text-3xl font-black tracking-tighter">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-10">
        {/* Achievements */}
        <div className="col-span-8 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black tracking-tighter">Achievements</h2>
            <button className="text-primary font-bold hover:underline">View All</button>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            {[
              { title: 'First Steps', desc: 'Complete your first lesson', icon: Target, progress: 100, earned: true },
              { title: 'Kanji Warrior', desc: 'Learn 50 Kanji characters', icon: Award, progress: 45, earned: false },
              { title: 'Streak Master', desc: 'Maintain a 7-day streak', icon: Flame, progress: 80, earned: false },
              { title: 'Perfect Score', desc: 'Get 100% in a quiz', icon: CheckCircle2, progress: 100, earned: true },
            ].map((ach) => (
              <div key={ach.title} className={cn(
                "card-zen p-8 flex items-start gap-6 transition-all",
                !ach.earned && "opacity-60 grayscale"
              )}>
                <div className={cn(
                  "p-4 rounded-2xl",
                  ach.earned ? "bg-tertiary/10 text-tertiary" : "bg-[var(--surface-variant)] text-[var(--text-muted)]"
                )}>
                  <ach.icon className="w-8 h-8" />
                </div>
                <div className="space-y-3 flex-1">
                  <h3 className="text-xl font-black">{ach.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{ach.desc}</p>
                  <div className="h-2 bg-[var(--surface-variant)] rounded-full overflow-hidden">
                    <div className="h-full bg-tertiary transition-all" style={{ width: `${ach.progress}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="col-span-4 space-y-8">
          <h2 className="text-3xl font-black tracking-tighter">Recent Activity</h2>
          <div className="space-y-4">
            {progress.length === 0 ? (
              <div className="card-zen p-8 text-center text-[var(--text-muted)] italic">
                No recent activity yet. Start learning!
              </div>
            ) : (
              progress.slice(0, 5).map((item, i) => (
                <div key={i} className="card-zen p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--surface-variant)] flex items-center justify-center text-primary">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Reviewed {item.item_type}</p>
                    <p className="text-xs text-[var(--text-muted)]">Lesson {item.lesson_id || '-'}</p>
                  </div>
                  <div className="ml-auto text-xs font-bold text-tertiary">
                    {item.status === 'mastered' ? 'Mastered' : 'Reviewing'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
