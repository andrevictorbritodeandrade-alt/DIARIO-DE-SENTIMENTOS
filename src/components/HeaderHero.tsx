import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Calendar,
  Clock,
  Wind,
  Lightbulb,
  CloudRain,
  Volume2,
  VolumeX,
  Sparkles,
  RefreshCw,
  Trees,
  Waves
} from 'lucide-react';
import { fetchLocalWeather, WeatherData, getWeatherDescription } from '../services/weatherService';
import { BrainHeartEmblem } from './BrainHeartEmblem';
import { playAmbientSound, stopAmbientSound, getCurrentSoundState } from '../utils/ambientAudio';

interface HeaderHeroProps {
  isConnectedToCloud?: boolean;
  lastAutoSaved?: string;
  onOpenBreathing: () => void;
  onOpenTips: () => void;
}

const QUOTES_POOL = [
  {
    topic: 'AUTOACEITAÇÃO',
    quote: '“SEU VALOR NÃO DEPENDE DA SUA PRODUTIVIDADE DE HOJE.”'
  },
  {
    topic: 'AUTORREGULAÇÃO',
    quote: '“PAUSAR PARA REGULAR OS SENTIDOS É UM ATO DE SAÚDE, NÃO DE PREGUIÇA.”'
  },
  {
    topic: 'RITMO & FOCO',
    quote: '“O CÉREBRO FUNCIONA POR ONDAS. RESPEITE SEUS MOMENTOS DE RECARGA.”'
  },
  {
    topic: 'GENTILEZA MENTAL',
    quote: '“UMA AÇÃO MICROSCÓPICA JÁ DESFAZ A PARALISIA. VÁ COM CALMA.”'
  }
];

export const HeaderHero: React.FC<HeaderHeroProps> = ({
  onOpenBreathing,
  onOpenTips
}) => {
  const [weather, setWeather] = useState<WeatherData>({
    temp: 21,
    apparentTemp: 24,
    rainProbability: 96,
    weatherCode: 51,
    description: 'Garoa',
    cityName: 'MARICÁ, RJ',
    loading: true
  });
  const [currentTime, setCurrentTime] = useState<string>('11:58:16');
  const [currentDateFormatted, setCurrentDateFormatted] = useState<string>('Qui., 27 de ago. de 2026');
  const [quoteIndex, setQuoteIndex] = useState<number>(0);

  // Soundscape audio state
  const [activeSound, setActiveSound] = useState<'rain' | 'ocean' | 'breeze' | 'river' | 'none'>('none');
  const [showSoundMenu, setShowSoundMenu] = useState(false);

  // Live Clock & Date update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      setCurrentTime(timeStr);

      const rawDate = now.toLocaleDateString('pt-BR', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      // "Qui., 27 de ago. de 2026"
      setCurrentDateFormatted(rawDate.charAt(0).toUpperCase() + rawDate.slice(1));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch weather on mount
  const handleLoadWeather = async () => {
    try {
      const data = await fetchLocalWeather();
      // Format city name to uppercase with state if available
      let formattedCity = data.cityName ? data.cityName.toUpperCase() : 'MARICÁ, RJ';
      if (formattedCity && !formattedCity.includes(',')) {
        formattedCity = `${formattedCity}, BR`;
      }

      setWeather({
        ...data,
        cityName: formattedCity,
        description: data.description || 'Garoa'
      });
    } catch (e) {
      console.warn('Erro ao carregar clima:', e);
    }
  };

  useEffect(() => {
    handleLoadWeather();
  }, []);

  const toggleSound = (sound: 'rain' | 'ocean' | 'breeze' | 'river') => {
    if (activeSound === sound) {
      stopAmbientSound();
      setActiveSound('none');
    } else {
      playAmbientSound(sound, 0.25);
      setActiveSound(sound);
    }
  };

  const nextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % QUOTES_POOL.length);
  };

  const currentQuote = QUOTES_POOL[quoteIndex];

  return (
    <header
      id="main-hero-header-banner"
      className="relative w-full rounded-3xl p-3.5 sm:p-5 lg:p-6 text-white shadow-xl transition-all duration-300 border border-teal-900/30 overflow-visible"
      style={{
        background: 'linear-gradient(135deg, #093c36 0%, #0e4c44 35%, #185e54 65%, #ca8a04 100%)'
      }}
    >
      {/* Decorative inner aura */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-teal-950/40 via-transparent to-amber-500/20 pointer-events-none" />

      <div className="relative z-10 space-y-4">
        {/* ========================================================
            ROW 1: LOGO + TITLE & 3-BUTTON ACTION ROW
        ======================================================== */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full">
          {/* Top-Left Logo and Title Area */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-shrink-0">
            {/* Stylized golden-teal brain-and-heart emblem */}
            <BrainHeartEmblem className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 flex-shrink-0" />

            <div className="space-y-0.5 min-w-0">
              {/* Main Title in Serif golden-creme in a SINGLE LINE (Negrito) */}
              <h1
                className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-black tracking-tight text-[#fef3c7] leading-tight drop-shadow-sm font-['Playfair_Display',Georgia,serif] uppercase whitespace-nowrap"
                style={{ letterSpacing: '0.015em' }}
                title="RELATOS DE SENTIMENTOS DA MENTE"
              >
                RELATOS DE SENTIMENTOS DA MENTE
              </h1>

              {/* Subtitle (Itálico e fino) & Tag */}
              <div className="flex items-center gap-2 flex-nowrap pt-0.5">
                <span className="text-[11px] sm:text-xs md:text-sm font-normal italic tracking-wide text-white/90 font-['Plus_Jakarta_Sans',sans-serif] uppercase whitespace-nowrap">
                  REGULAÇÃO EMOCIONAL
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wider uppercase bg-[#0c4a45]/80 text-[#99f6e4] border border-teal-300/30 shadow-xs backdrop-blur-xs whitespace-nowrap">
                  TDAH & TEA
                </span>
              </div>
            </div>
          </div>

          {/* Top-Right Action Buttons: Responsive and cleanly spaced on the far right */}
          <div className="flex items-center justify-start md:justify-end gap-2 flex-wrap sm:flex-nowrap flex-shrink-0">
            {/* Button 1: SONS DE FOCO */}
            <div className="relative">
              <button
                id="btn-sons-de-foco"
                type="button"
                onClick={() => setShowSoundMenu(!showSoundMenu)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs active:scale-95 whitespace-nowrap ${
                  activeSound !== 'none'
                    ? 'bg-teal-500 text-white border border-teal-300'
                    : 'bg-white/95 hover:bg-white text-stone-800 border border-stone-200/60'
                }`}
                title="Sons relaxantes sintetizados em tempo real"
              >
                <span className="flex items-center gap-0.5">
                  <span className="w-0.5 h-1.5 bg-stone-700 rounded-full animate-pulse"></span>
                  <span className="w-0.5 h-2.5 bg-stone-700 rounded-full animate-pulse delay-75"></span>
                  <span className="w-0.5 h-2 bg-stone-700 rounded-full animate-pulse delay-150"></span>
                </span>
                <span>SONS DE FOCO</span>
              </button>

              {/* Sound menu dropdown */}
              {showSoundMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowSoundMenu(false)}
                  />
                  <div
                    id="soundscape-hero-menu"
                    className="absolute right-0 mt-2 z-50 w-56 max-w-[calc(100vw-32px)] p-3 bg-white text-stone-800 rounded-2xl border border-stone-200 shadow-2xl space-y-2.5 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="flex items-center justify-between border-b border-stone-100 pb-1.5">
                      <span className="text-xs font-bold text-stone-900">Sons de Foco</span>
                      {activeSound !== 'none' && (
                        <button
                          type="button"
                          onClick={() => {
                            stopAmbientSound();
                            setActiveSound('none');
                          }}
                          className="text-[10px] text-rose-600 hover:underline font-semibold"
                        >
                          Silenciar
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'rain', label: 'Chuva', icon: CloudRain, color: 'text-sky-600' },
                        { id: 'ocean', label: 'Ondas', icon: Waves, color: 'text-teal-600' },
                        { id: 'river', label: 'Riacho', icon: Trees, color: 'text-emerald-600' },
                        { id: 'breeze', label: 'Brisa', icon: Wind, color: 'text-indigo-600' }
                      ].map((item) => {
                        const Icon = item.icon;
                        const isSelected = activeSound === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleSound(item.id as any)}
                            className={`p-2 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 border transition ${
                              isSelected
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Button 2: RESPIRAÇÃO (Dark rich teal pill, white text) */}
            <button
              id="btn-respiracao"
              type="button"
              onClick={onOpenBreathing}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#0c4a45] hover:bg-[#093a36] text-white border border-teal-400/50 shadow-xs transition active:scale-95 whitespace-nowrap flex-shrink-0"
              title="Exercício guiado de respiração consciente 4x4"
            >
              <Wind className="w-3 h-3 text-teal-200 animate-pulse" />
              <span>RESPIRAÇÃO</span>
            </button>

            {/* Button 3: ESTRATÉGIAS (Frosted white pill, dark text) */}
            <button
              id="btn-estrategias"
              type="button"
              onClick={onOpenTips}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white/95 hover:bg-white text-stone-800 border border-stone-200/60 shadow-xs transition active:scale-95 whitespace-nowrap flex-shrink-0"
              title="Estratégias de autorregulação e conforto sensorial"
            >
              <Lightbulb className="w-3 h-3 text-amber-600" />
              <span>ESTRATÉGIAS</span>
            </button>
          </div>
        </div>

        {/* ========================================================
            ROW 2: HORIZONTAL INFORMATION BAR (MIDDLE)
        ======================================================== */}
        <div
          id="hero-horizontal-info-bar"
          className="border-t border-white/20 pt-2.5 flex items-center gap-2 sm:gap-3 text-xs sm:text-[13px] font-semibold text-white/95 flex-wrap overflow-x-auto scrollbar-none"
        >
          {/* GPS Location */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <MapPin className="w-4 h-4 text-[#5eead4] flex-shrink-0" />
            <span className="tracking-wide uppercase font-bold text-[#f0fdfa]">
              {weather.cityName || 'MARICÁ, RJ'}
            </span>
          </div>

          <span className="text-white/30 hidden sm:inline">|</span>

          {/* Temperature & Condition */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <CloudRain className="w-4 h-4 text-[#7dd3fc] flex-shrink-0" />
            <span>
              {weather.temp}°C ({weather.description})
            </span>
          </div>

          <span className="text-white/30 hidden sm:inline">|</span>

          {/* Apparent Temp */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-white/75 font-normal">SENS:</span>
            <span className="font-bold text-[#fef08a]">{weather.apparentTemp}°C</span>
          </div>

          <span className="text-white/30 hidden sm:inline">|</span>

          {/* Rain probability */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-white/75 font-normal">CHUVA:</span>
            <span className="font-bold text-[#bae6fd]">{weather.rainProbability}%</span>
          </div>

          <span className="text-white/30 hidden sm:inline">|</span>

          {/* Date */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#5eead4] flex-shrink-0" />
            <span className="text-white/90">{currentDateFormatted}</span>
          </div>

          <span className="text-white/40">•</span>

          {/* Time */}
          <div className="flex items-center gap-1 flex-shrink-0 font-mono text-white/90">
            <span>{currentTime}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
