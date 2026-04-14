import React, { useEffect, useMemo, useState } from 'react';
import { HIRAGANA_SET, KATAKANA_SET } from '../data/kana';
import { StrokePractice } from './StrokePractice';

type KanaMode = 'hiragana' | 'katakana';

interface KanaPracticeProps {
  mode: KanaMode;
}

export const KanaPractice: React.FC<KanaPracticeProps> = ({ mode }) => {
  const list = useMemo(() => (mode === 'hiragana' ? HIRAGANA_SET : KATAKANA_SET), [mode]);
  const [category, setCategory] = useState<'all' | 'basic' | 'voiced' | 'semi-voiced' | 'small'>('all');
  const [selected, setSelected] = useState(list[0]);

  const filteredList = useMemo(() => {
    if (category === 'all') return list;
    return list.filter((item) => item.category === category);
  }, [category, list]);

  useEffect(() => {
    setCategory('all');
    setSelected(list[0]);
  }, [mode, list]);

  useEffect(() => {
    if (!filteredList.some((item) => item.symbol === selected?.symbol)) {
      setSelected(filteredList[0] ?? list[0]);
    }
  }, [filteredList, selected, list]);

  const categoryCounts = useMemo(() => ({
    all: list.length,
    basic: list.filter((item) => item.category === 'basic').length,
    voiced: list.filter((item) => item.category === 'voiced').length,
    'semi-voiced': list.filter((item) => item.category === 'semi-voiced').length,
    small: list.filter((item) => item.category === 'small').length
  }), [list]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
      <div className="xl:col-span-5 space-y-6">
        <div className="space-y-1">
          <h2 className="text-4xl font-black tracking-tighter">{mode === 'hiragana' ? 'Hiragana' : 'Katakana'} Practice</h2>
          <p className="text-[var(--text-muted)]">Step-by-step stroke guide and writing practice.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {([
            { key: 'all', label: 'All' },
            { key: 'basic', label: 'Basic' },
            { key: 'voiced', label: 'Voiced' },
            { key: 'semi-voiced', label: 'Semi' },
            { key: 'small', label: 'Small' }
          ] as const).map((option) => (
            <button
              key={option.key}
              onClick={() => setCategory(option.key)}
              className={`px-3 py-2 rounded-xl text-sm font-semibold border transition-all ${category === option.key ? 'bg-primary text-white border-primary' : 'border-[var(--border-color)] text-[var(--text-muted)] hover:border-primary/40'}`}
            >
              {option.label} ({categoryCounts[option.key]})
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 md:grid-cols-5 gap-3 max-h-[28rem] overflow-auto pr-1">
          {filteredList.map((item) => (
            <button
              key={item.symbol}
              onClick={() => setSelected(item)}
              className={`p-4 rounded-2xl card-zen text-center transition-all ${selected.symbol === item.symbol ? 'ring-2 ring-primary bg-primary/5' : ''}`}
            >
              <p className="text-3xl font-black text-primary">{item.symbol}</p>
              <p className="text-xs text-[var(--text-muted)]">{item.romaji}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-7 card-zen p-6 md:p-8">
        <div className="mb-4">
          <h3 className="text-3xl font-black tracking-tighter">{selected.symbol} • {selected.romaji}</h3>
          <p className="text-sm text-[var(--text-muted)]">{selected.lessonHint} • {selected.category}</p>
        </div>
        <StrokePractice symbol={selected.symbol} steps={selected.steps} title={`${mode === 'hiragana' ? 'Hiragana' : 'Katakana'} Stroke Guide`} />
      </div>
    </div>
  );
};
