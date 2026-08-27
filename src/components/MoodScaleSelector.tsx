import React from 'react';

interface MoodScaleSelectorProps {
  value: number;
  onChange: (val: number) => void;
}

const SCALE_INFO: Record<
  number,
  {
    label: string;
    emoji: string;
    desc: string;
    theme: string;
    activeStyle: string;
    badgeStyle: string;
  }
> = {
  1: {
    label: 'Sobrecarga Extrema / Crise',
    emoji: '🌧️',
    desc: 'Meltdown, paralisia completa ou esgotamento sensorial profundo',
    theme: 'rose',
    activeStyle: 'bg-rose-500 text-white shadow-md shadow-rose-200 ring-2 ring-rose-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  2: {
    label: 'Muito Difícil / Pesado',
    emoji: '🥀',
    desc: 'Sobrecarga alta, ansiedade paralisante ou desânimo intenso',
    theme: 'rose',
    activeStyle: 'bg-rose-500 text-white shadow-md shadow-rose-200 ring-2 ring-rose-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  3: {
    label: 'Desconfortável / Tenso',
    emoji: '🍂',
    desc: 'Inquietação física, irritabilidade ou barulho mental excessivo',
    theme: 'orange',
    activeStyle: 'bg-amber-500 text-white shadow-md shadow-amber-200 ring-2 ring-amber-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  4: {
    label: 'Baixa Energia / Nebuloso',
    emoji: '☁️',
    desc: 'Pouca motivação, cérebro lento ou fadiga após esforço',
    theme: 'amber',
    activeStyle: 'bg-amber-500 text-white shadow-md shadow-amber-200 ring-2 ring-amber-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  5: {
    label: 'Neutro / Equilibrado',
    emoji: '🌱',
    desc: 'Estado basal estável, sem grandes picos ou quedas',
    theme: 'teal',
    activeStyle: 'bg-teal-600 text-white shadow-md shadow-teal-200 ring-2 ring-teal-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-teal-50 text-teal-800 border-teal-200'
  },
  6: {
    label: 'Tranquilo / Calmo',
    emoji: '🌿',
    desc: 'Sensação acolhedora de paz, segurança e ambiente confortável',
    theme: 'teal',
    activeStyle: 'bg-teal-600 text-white shadow-md shadow-teal-200 ring-2 ring-teal-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-teal-50 text-teal-800 border-teal-200'
  },
  7: {
    label: 'Bom & Disposto',
    emoji: '☀️',
    desc: 'Boa energia, clareza mental e facilidade de iniciar tarefas',
    theme: 'emerald',
    activeStyle: 'bg-emerald-600 text-white shadow-md shadow-emerald-200 ring-2 ring-emerald-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  8: {
    label: 'Muito Bem & Focado',
    emoji: '💫',
    desc: 'Hiperfoco produtivo saudável, ânimo e satisfação',
    theme: 'emerald',
    activeStyle: 'bg-emerald-600 text-white shadow-md shadow-emerald-200 ring-2 ring-emerald-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  9: {
    label: 'Harmonioso & Inspirado',
    emoji: '🌸',
    desc: 'Alegria genuína, conexão com o ambiente e regulação plena',
    theme: 'indigo',
    activeStyle: 'bg-indigo-600 text-white shadow-md shadow-indigo-200 ring-2 ring-indigo-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-indigo-50 text-indigo-800 border-indigo-200'
  },
  10: {
    label: 'Radiante / Excelente',
    emoji: '✨',
    desc: 'Plenitude, bem-estar profundo e sensação de vitória pessoal',
    theme: 'sky',
    activeStyle: 'bg-sky-600 text-white shadow-md shadow-sky-200 ring-2 ring-sky-400 ring-offset-2 ring-offset-white',
    badgeStyle: 'bg-sky-50 text-sky-800 border-sky-200'
  }
};

export const MoodScaleSelector: React.FC<MoodScaleSelectorProps> = ({ value, onChange }) => {
  const current = SCALE_INFO[value] || SCALE_INFO[5];

  return (
    <div id="mood-scale-selector" className="space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label className="text-sm font-semibold text-stone-800 flex items-center gap-1.5">
            <span>Como está seu humor e energia neste momento?</span>
          </label>
          <p className="text-xs text-stone-500">
            Selecione de 1 (sobrecarga/crise) a 10 (radiante)
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border transition-all duration-300 shadow-2xs ${current.badgeStyle}`}
        >
          <span className="text-sm">{current.emoji}</span>
          <span>{value}/10 · {current.label}</span>
        </span>
      </div>

      {/* 10 Mood Buttons */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
          const isSelected = value === n;
          const info = SCALE_INFO[n];

          return (
            <button
              key={n}
              id={`scale-btn-${n}`}
              type="button"
              onClick={() => onChange(n)}
              className={`h-13 sm:h-14 rounded-2xl font-bold flex flex-col items-center justify-center transition-all duration-200 ${
                isSelected
                  ? `${info.activeStyle} scale-105 z-10`
                  : 'bg-stone-50 hover:bg-stone-100/90 text-stone-600 hover:text-stone-900 border border-stone-200/80 active:scale-95'
              }`}
              title={`${n}: ${info.label}`}
            >
              <span className="text-sm sm:text-base leading-none font-bold">{n}</span>
              <span className="text-base sm:text-lg leading-none mt-1">
                {info.emoji}
              </span>
            </button>
          );
        })}
      </div>

      {/* Descriptive insight box */}
      <div className="p-3 bg-stone-50/90 rounded-2xl border border-stone-200/70 flex items-center gap-2.5 text-xs text-stone-600">
        <span className="text-base">{current.emoji}</span>
        <div>
          <strong className="text-stone-800 font-semibold">{current.label}: </strong>
          <span>{current.desc}</span>
        </div>
      </div>
    </div>
  );
};
