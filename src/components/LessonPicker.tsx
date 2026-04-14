import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Lesson } from '../types';

interface LessonPickerProps {
  lessons: Lesson[];
  value: number;
  onChange: (lessonId: number) => void;
}

export const LessonPicker: React.FC<LessonPickerProps> = ({ lessons, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = lessons.find((l) => l.id === value) || lessons[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lessons;
    return lessons.filter((l) => `${l.id} ${l.title}`.toLowerCase().includes(q));
  }, [lessons, query]);

  React.useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div ref={rootRef} className="relative w-full max-w-md">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full px-4 py-3 rounded-2xl bg-[var(--surface-variant)] border border-[var(--surface-color)] flex items-center justify-between hover:border-primary/40 transition-all"
      >
        <span className="text-left font-bold">L{selected?.id || value} • {selected?.title || 'Select Lesson'}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full rounded-2xl border border-[var(--surface-color)] bg-[var(--surface-color)] shadow-2xl p-3 space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--surface-variant)] outline-none"
              placeholder="Search lesson..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="max-h-64 overflow-auto space-y-1">
            {filtered.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => {
                  onChange(lesson.id);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm ${lesson.id === value ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-[var(--surface-variant)]'}`}
              >
                Lesson {lesson.id}: {lesson.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
