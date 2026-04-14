import React from 'react';
import { 
  Home, 
  Book, 
  Layers, 
  Award, 
  Brain,
  Languages,
  Settings, 
  User as UserIcon, 
  LogOut, 
  Moon, 
  Sun,
  Search,
  Bell
} from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { useUser } from '../UserContext';
import { Screen } from '../types';

interface SidebarProps {
  currentScreen: Screen;
  onScreenChange: (screen: Screen) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentScreen, onScreenChange }) => {
  const { logout, profile } = useUser();

  const menuItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard' },
    { id: 'hiragana', icon: Languages, label: 'Hiragana' },
    { id: 'katakana', icon: Languages, label: 'Katakana' },
    { id: 'kanji', icon: Book, label: 'Kanji' },
    { id: 'vocabulary', icon: Layers, label: 'Vocabulary' },
    { id: 'flashcards', icon: Brain, label: 'Flashcards' },
    { id: 'grammar', icon: Award, label: 'Grammar' },
    { id: 'quiz', icon: Award, label: 'Quizzes' },
  ];

  return (
    <>
    <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-[var(--surface-color)] flex-col z-50">
      <div className="p-10">
        <h1 className="text-3xl font-black tracking-tighter text-primary">ZenKyo</h1>
        <p className="label-zen mt-2 opacity-50">Master N5</p>
      </div>

      <nav className="flex-1 px-6 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onScreenChange(item.id as Screen)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${
              currentScreen === item.id 
                ? 'bg-primary/10 text-primary font-bold' 
                : 'text-[var(--text-muted)] hover:bg-[var(--surface-variant)]'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-[var(--surface-variant)]">
        <button
          onClick={() => onScreenChange('settings')}
          className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${
            currentScreen === 'settings' 
              ? 'bg-primary/10 text-primary font-bold' 
              : 'text-[var(--text-muted)] hover:bg-[var(--surface-variant)]'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
        <button
          onClick={logout}
          className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-secondary hover:bg-secondary/10 transition-all mt-2"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>

    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--surface-color)] border-t border-[var(--surface-variant)] px-2 py-2">
      <div className="grid grid-cols-6 gap-1">
        {menuItems.slice(0, 6).map((item) => (
          <button
            key={item.id}
            onClick={() => onScreenChange(item.id as Screen)}
            className={`py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] ${
              currentScreen === item.id ? 'bg-primary/10 text-primary font-bold' : 'text-[var(--text-muted)]'
            }`}
          >
            <item.icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
    </>
  );
};

export const Topbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { profile } = useUser();

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-20 lg:h-24 bg-[var(--bg-color)] backdrop-blur-md flex items-center justify-between px-4 md:px-6 lg:px-10 z-40">
      <div className="relative w-full max-w-md">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
        <input 
          type="text" 
          placeholder="Search lessons, kanji..." 
          className="input-zen pl-16 py-3"
        />
      </div>

      <div className="hidden md:flex items-center gap-6">
        <button 
          onClick={toggleTheme}
          className="p-3 rounded-xl bg-[var(--surface-variant)] text-[var(--text-color)] hover:opacity-80 transition-all"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        
        <button className="p-3 rounded-xl bg-[var(--surface-variant)] text-[var(--text-color)] hover:opacity-80 transition-all relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"></span>
        </button>

        <div className="flex items-center gap-4 ml-4">
          <div className="text-right">
            <p className="font-bold text-sm">{profile?.displayName || 'Zen Learner'}</p>
            <p className="text-xs text-[var(--text-muted)]">Level {profile?.level || 1}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-primary/20 overflow-hidden border-2 border-primary/20">
            {profile?.photoURL ? (
              <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary font-bold">
                {profile?.displayName?.[0] || 'Z'}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
