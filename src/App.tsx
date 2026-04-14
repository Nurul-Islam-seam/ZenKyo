import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar, Topbar } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { KanjiMaster } from './components/KanjiMaster';
import { KanaPractice } from './components/KanaPractice';
import { Vocabulary } from './components/Vocabulary';
import { Flashcards } from './components/Flashcards';
import { Grammar } from './components/Grammar';
import { Quiz } from './components/Quiz';
import { Lesson } from './components/Lesson';
import { Profile } from './components/Profile';
import { Settings } from './components/Settings';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Screen } from './types';
import { ThemeProvider } from './ThemeContext';
import { UserProvider, useUser } from './UserContext';
import { LogIn, Globe } from 'lucide-react';

const MainApp: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const { user, loading, login, loginWithCredentials } = useUser();
  const [loginId, setLoginId] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('admin1');
  const [loginError, setLoginError] = useState('');

  const handleCredentialLogin = async () => {
    try {
      setLoginError('');
      await loginWithCredentials(loginId, loginPassword);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Login failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)] flex items-center justify-center p-10 relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[80%] bg-primary/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[60%] bg-tertiary/5 rounded-full blur-[100px]"></div>
        
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl w-full grid grid-cols-2 gap-20 items-center relative z-10"
        >
          <div className="space-y-12">
            <div className="space-y-4">
              <h1 className="text-8xl font-black tracking-tighter text-primary leading-tight">ZenKyo</h1>
              <p className="text-3xl font-serif italic text-[var(--text-muted)] leading-relaxed">
                Master Japanese with <span className="text-[var(--text-color)] font-bold">Mindful Precision</span>.
              </p>
            </div>
            
            <div className="space-y-8">
              <div className="flex items-center gap-6">
                <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                  <Globe className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold">Multilingual Support</h3>
                  <p className="text-[var(--text-muted)]">Learn in English, Bengali, or Japanese.</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="p-4 bg-tertiary/10 rounded-2xl text-tertiary">
                  <LogIn className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold">Progress Sync</h3>
                  <p className="text-[var(--text-muted)]">Your journey stays with you across all devices.</p>
                </div>
              </div>
            </div>

            <button 
              onClick={login}
              className="btn-primary flex items-center gap-4 px-12 py-6 text-xl shadow-2xl shadow-primary/30 hover:scale-105 transition-all"
            >
              <LogIn className="w-6 h-6" />
              <span>Continue With Google</span>
            </button>

            <div className="space-y-4 p-6 rounded-3xl bg-[var(--surface-color)] border border-[var(--surface-variant)]">
              <p className="text-sm font-bold text-[var(--text-muted)]">Login with ID / Password</p>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="User ID"
                className="input-zen"
              />
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password"
                className="input-zen"
              />
              <button
                onClick={handleCredentialLogin}
                className="w-full py-4 rounded-2xl bg-tertiary text-white font-bold hover:opacity-90 transition-all"
              >
                Login With ID
              </button>
              <p className="text-xs text-[var(--text-muted)]">Default admin login: admin / admin1</p>
              {loginError && <p className="text-sm text-secondary font-bold">{loginError}</p>}
            </div>
          </div>

          <div className="relative aspect-square">
            <div className="absolute inset-0 bg-primary/10 rounded-[4rem] rotate-6"></div>
            <div className="absolute inset-0 bg-tertiary/10 rounded-[4rem] -rotate-3"></div>
            <div className="absolute inset-0 bg-[var(--surface-color)] rounded-[4rem] shadow-2xl flex items-center justify-center p-20">
              <div className="text-[15rem] font-black text-primary/20 select-none">禅</div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard': return <Dashboard onScreenChange={setCurrentScreen} />;
      case 'hiragana': return <KanaPractice mode="hiragana" />;
      case 'katakana': return <KanaPractice mode="katakana" />;
      case 'kanji': return <KanjiMaster />;
      case 'vocabulary': return <Vocabulary />;
      case 'flashcards': return <Flashcards />;
      case 'grammar': return <Grammar />;
      case 'quiz': return <Quiz />;
      case 'lesson': return <Lesson onScreenChange={setCurrentScreen} />;
      case 'profile': return <Profile />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)] text-[var(--text-color)] selection:bg-primary/30 selection:text-primary">
      <Sidebar currentScreen={currentScreen} onScreenChange={setCurrentScreen} />
      
      <div className="pl-0 lg:pl-64 flex flex-col min-h-screen pb-24 lg:pb-0">
        <Topbar />
        
        <main className="flex-1 pt-28 lg:pt-32 px-4 md:px-8 lg:px-16 pb-10 lg:pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScreen}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="h-full"
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <UserProvider>
          <MainApp />
        </UserProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
