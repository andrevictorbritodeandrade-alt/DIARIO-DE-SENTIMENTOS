import React, { useState, useEffect } from 'react';
import { CloudRain, Thermometer, MapPin, RefreshCw, Sparkles, Sun, Compass } from 'lucide-react';
import { fetchLocalWeather, WeatherData, getWeatherDescription } from '../services/weatherService';

export const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData>({
    temp: 24,
    apparentTemp: 25,
    rainProbability: 15,
    weatherCode: 1,
    description: 'Carregando clima...',
    loading: true
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadWeather = async () => {
    setRefreshing(true);
    const data = await fetchLocalWeather();
    setWeather(data);
    setRefreshing(false);
  };

  useEffect(() => {
    loadWeather();
  }, []);

  const weatherInfo = getWeatherDescription(weather.weatherCode);

  return (
    <div
      id="weather-widget-card"
      className="bg-gradient-to-br from-teal-50/90 via-emerald-50/50 to-sky-50/80 border border-teal-100/90 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5 transition-all duration-300"
    >
      <div className="flex items-center justify-between gap-2 border-b border-teal-100/60 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
          <MapPin className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
          <span className="truncate max-w-[180px] sm:max-w-none">
            {weather.cityName || 'Localização Atual'}
          </span>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-teal-100/80 text-teal-800 font-semibold uppercase tracking-wider">
            GPS
          </span>
        </div>

        <button
          type="button"
          onClick={loadWeather}
          disabled={refreshing}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 bg-white/80 hover:bg-white px-2.5 py-1 rounded-lg border border-teal-200/60 shadow-2xs transition active:scale-95 disabled:opacity-50"
          title="Atualizar clima via GPS"
        >
          <RefreshCw className={`w-3 h-3 text-teal-600 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Atualizar GPS</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-stone-800">
        {/* Temperatura */}
        <div className="flex items-center gap-2 bg-white/70 p-2 sm:p-2.5 rounded-xl border border-teal-100/80 shadow-2xs">
          <span className="text-2xl sm:text-3xl leading-none">{weatherInfo.icon}</span>
          <div>
            <div className="text-[10px] text-stone-600 font-medium uppercase tracking-wide">
              Temperatura
            </div>
            <div className="text-base sm:text-lg font-extrabold text-stone-900 leading-tight">
              {weather.temp}°C
            </div>
          </div>
        </div>

        {/* Sensação Térmica */}
        <div className="flex items-center gap-2 bg-white/70 p-2 sm:p-2.5 rounded-xl border border-teal-100/80 shadow-2xs">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Thermometer className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </div>
          <div>
            <div className="text-[10px] text-stone-600 font-medium uppercase tracking-wide">
              Sensação
            </div>
            <div className="text-base sm:text-lg font-extrabold text-amber-900 leading-tight">
              {weather.apparentTemp}°C
            </div>
          </div>
        </div>

        {/* Probabilidade de Chuva */}
        <div className="flex items-center gap-2 bg-white/70 p-2 sm:p-2.5 rounded-xl border border-teal-100/80 shadow-2xs">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center flex-shrink-0">
            <CloudRain className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </div>
          <div>
            <div className="text-[10px] text-stone-600 font-medium uppercase tracking-wide">
              Prob. Chuva
            </div>
            <div className="text-base sm:text-lg font-extrabold text-sky-900 leading-tight">
              {weather.rainProbability}%
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-stone-600 px-1 pt-0.5 font-medium">
        <span className="flex items-center gap-1 text-teal-800 font-semibold">
          <span>Condição:</span>
          <span>{weather.description}</span>
        </span>
        <span className="text-[10px] text-stone-600 hidden sm:inline">
          O ambiente físico influencia o conforto sensorial e o foco.
        </span>
      </div>
    </div>
  );
};
