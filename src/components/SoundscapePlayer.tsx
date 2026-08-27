import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, CloudRain, Waves, Wind, Trees } from 'lucide-react';
import { playAmbientSound, stopAmbientSound, getCurrentSoundState } from '../utils/ambientAudio';

export const SoundscapePlayer: React.FC = () => {
  const [activeSound, setActiveSound] = useState<'rain' | 'ocean' | 'breeze' | 'river' | 'none'>('none');
  const [isOpen, setIsOpen] = useState(false);
  const [volume, setVolume] = useState(0.25);

  const toggleSound = (sound: 'rain' | 'ocean' | 'breeze' | 'river') => {
    if (activeSound === sound) {
      stopAmbientSound();
      setActiveSound('none');
    } else {
      playAmbientSound(sound, volume);
      setActiveSound(sound);
    }
  };

  const handleMute = () => {
    stopAmbientSound();
    setActiveSound('none');
  };

  const SOUND_OPTIONS = [
    { id: 'rain', label: 'Chuva Suave', icon: CloudRain, color: 'text-sky-600 bg-sky-50' },
    { id: 'ocean', label: 'Ondas do Mar', icon: Waves, color: 'text-teal-600 bg-teal-50' },
    { id: 'river', label: 'Riacho da Floresta', icon: Trees, color: 'text-emerald-600 bg-emerald-50' },
    { id: 'breeze', label: 'Brisa Serena', icon: Wind, color: 'text-indigo-600 bg-indigo-50' }
  ] as const;

  return (
    <div className="relative">
      <button
        id="soundscape-toggle-btn"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 shadow-2xs ${
          activeSound !== 'none'
            ? 'bg-teal-600 border-teal-600 text-white shadow-teal-500/20'
            : 'bg-white/90 hover:bg-white text-stone-600 border-stone-200 hover:border-stone-300'
        }`}
        title="Sons relaxantes para foco e regulação"
      >
        {activeSound !== 'none' ? (
          <>
            <Volume2 className="w-3.5 h-3.5 animate-pulse" />
            <span className="capitalize">{activeSound === 'rain' ? 'Chuva' : activeSound === 'ocean' ? 'Ondas' : activeSound === 'river' ? 'Riacho' : 'Brisa'}</span>
          </>
        ) : (
          <>
            <VolumeX className="w-3.5 h-3.5 text-stone-400" />
            <span>Sons de Foco</span>
          </>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            id="soundscape-dropdown-menu"
            className="absolute right-0 mt-2 z-50 w-64 p-3 bg-white rounded-2xl border border-stone-200/90 shadow-xl space-y-2 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span className="text-xs font-bold text-stone-800">Paisagem Sonora Calmante</span>
              {activeSound !== 'none' && (
                <button
                  type="button"
                  onClick={handleMute}
                  className="text-[11px] text-rose-600 hover:underline font-medium"
                >
                  Silenciar
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {SOUND_OPTIONS.map((item) => {
                const Icon = item.icon;
                const isSelected = activeSound === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSound(item.id)}
                    className={`flex flex-col items-center text-center p-2.5 rounded-xl text-xs font-medium border transition-all ${
                      isSelected
                        ? 'bg-teal-600 border-teal-600 text-white shadow-2xs font-semibold'
                        : `${item.color} border-stone-200/60 hover:border-stone-300 text-stone-700`
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    <span className="text-[11px] leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-stone-400 text-center pt-1">
              Sintetizado em tempo real pelo navegador
            </p>
          </div>
        </>
      )}
    </div>
  );
};
