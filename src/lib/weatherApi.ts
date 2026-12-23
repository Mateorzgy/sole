import { DailyForecast, GeoLocation, HourlyPoint, WeatherBundle } from '../types';

export const DEFAULT_LOCATION: GeoLocation = {
  name: 'Rocha',
  admin1: 'Rocha',
  country: 'Uruguay',
  latitude: -34.4833,
  longitude: -54.3333,
};

export const QUICK_LOCATIONS: GeoLocation[] = [
  DEFAULT_LOCATION,
  { name: 'La Paloma', admin1: 'Rocha', country: 'Uruguay', latitude: -34.6627, longitude: -54.1645 },
  { name: 'Punta del Diablo', admin1: 'Rocha', country: 'Uruguay', latitude: -34.0456, longitude: -53.5419 },
  { name: 'Cabo Polonio', admin1: 'Rocha', country: 'Uruguay', latitude: -34.4025, longitude: -53.7844 },
  { name: 'Punta del Este', admin1: 'Maldonado', country: 'Uruguay', latitude: -34.9667, longitude: -54.95 },
  { name: 'Montevideo', admin1: 'Montevideo', country: 'Uruguay', latitude: -34.9011, longitude: -56.1645 },
];

const WEEKDAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export async function searchCities(query: string): Promise<GeoLocation[]> {
  const clean = query.trim();
  if (clean.length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    clean
  )}&count=6&language=es&format=json`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('No se pudo buscar la ciudad');
  const data = await res.json();
  if (!data.results || !Array.isArray(data.results)) return [];

  return data.results.map(
    (item: {
      name: string;
      admin1?: string;
      country?: string;
      latitude: number;
      longitude: number;
    }) => ({
      name: item.name,
      admin1: item.admin1,
      country: item.country ?? '',
      latitude: item.latitude,
      longitude: item.longitude,
    })
  );
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoLocation> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=es`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || 'Tu ubicación';
      return {
        name: city,
        admin1: data.principalSubdivision || undefined,
        country: data.countryName || '',
        latitude: lat,
        longitude: lon,
      };
    }
  } catch {
    // Fallback quietly to coordinates label
  }
  return {
    name: 'Tu ubicación',
    country: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
    latitude: lat,
    longitude: lon,
  };
}

export function getWeatherDescription(code: number): { label: string; kind: 'sun' | 'partly' | 'cloud' | 'rain' } {
  if (code === 0) return { label: 'Despejado', kind: 'sun' };
  if (code <= 2) return { label: 'Algo nublado', kind: 'partly' };
  if (code === 3 || code === 45 || code === 48) return { label: 'Nublado', kind: 'cloud' };
  return { label: 'Lluvia / Inestable', kind: 'rain' };
}

export async function fetchWeatherBundle(location: GeoLocation): Promise<WeatherBundle> {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${location.latitude}&longitude=${location.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,cloud_cover,weather_code,is_day` +
    `&hourly=temperature_2m,apparent_temperature,uv_index,cloud_cover,weather_code` +
    `&daily=uv_index_max,temperature_2m_max,temperature_2m_min,sunrise,sunset,weather_code` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('No pudimos conectar con el servicio del clima. Probá de nuevo o usá el modo Manual.');
  }

  const data = await res.json();
  const currentTimeStr: string = data.current?.time ?? new Date().toISOString();
  // Format like "2026-12-22T11:45"
  const todayDateStr = currentTimeStr.slice(0, 10);
  const localHour = parseInt(currentTimeStr.slice(11, 13), 10) || new Date().getHours();
  const localTimeLabel = currentTimeStr.slice(11, 16) || `${String(localHour).padStart(2, '0')}:00`;

  const hourlyTimes: string[] = data.hourly?.time ?? [];
  const hourlyTemps: number[] = data.hourly?.temperature_2m ?? [];
  const hourlyApparent: number[] = data.hourly?.apparent_temperature ?? [];
  const hourlyUv: number[] = data.hourly?.uv_index ?? [];
  const hourlyCloud: number[] = data.hourly?.cloud_cover ?? [];
  const hourlyCode: number[] = data.hourly?.weather_code ?? [];

  const todayHourly: HourlyPoint[] = [];
  let currentUvFromHourly = 0;

  for (let i = 0; i < hourlyTimes.length; i++) {
    const t = hourlyTimes[i];
    if (t.startsWith(todayDateStr)) {
      const hr = parseInt(t.slice(11, 13), 10);
      const uvVal = Math.round((hourlyUv[i] ?? 0) * 10) / 10;
      if (hr === localHour) {
        currentUvFromHourly = uvVal;
      }
      todayHourly.push({
        isoTime: t,
        hour: hr,
        label: `${String(hr).padStart(2, '0')}h`,
        temperatureC: Math.round((hourlyTemps[i] ?? 22) * 10) / 10,
        apparentTempC: Math.round((hourlyApparent[i] ?? hourlyTemps[i] ?? 22) * 10) / 10,
        uvIndex: uvVal,
        cloudCover: Math.round(hourlyCloud[i] ?? 0),
        weatherCode: hourlyCode[i] ?? 0,
      });
    }
  }

  const dailyTimes: string[] = data.daily?.time ?? [];
  const dailyUvMax: number[] = data.daily?.uv_index_max ?? [];
  const dailyTempMax: number[] = data.daily?.temperature_2m_max ?? [];
  const dailyTempMin: number[] = data.daily?.temperature_2m_min ?? [];
  const dailySunrise: string[] = data.daily?.sunrise ?? [];
  const dailySunset: string[] = data.daily?.sunset ?? [];
  const dailyCode: number[] = data.daily?.weather_code ?? [];

  const daily: DailyForecast[] = dailyTimes.map((dateStr, idx) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return {
      date: dateStr,
      weekdayShort: WEEKDAYS_ES[dt.getDay()],
      dayNumber: String(d).padStart(2, '0'),
      uvMax: Math.round((dailyUvMax[idx] ?? 0) * 10) / 10,
      tempMax: Math.round(dailyTempMax[idx] ?? 25),
      tempMin: Math.round(dailyTempMin[idx] ?? 16),
      sunrise: (dailySunrise[idx] ?? '').slice(11, 16) || '06:30',
      sunset: (dailySunset[idx] ?? '').slice(11, 16) || '19:45',
      weatherCode: dailyCode[idx] ?? 0,
    };
  });

  const liveUv =
    typeof data.current?.uv_index === 'number'
      ? Math.round(data.current.uv_index * 10) / 10
      : currentUvFromHourly;

  return {
    location,
    fetchedAt: new Date().toISOString(),
    current: {
      temperatureC: Math.round((data.current?.temperature_2m ?? 25) * 10) / 10,
      apparentTempC: Math.round((data.current?.apparent_temperature ?? 25) * 10) / 10,
      humidity: Math.round(data.current?.relative_humidity_2m ?? 50),
      cloudCover: Math.round(data.current?.cloud_cover ?? 15),
      uvIndex: liveUv,
      weatherCode: data.current?.weather_code ?? 0,
      isDay: (data.current?.is_day ?? 1) === 1,
      localHour,
      localTimeLabel,
    },
    todayHourly,
    daily,
  };
}
