import React, { useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';

const AFFIRMATIONS_LIST = [
  {
    topic: 'AUTOACEITAÇÃO',
    quote: '“SEU VALOR NÃO DEPENDE DA SUA PRODUTIVIDADE DE HOJE.”',
    tip: 'Respeite os limites do seu cérebro hoje.'
  },
  {
    topic: 'AUTORREGULAÇÃO',
    quote: '“PAUSAR PARA REGULAR OS SENTIDOS É UM ATO DE SAÚDE, NÃO DE PREGUIÇA.”',
    tip: 'Menos estímulos externos, mais paz interna.'
  },
  {
    topic: 'RITMO & FOCO',
    quote: '“O CÉREBRO TDAH FUNCIONA POR ONDAS. RESPEITE SEUS MOMENTOS DE RECARGA.”',
    tip: 'Flutuações de foco são naturais e normais.'
  },
  {
    topic: 'GENTILEZA MENTAL',
    quote: '“UMA AÇÃO MICROSCÓPICA JÁ DESFAZ A PARALISIA. VÁ COM CALMA.”',
    tip: 'Dê um passo mínimo por vez.'
  },
  {
    topic: 'ACOLHIMENTO',
    quote: '“SUAS EMOÇÕES SÃO VÁLIDAS. VOCÊ NÃO PRECISA SE JUSTIFICAR O TEMPO TODO.”',
    tip: 'Sinta com gentileza, sem autocrítica.'
  }
];

export const DailyAffirmationBanner: React.FC = () => {
  const [index, setIndex] = useState(0);

  const nextAffirmation = () => {
    setIndex((prev) => (prev + 1) % AFFIRMATIONS_LIST.length);
  };

  const item = AFFIRMATIONS_LIST[index];

  return (
    <div
      id="daily-affirmation-quote-card"
      onClick={nextAffirmation}
      className="cursor-pointer group relative overflow-hidden rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-emerald-50/80 via-teal-50/70 to-amber-50/70 hover:from-emerald-50 hover:to-amber-50/90 border border-teal-200/80 shadow-xs hover:shadow-sm transition-all duration-300 space-y-2 select-none"
      title="Clique para alternar a frase de reflexão"
    >
      {/* Header row: Topic & Refresh */}
      <div className="flex items-center justify-between text-xs font-black tracking-wider uppercase text-teal-950">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
          <span>LEMBRETE DE HOJE: {item.topic}</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            nextAffirmation();
          }}
          className="p-1 rounded-lg text-teal-800/70 hover:text-teal-950 hover:bg-teal-100/60 transition group-hover:rotate-180 duration-300"
          title="Ver outra frase"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Quote in elegant serif uppercase */}
      <p className="text-base sm:text-lg font-bold text-[#064e3b] text-center leading-snug font-['Playfair_Display',Georgia,serif] tracking-tight py-1">
        {item.quote}
      </p>
    </div>
  );
};
