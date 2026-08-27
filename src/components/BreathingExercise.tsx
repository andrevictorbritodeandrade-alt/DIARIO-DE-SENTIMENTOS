import React, { useState, useEffect } from 'react';
import { Wind, X, Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Heart } from 'lucide-react';

interface BreathingExerciseProps {
  isOpen: boolean;
  onClose: () => void;
}

type Technique = 'box' | 'relax';
type Phase = 'inspire' | 'hold1' | 'expire' | 'hold2';

export const BreathingExercise: React.FC<BreathingExerciseProps> = ({ isOpen, onClose }) => {
  const [technique, setTechnique] = useState<Technique>('box');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [phase, setPhase] = useState<Phase>('inspire');
  const [countdown, setCountdown] = useState<number>(4);
  const [cyclesCompleted, setCyclesCompleted] = useState<number>(0);

  // Configuration for 4x4 (Box) vs 4-7-8 (Deep Relax)
  const getPhaseDuration = (t: Technique, p: Phase): number => {
    if (t === 'box') return 4;
    // 4-7-8 technique
    if (p === 'inspire') return 4;
    if (p === 'hold1') return 7;
    if (p === 'expire') return 8;
    return 2; // hold2 / pause
  };

  const getPhaseInfo = (p: Phase) => {
    switch (p) {
      case 'inspire':
        return {
          title: 'Inspire Suavemente...',
          subtitle: 'Puxe o ar pelo nariz expandindo os pulmões com calma',
          color: 'text-teal-700',
          circleBg: 'bg-teal-500/20 border-teal-500/40 text-teal-900',
          glow: 'from-teal-100 via-emerald-100 to-sky-100'
        };
      case 'hold1':
        return {
          title: 'Segure o Ar...',
          subtitle: 'Mantenha os ombros relaxados e a mente focada',
          color: 'text-indigo-700',
          circleBg: 'bg-indigo-500/20 border-indigo-500/40 text-indigo-900',
          glow: 'from-indigo-100 via-purple-100 to-sky-100'
        };
      case 'expire':
        return {
          title: 'Expire Lentamente...',
          subtitle: 'Solte todo o ar pela boca suavemente',
          color: 'text-sky-700',
          circleBg: 'bg-sky-500/20 border-sky-500/40 text-sky-900',
          glow: 'from-sky-100 via-teal-100 to-emerald-100'
        };
      case 'hold2':
        return {
          title: 'Descanse em Paz...',
          subtitle: 'Aprecie o silêncio e o alívio no seu corpo',
          color: 'text-emerald-700',
          circleBg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-900',
          glow: 'from-emerald-100 via-teal-100 to-indigo-100'
        };
    }
  };

  useEffect(() => {
    if (!isOpen || !isActive) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Transition to next phase
          let nextPhase: Phase = 'inspire';
          if (phase === 'inspire') nextPhase = 'hold1';
          else if (phase === 'hold1') nextPhase = 'expire';
          else if (phase === 'expire') {
            nextPhase = technique === 'box' ? 'hold2' : 'inspire';
            if (technique === 'relax') setCyclesCompleted((c) => c + 1);
          } else {
            nextPhase = 'inspire';
            setCyclesCompleted((c) => c + 1);
          }

          setPhase(nextPhase);
          return getPhaseDuration(technique, nextPhase);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, isActive, phase, technique]);

  if (!isOpen) return null;

  const currentInfo = getPhaseInfo(phase);
  const isExpanding = phase === 'inspire';
  const isContracting = phase === 'expire';

  return (
    <div
      id="breathing-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md transition-all duration-300"
    >
      <div
        id="breathing-modal-card"
        className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative flex flex-col items-center text-center space-y-5"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-2 rounded-full hover:bg-stone-100 transition"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold">
            <Wind className="w-3.5 h-3.5 text-teal-600" />
            <span>Pausa de Regulação Sensorial</span>
          </div>
          <h3 className="text-xl font-bold text-stone-800 pt-1">
            Respiração Consciente
          </h3>
          <p className="text-xs text-stone-500 max-w-xs mx-auto">
            Acalme o sistema nervoso e reduza o excesso de estímulos do TDAH & TEA.
          </p>
        </div>

        {/* Technique Switch */}
        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setTechnique('box');
              setPhase('inspire');
              setCountdown(4);
              setCyclesCompleted(0);
            }}
            className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition ${
              technique === 'box'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Caixa 4x4 (Equilíbrio)
          </button>
          <button
            type="button"
            onClick={() => {
              setTechnique('relax');
              setPhase('inspire');
              setCountdown(4);
              setCyclesCompleted(0);
            }}
            className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition ${
              technique === 'relax'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Relax 4-7-8 (Ansiedade)
          </button>
        </div>

        {/* Dynamic Breathing Canvas / Circle */}
        <div className="relative flex items-center justify-center w-56 h-56 my-2">
          {/* Animated gentle glowing aura */}
          <div
            className={`absolute rounded-full transition-all duration-1000 bg-gradient-to-br ${currentInfo.glow} ${
              isExpanding
                ? 'w-52 h-52 scale-110 opacity-80'
                : isContracting
                ? 'w-32 h-32 scale-90 opacity-40'
                : 'w-44 h-44 scale-100 opacity-60'
            }`}
          />

          {/* Central Pulsating Orb */}
          <div
            className={`relative flex flex-col items-center justify-center rounded-full bg-white border-2 border-teal-400 shadow-xl transition-all duration-1000 ${
              isExpanding
                ? 'w-44 h-44 scale-105'
                : isContracting
                ? 'w-28 h-28 scale-95'
                : 'w-36 h-36 scale-100'
            }`}
          >
            <span className="text-4xl font-extrabold text-stone-800 tracking-tight">
              {countdown}
            </span>
            <span className="text-[10px] text-teal-700 font-bold uppercase tracking-wider mt-0.5">
              segundos
            </span>
          </div>
        </div>

        {/* Phase instruction */}
        <div className="space-y-1">
          <h4 className={`text-lg font-bold ${currentInfo.color} transition-colors duration-300`}>
            {currentInfo.title}
          </h4>
          <p className="text-xs text-stone-500 max-w-xs mx-auto">
            {currentInfo.subtitle}
          </p>
        </div>

        {/* Bottom controls */}
        <div className="flex items-center justify-between w-full pt-4 border-t border-stone-100">
          <div className="text-xs text-stone-500">
            Ciclos completos: <strong className="text-teal-700 font-bold">{cyclesCompleted}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsActive(!isActive)}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition"
              title={isActive ? 'Pausar' : 'Continuar'}
            >
              {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                setPhase('inspire');
                setCountdown(getPhaseDuration(technique, 'inspire'));
                setCyclesCompleted(0);
                setIsActive(true);
              }}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition"
              title="Reiniciar"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
