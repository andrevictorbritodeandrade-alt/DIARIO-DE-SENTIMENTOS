export interface WeatherData {
  temp: number;
  apparentTemp: number;
  rainProbability: number;
  weatherCode: number;
  description: string;
  cityName?: string;
  loading: boolean;
  error?: string;
}

const WEATHER_CODE_MAP: Record<number, { desc: string; icon: string }> = {
  0: { desc: 'Céu limpo', icon: '☀️' },
  1: { desc: 'Predomínio de sol', icon: '🌤️' },
  2: { desc: 'Parcialmente nublado', icon: '⛅' },
  3: { desc: 'Nublado', icon: '☁️' },
  45: { desc: 'Nevoeiro', icon: '🌫️' },
  48: { desc: 'Nevoeiro com geada', icon: '🌫️' },
  51: { desc: 'Garoa leve', icon: '🌦️' },
  53: { desc: 'Garoa moderada', icon: '🌧️' },
  55: { desc: 'Garoa densa', icon: '🌧️' },
  61: { desc: 'Chuva fraca', icon: '🌦️' },
  63: { desc: 'Chuva moderada', icon: '🌧️' },
  65: { desc: 'Chuva forte', icon: '🌧️' },
  80: { desc: 'Pancadas de chuva', icon: '🌦️' },
  81: { desc: 'Chuva torrencial', icon: '⛈️' },
  95: { desc: 'Tempestade', icon: '⚡' },
  96: { desc: 'Tempestade com granizo', icon: '⛈️' },
  99: { desc: 'Tempestade forte', icon: '⛈️' }
};

export function getWeatherDescription(code: number): { desc: string; icon: string } {
  return WEATHER_CODE_MAP[code] || { desc: 'Tempo estável', icon: '🌤️' };
}

export async function fetchLocalWeather(): Promise<WeatherData> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        temp: 24,
        apparentTemp: 25,
        rainProbability: 10,
        weatherCode: 1,
        description: 'GPS não suportado',
        cityName: 'Localização indisponível',
        loading: false,
        error: 'Geolocalização não suportada no navegador.'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;

          // Fetch Open-Meteo forecast
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m&hourly=precipitation_probability&timezone=auto`;
          const res = await fetch(url);
          const data = await res.json();

          const temp = Math.round(data.current?.temperature_2m ?? 24);
          const apparentTemp = Math.round(data.current?.apparent_temperature ?? temp);
          const weatherCode = data.current?.weather_code ?? 0;
          const weatherInfo = getWeatherDescription(weatherCode);

          // Get current hour rain probability
          let rainProb = 0;
          if (data.hourly?.precipitation_probability) {
            const currentHour = new Date().getHours();
            rainProb = data.hourly.precipitation_probability[currentHour] ?? 0;
          }

          // Try reverse geocoding
          let cityName = 'Sua Cidade';
          try {
            const geoRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`
            );
            const geoData = await geoRes.json();
            cityName = geoData.city || geoData.locality || geoData.principalSubdivision || 'Sua Região';
          } catch {
            cityName = 'Local Atual';
          }

          resolve({
            temp,
            apparentTemp,
            rainProbability: rainProb,
            weatherCode,
            description: weatherInfo.desc,
            cityName,
            loading: false
          });
        } catch (err: any) {
          resolve({
            temp: 23,
            apparentTemp: 24,
            rainProbability: 15,
            weatherCode: 1,
            description: 'Predomínio de sol',
            cityName: 'Clima Local',
            loading: false,
            error: 'Não foi possível carregar dados da previsão.'
          });
        }
      },
      (err) => {
        // GPS permission denied or timeout
        resolve({
          temp: 24,
          apparentTemp: 25,
          rainProbability: 20,
          weatherCode: 2,
          description: 'Aguardando permissão GPS',
          cityName: 'Permissão GPS necessária',
          loading: false,
          error: err.message
        });
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  });
}
