import React from 'react';
import { 
  Settings as SettingsIcon, 
  User as UserIcon, 
  Bell, 
  Shield, 
  Globe, 
  Moon, 
  Sun,
  ChevronRight,
  LogOut,
  Trash2,
  Lock
} from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { useUser } from '../UserContext';
import { motion } from 'motion/react';
import { seedData } from '../services/seedData';

export const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { profile, logout, updateProfile } = useUser();

  const isAdmin = profile?.role === 'admin' || profile?.email === 'nurulislamseam.champion@gmail.com';

  const handleLanguageChange = (lang: 'en' | 'bn' | 'jp') => {
    updateProfile({ language: lang });
  };

  const settingsSections = [
    { 
      title: 'Account Settings', 
      icon: UserIcon, 
      items: [
        { label: 'Display Name', value: profile?.displayName || 'Zen Learner', action: 'Edit' },
        { label: 'Email Address', value: profile?.email || 'zen@example.com', action: 'Change' },
        { label: 'Password', value: '••••••••', action: 'Update' },
      ]
    },
    { 
      title: 'Preferences', 
      icon: Globe, 
      items: [
        { label: 'Primary Language', value: profile?.language === 'en' ? 'English' : profile?.language === 'bn' ? 'Bengali' : 'Japanese', action: 'Change' },
        { label: 'Daily Goal', value: '30 mins / day', action: 'Adjust' },
        { label: 'Timezone', value: 'UTC+6 (Dhaka)', action: 'Auto' },
      ]
    },
    { 
      title: 'Notifications', 
      icon: Bell, 
      items: [
        { label: 'Study Reminders', value: 'Enabled', action: 'Toggle' },
        { label: 'Achievement Alerts', value: 'Enabled', action: 'Toggle' },
        { label: 'Weekly Reports', value: 'Disabled', action: 'Toggle' },
      ]
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="space-y-4">
        <h2 className="text-5xl font-black tracking-tighter">Settings</h2>
        <p className="text-xl text-[var(--text-muted)] font-serif italic">Customize your ZenKyo experience</p>
      </div>

      <div className="grid grid-cols-12 gap-10">
        {/* Sidebar Navigation */}
        <div className="col-span-4 space-y-4">
          <div className="card-zen p-4 space-y-2">
            {['General', 'Security', 'Notifications', 'Appearance', 'Billing'].map((item, i) => (
              <button 
                key={item}
                className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl transition-all ${
                  i === 0 ? 'bg-primary/10 text-primary font-bold' : 'text-[var(--text-muted)] hover:bg-[var(--surface-variant)]'
                }`}
              >
                <span>{item}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ))}
          </div>
          
          <button 
            onClick={logout}
            className="w-full flex items-center gap-4 px-10 py-5 rounded-3xl bg-secondary/10 text-secondary font-bold hover:bg-secondary/20 transition-all"
          >
            <LogOut className="w-6 h-6" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Settings Content */}
        <div className="col-span-8 space-y-10">
          {/* Appearance Section */}
          <section className="card-zen p-10 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                  {theme === 'dark' ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tighter">Appearance</h3>
                  <p className="text-sm text-[var(--text-muted)]">Choose your visual style</p>
                </div>
              </div>
              <button 
                onClick={toggleTheme}
                className="px-8 py-3 rounded-2xl bg-[var(--surface-variant)] font-bold hover:opacity-80 transition-all"
              >
                Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div 
                onClick={() => theme !== 'light' && toggleTheme()}
                className={`p-6 rounded-3xl border-4 transition-all cursor-pointer space-y-4 ${
                  theme === 'light' ? 'border-primary bg-primary/5' : 'border-transparent bg-[var(--surface-variant)]'
                }`}
              >
                <div className="w-full h-24 bg-[#F3FCF0] rounded-xl border border-black/5"></div>
                <p className="font-bold text-center">Komorebi Bengali (Light)</p>
              </div>
              <div 
                onClick={() => theme !== 'dark' && toggleTheme()}
                className={`p-6 rounded-3xl border-4 transition-all cursor-pointer space-y-4 ${
                  theme === 'dark' ? 'border-primary bg-primary/5' : 'border-transparent bg-[var(--surface-variant)]'
                }`}
              >
                <div className="w-full h-24 bg-[#0B1326] rounded-xl border border-white/5"></div>
                <p className="font-bold text-center">Komorebi Midnight (Dark)</p>
              </div>
            </div>
          </section>

          {/* Dynamic Sections */}
          {settingsSections.map((section, i) => (
            <section key={section.title} className="card-zen p-10 space-y-8">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-tertiary/10 rounded-2xl text-tertiary">
                  <section.icon className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black tracking-tighter">{section.title}</h3>
              </div>

              <div className="space-y-6">
                {section.items.map((item, j) => (
                  <div key={item.label} className="flex items-center justify-between py-4 border-b border-[var(--surface-variant)] last:border-none">
                    <div>
                      <p className="label-zen">{item.label}</p>
                      <p className="text-lg font-bold mt-1">{item.value}</p>
                    </div>
                    <button className="text-primary font-bold hover:underline">{item.action}</button>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section className="card-zen p-10 space-y-6">
            <h3 className="text-2xl font-black tracking-tighter">Language Selection</h3>
            <p className="text-sm text-[var(--text-muted)]">Choose your preferred interface language.</p>
            <div className="flex items-center gap-4">
              {[
                { id: 'en', label: 'English' },
                { id: 'bn', label: 'Bengali' },
                { id: 'jp', label: 'Japanese' }
              ].map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => handleLanguageChange(lang.id as 'en' | 'bn' | 'jp')}
                  className={`px-6 py-3 rounded-2xl font-bold transition-all ${
                    profile?.language === lang.id
                      ? 'bg-primary text-white'
                      : 'bg-[var(--surface-variant)] hover:opacity-80'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </section>

          {/* Admin Section */}
          {isAdmin && (
            <section className="card-zen p-10 border-2 border-dashed border-tertiary/20 bg-tertiary/5 space-y-8">
              <div className="flex items-center gap-4 text-tertiary">
                <Shield className="w-6 h-6" />
                <h3 className="text-2xl font-black tracking-tighter">Admin Controls</h3>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold">Seed Initial Data</p>
                  <p className="text-sm text-[var(--text-muted)]">Populate Firestore with N5 lessons, kanji, and vocabulary.</p>
                </div>
                <button 
                  onClick={seedData}
                  className="px-8 py-3 rounded-2xl bg-tertiary text-white font-bold hover:bg-tertiary/90 transition-all"
                >
                  Seed Data
                </button>
              </div>
            </section>
          )}

          {/* Danger Zone */}
          <section className="card-zen p-10 border-2 border-dashed border-secondary/20 bg-secondary/5 space-y-8">
            <div className="flex items-center gap-4 text-secondary">
              <Trash2 className="w-6 h-6" />
              <h3 className="text-2xl font-black tracking-tighter">Danger Zone</h3>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">Delete Account</p>
                <p className="text-sm text-[var(--text-muted)]">Permanently remove all your learning progress and data.</p>
              </div>
              <button className="px-8 py-3 rounded-2xl bg-secondary text-white font-bold hover:bg-secondary/90 transition-all">
                Delete Forever
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
