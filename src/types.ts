export type SkinTypeId = 1 | 2 | 3 | 4 | 5 | 6;

export type SurfaceId = 'city' | 'sand' | 'water' | 'snow';

export type CloudLevelId = 'clear' | 'partly' | 'overcast';

export type SpfValue = 0 | 15 | 30 | 50 | 55; // 55 represents SPF 50+

export type TabId = 'live' | 'manual' | 'timer' | 'diary' | 'guide';

export type TanningPaceId = 'none' | 'slow' | 'ideal' | 'fast' | 'danger';

export interface SkinTypeInfo {
  id: SkinTypeId;
  roman: string;
  name: string;
  shortDesc: string;
  reaction: string;
  med: number; // Minimal Erythemal Dose in J/m^2
  swatch: string;
  swatchBorder: string;
  cautionNote?: string;
}

export interface SurfaceInfo {
  id: SurfaceId;
  label: string;
  shortLabel: string;
  multiplier: number;
  extraPct: string;
  hint: string;
}

export interface CloudInfo {
  id: CloudLevelId;
  label: string;
  factor: number;
  uvPassesPct: number;
}

export interface CalculationInput {
  uvIndex: number;
  temperatureC: number;
  hour: number; // 0-23
  skinType: SkinTypeId;
  spf: SpfValue;
  surface: SurfaceId;
  cloudLevel: CloudLevelId;
  /** True when uvIndex comes from Open-Meteo (already includes cloud attenuation) */
  uvAlreadyIncludesClouds?: boolean;
  /** Today's already accumulated UV dose percentage (0-100+) from Diary */
  accumulatedDosePctToday?: number;
}

export interface CalculationResult {
  effectiveUv: number;
  uvRiskLevel: 'Bajo' | 'Moderado' | 'Alto' | 'Muy alto' | 'Extremo';
  tanningPace: TanningPaceId;
  tanningPaceLabel: string;
  tanningPaceDesc: string;
  unprotectedBurnMin: number;
  protectedBurnMin: number;
  recommendedTotalMin: number;
  recommendedPerSideMin: number;
  sessionDosePctMed: number;
  projectedDailyDosePct: number;
  suggestedSpf: string;
  reapplyEveryMin: number;
  hydrationMlPerHour: number;
  hydrationNote: string;
  heatStressLevel: 'Fresco' | 'Agradable' | 'Calor' | 'Calor intenso';
  timeOfDayNote: string;
  warnings: {
    severity: 'info' | 'warn' | 'danger';
    title: string;
    detail: string;
  }[];
  canTanNow: boolean;
}

export interface GeoLocation {
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface HourlyPoint {
  isoTime: string;
  hour: number;
  label: string;
  temperatureC: number;
  apparentTempC: number;
  uvIndex: number;
  cloudCover: number;
  weatherCode: number;
}

export interface DailyForecast {
  date: string; // YYYY-MM-DD
  weekdayShort: string;
  dayNumber: string;
  uvMax: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  weatherCode: number;
}

export interface WeatherBundle {
  location: GeoLocation;
  fetchedAt: string;
  current: {
    temperatureC: number;
    apparentTempC: number;
    humidity: number;
    cloudCover: number;
    uvIndex: number;
    weatherCode: number;
    isDay: boolean;
    localHour: number;
    localTimeLabel: string;
  };
  todayHourly: HourlyPoint[];
  daily: DailyForecast[];
}

export interface BestWindow {
  startHour: number;
  endHour: number;
  rangeLabel: string;
  avgUv: number;
  maxUv: number;
  avgTemp: number;
  quality: 'ideal' | 'good' | 'caution' | 'none';
  reason: string;
}

export interface UserProfile {
  name: string;
  skinType: SkinTypeId;
  defaultSpf: SpfValue;
  defaultSurface: SurfaceId;
  onboardingDone: boolean;
  savedLocation: GeoLocation;
  locationCustomized?: boolean;
}

export interface DiarySession {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMin: number;
  uvIndex: number;
  effectiveUv: number;
  temperatureC: number;
  spf: SpfValue;
  surface: SurfaceId;
  dosePctMed: number;
  source: 'live' | 'manual' | 'timer';
  locationLabel: string;
  feeling: 'genial' | 'caluroso' | 'rojizo' | 'suave';
  note?: string;
}

export interface TimerLaunchConfig {
  perSideMin: number;
  totalMin: number;
  reapplyEveryMin: number;
  uvIndex: number;
  effectiveUv: number;
  temperatureC: number;
  spf: SpfValue;
  surface: SurfaceId;
  dosePctMed: number;
  hydrationMlPerHour: number;
  source: 'live' | 'manual';
  locationLabel: string;
}
