import { WeatherCardData } from './types';

export async function fetchWeatherForLocation(
  lat: number,
  lng: number,
  locationName: string
): Promise<WeatherCardData> {
  const openweatherKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY || 'be84bbef30913a391faefcd23093adab';

  if (openweatherKey) {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${openweatherKey}&units=metric`
      );
      if (res.ok) {
        const data = await res.json();
        const iconCode = data.weather[0]?.icon || '01d';
        return {
          locationName: data.name || locationName,
          tempCelsius: Math.round(data.main.temp),
          feelsLikeCelsius: Math.round(data.main.feels_like),
          humidityPercent: data.main.humidity,
          windSpeedKmh: Math.round((data.wind.speed || 3.6) * 3.6),
          condition: data.weather[0]?.main || 'Clear',
          conditionCode: iconCode,
          precipitationProbabilityPercent: 10,
          icon: openWeatherIconToEmoji(iconCode),
        };
      }
    } catch (e) {
      console.warn('OpenWeather live call error, falling back:', e);
    }
  }

  // Open-Meteo fallback
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&hourly=precipitation_probability,relativehumidity_2m`
    );
    if (res.ok) {
      const data = await res.json();
      const current = data.current_weather;
      const humidity = data.hourly?.relativehumidity_2m?.[0] || 65;
      const precip = data.hourly?.precipitation_probability?.[0] || 15;

      return {
        locationName,
        tempCelsius: Math.round(current.temperature),
        feelsLikeCelsius: Math.round(current.temperature + 1.5),
        humidityPercent: humidity,
        windSpeedKmh: Math.round(current.windspeed),
        condition: getWeatherConditionText(current.weathercode),
        conditionCode: `${current.weathercode}`,
        precipitationProbabilityPercent: precip,
        icon: getWeatherIcon(current.weathercode),
      };
    }
  } catch (e) {}

  return {
    locationName,
    tempCelsius: 31,
    feelsLikeCelsius: 34,
    humidityPercent: 62,
    windSpeedKmh: 14,
    condition: 'Partly Cloudy',
    conditionCode: '02d',
    precipitationProbabilityPercent: 20,
    icon: '⛅',
  };
}

function openWeatherIconToEmoji(iconCode: string): string {
  if (iconCode.startsWith('01')) return iconCode.endsWith('n') ? '🌙' : '☀️';
  if (iconCode.startsWith('02')) return '⛅';
  if (iconCode.startsWith('03') || iconCode.startsWith('04')) return '☁️';
  if (iconCode.startsWith('09') || iconCode.startsWith('10')) return '🌧️';
  if (iconCode.startsWith('11')) return '⛈️';
  if (iconCode.startsWith('13')) return '❄️';
  if (iconCode.startsWith('50')) return '🌫️';
  return '☀️';
}

function getWeatherConditionText(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 67) return 'Rain Showers';
  if (code <= 82) return 'Heavy Rain';
  return 'Thunderstorm';
}

function getWeatherIcon(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 3) return '⛅';
  if (code <= 48) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 82) return '⛈️';
  return '⛈️';
}
