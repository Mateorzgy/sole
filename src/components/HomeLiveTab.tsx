import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Cloud,
  CloudSun,
  Compass,
  Droplets,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  X,
} from 'lucide-react';
import {
  calculateTanning,
  cloudCoverToLevel,
  findBestTanningWindow,
  getSkinTypeInfo,
  SPF_OPTIONS,
  SURFACES,
} from '../lib/tanningEngine';
import {
  getWeatherDescription,
  QUICK_LOCATIONS,
  reverseGeocode,
  searchCities,
} from '../lib/weatherApi';
import {
  DiarySession,
  GeoLocation,
  HourlyPoint,
  SpfValue,
  SurfaceId,
  TimerLaunchConfig,
  UserProfile,
  WeatherBundle,
} from '../types';
import { CalculationBreakdown } from './CalculationBreakdown';
import { SolcitoBanner } from './MascotIllustrations';

interface HomeLiveTabProps {
  profile: UserProfile;
  weather: WeatherBundle | null;
  weatherLoading: boolean;
  weatherError: string | null;
  accumulatedTodayPct: number;
  diarySessions: DiarySession[];
  onRefreshWeather: () => void;
  onSelectLocation: (loc: GeoLocation) => void;
  onUpdateProfileQuick: (patch: Partial<UserProfile>) => void;
  onOpenProfileModal: (mode?: 'select' | 'quiz') => void;
  onStartTimer: (config: TimerLaunchConfig) => void;
  onSendToManual: (hour: number, uv: number, temp: number, surface: SurfaceId) => void;
  onOpenDiary: () => void;
}

export const HomeLiveTab: React.FC<HomeLiveTabProps> = ({
  profile,
  weather,
  weatherLoading,
  weatherError,
  accumulatedTodayPct,
  diarySessions,
  onRefreshWeather,
  onSelectLocation,
  onUpdateProfileQuick,
  onOpenProfileModal,
  onStartTimer,
  onSendToManual,
  onOpenDiary,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeoLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [showAlertsPanel, setShowAlertsPanel] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedHourPoint, setSelectedHourPoint] = useState<HourlyPoint | null>(null);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close autocomplete on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Debounced Open-Meteo city search
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchCities(q);
        setSearchResults(res);
        setShowDropdown(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsNotice('Tu navegador no soporta GPS. Buscá tu ciudad arriba.');
      return;
    }
    setGpsLoading(true);
    setGpsNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          onSelectLocation(loc);
          setSearchQuery('');
          setShowDropdown(false);
        } catch {
          setGpsNotice('No pudimos leer el nombre de tu zona, pero intentá buscando tu ciudad.');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        setGpsNotice('Permiso de ubicación denegado. Podés buscar cualquier ciudad en la barra.');
      },
      { enableHighAccuracy: false, timeout: 9000 }
    );
  };

  const skinInfo = getSkinTypeInfo(profile.skinType);

  const currentHour = weather?.current.localHour ?? new Date().getHours();
  const greeting =
    currentHour < 12 ? 'Buen día,' : currentHour < 19 ? 'Buenas tardes,' : 'Buenas noches,';

  const activeUv = selectedHourPoint ? selectedHourPoint.uvIndex : (weather?.current.uvIndex ?? 5.2);
  const activeTemp = selectedHourPoint
    ? selectedHourPoint.temperatureC
    : (weather?.current.temperatureC ?? 26);
  const activeHour = selectedHourPoint ? selectedHourPoint.hour : currentHour;
  const activeClouds = selectedHourPoint
    ? selectedHourPoint.cloudCover
    : (weather?.current.cloudCover ?? 15);

  const liveCalculation = useMemo(
    () =>
      calculateTanning({
        uvIndex: activeUv,
        temperatureC: activeTemp,
        hour: activeHour,
        skinType: profile.skinType,
        spf: profile.defaultSpf,
        surface: profile.defaultSurface,
        cloudLevel: cloudCoverToLevel(activeClouds),
        uvAlreadyIncludesClouds: true,
        accumulatedDosePctToday: accumulatedTodayPct,
      }),
    [
      activeUv,
      activeTemp,
      activeHour,
      activeClouds,
      profile.skinType,
      profile.defaultSpf,
      profile.defaultSurface,
      accumulatedTodayPct,
    ]
  );

  const bestWindow = useMemo(
    () => findBestTanningWindow(weather?.todayHourly ?? []),
    [weather?.todayHourly]
  );

  const daytimeHourly = useMemo(
    () => (weather?.todayHourly ?? []).filter((h) => h.hour >= 7 && h.hour <= 20),
    [weather?.todayHourly]
  );

  const maxChartUv = useMemo(
    () => Math.max(6, ...daytimeHourly.map((h) => h.uvIndex)),
    [daytimeHourly]
  );

  const loggedDatesSet = useMemo(
    () => new Set(diarySessions.map((s) => s.date)),
    [diarySessions]
  );

  const selectedDay = weather?.daily[selectedDayIndex] ?? null;

  const handleLaunchTimer = () => {
    const perSide = liveCalculation.canTanNow ? liveCalculation.recommendedPerSideMin : 15;
    onStartTimer({
      perSideMin: perSide,
      totalMin: perSide * 2,
      reapplyEveryMin: liveCalculation.reapplyEveryMin,
      uvIndex: activeUv,
      effectiveUv: liveCalculation.effectiveUv,
      temperatureC: activeTemp,
      spf: profile.defaultSpf,
      surface: profile.defaultSurface,
      dosePctMed: liveCalculation.sessionDosePctMed,
      hydrationMlPerHour: liveCalculation.hydrationMlPerHour,
      source: 'live',
      locationLabel: weather?.location.name ?? profile.savedLocation.name,
    });
  };

  return (
    <div className="space-y-5 pb-4">
      {/* Top Header (echoes "Good Morning Lutfur Rahman" + Bell + Avatar) */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-1 text-xs font-semibold text-[#6B5044]">
            <span>{greeting}</span>
            <Sun className="h-3.5 w-3.5 text-[#D98A2B]" />
          </p>
          <h1 className="font-display text-2xl font-extrabold leading-tight text-[#3D2218]">
            {profile.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Alert bell button */}
          <button
            type="button"
            onClick={() => setShowAlertsPanel((v) => !v)}
            aria-label="Alertas solares"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#3D2218] text-[#FAF7EC] shadow-sm transition-transform active:scale-95 cursor-pointer"
          >
            <Bell className="h-[18px] w-[18px]" />
            {liveCalculation.warnings.length > 0 && (
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-[#3D2218] bg-[#E8A54B]" />
            )}
          </button>

          {/* Skin Phototype Avatar Pill */}
          <button
            type="button"
            onClick={() => onOpenProfileModal('select')}
            className="flex items-center gap-2 rounded-full border border-[#E3DAC0] bg-[#FFFDF6] py-1 pl-1.5 pr-3 shadow-sm transition-all hover:border-[#3D2218] cursor-pointer"
            title="Cambiar fototipo de piel"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-extrabold text-[#3D2218]"
              style={{
                backgroundColor: skinInfo.swatch,
                borderColor: skinInfo.swatchBorder,
              }}
            >
              {skinInfo.roman}
            </span>
            <span className="text-xs font-bold text-[#3D2218]">Piel {skinInfo.roman}</span>
          </button>
        </div>
      </header>

      {/* Collapsible Bell Alerts Drawer */}
      {showAlertsPanel && (
        <div className="rounded-[24px] border border-[#E3DAC0] bg-[#FFFDF6] p-4 shadow-md">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
              Avisos activos ({liveCalculation.warnings.length})
            </span>
            <button
              type="button"
              onClick={() => setShowAlertsPanel(false)}
              className="rounded-full bg-[#EFE9D5] p-1 text-[#3D2218] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {liveCalculation.warnings.length === 0 ? (
            <p className="text-xs text-[#6B5044]">
              ¡Todo en orden! No hay alertas críticas para las condiciones actuales.
            </p>
          ) : (
            <ul className="space-y-2">
              {liveCalculation.warnings.map((w, i) => (
                <li key={i} className="rounded-xl bg-[#FAF7EC] p-2.5 text-xs text-[#3D2218]">
                  <p className="font-bold">{w.title}</p>
                  <p className="mt-0.5 text-[#6B5044]">{w.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Search Bar + GPS Live Pill (directly echoing Search + "AI Mode" pill) */}
      <div className="flex items-center gap-2" ref={searchRef}>
        <div className="relative flex-1">
          <div className="flex items-center gap-2 rounded-full border border-[#E3DAC0] bg-[#EFE9D5] px-4 py-2.5 focus-within:border-[#3D2218] focus-within:bg-[#FFFDF6]">
            {searching ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#6B5044]" />
            ) : (
              <Search className="h-4 w-4 text-[#6B5044]" />
            )}
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setShowDropdown(true)}
              placeholder={`Cambiar ubicación (${weather?.location.name ?? profile.savedLocation.name}, ${weather?.location.country ?? profile.savedLocation.country})...`}
              className="w-full bg-transparent text-xs font-semibold text-[#3D2218] placeholder-[#8E776A] outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="text-[#6B5044] hover:text-[#3D2218] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {showDropdown && (
            <div className="absolute inset-x-0 top-12 z-30 overflow-hidden rounded-2xl border border-[#E3DAC0] bg-[#FFFDF6] shadow-xl">
              {searchQuery.trim().length >= 2 ? (
                searchResults.length > 0 ? (
                  searchResults.map((loc, idx) => (
                    <button
                      key={`${loc.latitude}-${loc.longitude}-${idx}`}
                      type="button"
                      onClick={() => {
                        onSelectLocation(loc);
                        setSearchQuery('');
                        setShowDropdown(false);
                        setSelectedHourPoint(null);
                        setSelectedDayIndex(0);
                      }}
                      className="flex w-full items-center gap-2.5 border-b border-[#EFE9D5] px-4 py-2.5 text-left text-xs transition-colors last:border-none hover:bg-[#EFE9D5] cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3D2218]" />
                      <div>
                        <p className="font-bold text-[#3D2218]">{loc.name}</p>
                        <p className="text-[11px] text-[#6B5044]">
                          {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                        </p>
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-3 text-xs text-[#6B5044]">
                    {searching ? 'Buscando ciudades...' : 'No encontramos esa ubicación. Probá otro nombre.'}
                  </p>
                )
              ) : (
                <div className="p-2">
                  <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#967D70]">
                    Destinos rápidos · Uruguay (o escribí cualquier ciudad)
                  </p>
                  {QUICK_LOCATIONS.map((loc) => (
                    <button
                      key={`${loc.name}-${loc.latitude}`}
                      type="button"
                      onClick={() => {
                        onSelectLocation(loc);
                        setSearchQuery('');
                        setShowDropdown(false);
                        setSelectedHourPoint(null);
                        setSelectedDayIndex(0);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors hover:bg-[#EFE9D5] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-bold text-[#3D2218]">
                        <MapPin className="h-3.5 w-3.5 text-[#6B5044]" />
                        {loc.name}
                      </span>
                      <span className="text-[11px] text-[#967D70]">
                        {loc.admin1}, {loc.country}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          disabled={gpsLoading}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3D2218]/25 bg-[#FFFDF6] px-3.5 py-2.5 text-xs font-bold text-[#3D2218] shadow-sm transition-all hover:bg-[#EFE9D5] active:scale-95 disabled:opacity-60 cursor-pointer"
        >
          {gpsLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Compass className="h-3.5 w-3.5" />
          )}
          <span>GPS</span>
        </button>
      </div>

      {gpsNotice && (
        <p className="rounded-2xl bg-[#EFE9D5] px-3.5 py-2 text-xs font-medium text-[#3D2218]">
          {gpsNotice}
        </p>
      )}

      {weatherError && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#C24E32]/30 bg-[#F6DADA] px-4 py-3 text-xs text-[#782318]">
          <span>{weatherError}</span>
          <button
            type="button"
            onClick={onRefreshWeather}
            className="shrink-0 rounded-full bg-[#3D2218] px-3 py-1 font-bold text-[#FAF7EC] cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* DARK ESPRESSO HERO CARD (exact match to "Special Offers / Invite & Save 30%") */}
      <section className="relative overflow-hidden rounded-[30px] bg-[#3D2218] p-5 text-[#FAF7EC] shadow-[0_14px_34px_rgba(61,34,24,0.22)]">
        {/* Subtle decorative circles */}
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#FAF7EC]/[0.05]"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#FAF7EC]/80">
            <button
              type="button"
              onClick={() => {
                searchInputRef.current?.focus();
                setShowDropdown(true);
              }}
              title="Cambiar ubicación"
              className="inline-flex items-center gap-1 rounded-full bg-[#FAF7EC]/15 px-2.5 py-0.5 text-[#FAF7EC] transition-colors hover:bg-[#FAF7EC]/25 cursor-pointer"
            >
              <MapPin className="h-3 w-3" />
              <span>
                {weather?.location.name ?? profile.savedLocation.name}
                {(weather?.location.country ?? profile.savedLocation.country)
                  ? `, ${weather?.location.country ?? profile.savedLocation.country}`
                  : ''}
              </span>
            </button>
            <span>
              {selectedHourPoint
                ? `Simulando ${selectedHourPoint.label}`
                : weather
                  ? `En vivo · ${weather.current.localTimeLabel}`
                  : 'Cargando clima...'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedHourPoint && (
              <button
                type="button"
                onClick={() => setSelectedHourPoint(null)}
                className="rounded-full bg-[#FAF7EC]/15 px-2.5 py-1 text-[10px] font-bold text-[#FAF7EC] hover:bg-[#FAF7EC]/25 cursor-pointer"
              >
                Volver a ahora
              </button>
            )}
            <button
              type="button"
              onClick={onRefreshWeather}
              disabled={weatherLoading}
              aria-label="Actualizar clima"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF7EC]/12 text-[#FAF7EC] hover:bg-[#FAF7EC]/22 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-3 grid grid-cols-[1fr_auto] items-center gap-2">
          <div>
            <p className="text-xs font-semibold text-[#E8D8B8]">
              {liveCalculation.canTanNow
                ? `Recomendado · ${liveCalculation.tanningPaceLabel}`
                : 'Sol en pausa'}
            </p>
            <h2 className="mt-0.5 font-display text-[32px] font-extrabold leading-[1.05] text-[#FAF7EC]">
              {liveCalculation.canTanNow
                ? `${liveCalculation.recommendedPerSideMin} min / lado`
                : 'UV muy bajo'}
            </h2>
            <p className="mt-1.5 text-xs leading-snug text-[#FAF7EC]/80">
              {liveCalculation.canTanNow
                ? `${liveCalculation.recommendedTotalMin} min en total · UV ${liveCalculation.effectiveUv} · ${Math.round(activeTemp)}°C`
                : `UV actual ${activeUv} · ${Math.round(activeTemp)}°C · Mejor franja: ${bestWindow.rangeLabel}`}
            </p>

            {/* Quick live metrics pills */}
            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7EC]/12 px-2.5 py-1">
                <Thermometer className="h-3 w-3 text-[#E8D8B8]" />
                {Math.round(activeTemp)}°C
                {weather && !selectedHourPoint && ` (ST ${Math.round(weather.current.apparentTempC)}°)`}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7EC]/12 px-2.5 py-1">
                <Cloud className="h-3 w-3 text-[#E8D8B8]" />
                {activeClouds}% nubes
              </span>
              {weather && !selectedHourPoint && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7EC]/12 px-2.5 py-1">
                  <Droplets className="h-3 w-3 text-[#E8D8B8]" />
                  {weather.current.humidity}%
                </span>
              )}
            </div>

            {/* Cream CTA Pill Button inside Dark Espresso Card */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLaunchTimer}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#FAF7EC] py-2 pl-4 pr-2 text-xs font-extrabold text-[#3D2218] shadow-md transition-transform active:scale-95 cursor-pointer"
              >
                <span>{liveCalculation.canTanNow ? 'Iniciar sesión' : 'Abrir timer'}</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3D2218] text-[#FAF7EC]">
                  <ArrowRight className="h-3.5 w-3.5 stroke-[2.6]" />
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onSendToManual(activeHour, activeUv, Math.round(activeTemp), profile.defaultSurface)
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#FAF7EC]/25 px-3 py-2 text-[11px] font-bold text-[#FAF7EC]/90 hover:bg-[#FAF7EC]/10 cursor-pointer"
              >
                <SlidersHorizontal className="h-3 w-3" />
                Ajustar manual
              </button>
            </div>
          </div>

          {/* Right Retro Running Solcito */}
          <div className="hidden min-[360px]:block">
            <SolcitoBanner className="h-28 w-28 sm:h-32 sm:w-32" />
          </div>
        </div>
      </section>

      {/* Quick Live Modifiers (SPF & Entorno right under hero!) */}
      <div className="rounded-[24px] border border-[#E3DAC0] bg-[#FFFDF6] p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#967D70]">
              Protector aplicado
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SPF_OPTIONS.map((opt) => {
                const active = opt.value === profile.defaultSpf;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateProfileQuick({ defaultSpf: opt.value as SpfValue })}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#3D2218] text-[#FAF7EC]'
                        : 'bg-[#EFE9D5] text-[#6B5044] hover:text-[#3D2218]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#967D70]">
              ¿Dónde estás?
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SURFACES.map((s) => {
                const active = s.id === profile.defaultSurface;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onUpdateProfileQuick({ defaultSurface: s.id })}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#3D2218] text-[#FAF7EC]'
                        : 'bg-[#EFE9D5] text-[#6B5044] hover:text-[#3D2218]'
                    }`}
                  >
                    {s.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* TU SEMANA AL SOL (Exact visual match to "Schedule Your Coffee" 7-day strip!) */}
      {weather && weather.daily.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-lg font-extrabold text-[#3D2218]">
              Tu semana al sol
            </h3>
            <button
              type="button"
              onClick={onOpenDiary}
              className="text-xs font-bold text-[#6B5044] underline decoration-[#3D2218]/25 underline-offset-4 hover:text-[#3D2218] cursor-pointer"
            >
              Ver diario
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 rounded-[26px] border border-[#E3DAC0] bg-[#FFFDF6] px-2 py-3">
            {weather.daily.map((day, idx) => {
              const active = idx === selectedDayIndex;
              const hasSession = loggedDatesSet.has(day.date);
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDayIndex(idx)}
                  className={`flex flex-col items-center rounded-full py-2.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3D2218] text-[#FAF7EC] shadow-md'
                      : 'text-[#6B5044] hover:bg-[#EFE9D5]'
                  }`}
                >
                  <span
                    className={`text-[10px] font-semibold ${
                      active ? 'text-[#FAF7EC]/75' : 'text-[#967D70]'
                    }`}
                  >
                    {idx === 0 ? 'Hoy' : day.weekdayShort}
                  </span>
                  <span className="mt-0.5 font-display text-sm font-extrabold">
                    {day.dayNumber}
                  </span>
                  <span
                    className={`mt-1 rounded-full px-1 py-0.5 text-[9px] font-bold ${
                      active
                        ? 'bg-[#FAF7EC]/18 text-[#FAF7EC]'
                        : day.uvMax >= 8
                          ? 'bg-[#F6DADA] text-[#9A2E22]'
                          : day.uvMax >= 3
                            ? 'bg-[#EFE9D5] text-[#3D2218]'
                            : 'bg-[#F4F0E2] text-[#967D70]'
                    }`}
                  >
                    UV{Math.round(day.uvMax)}
                  </span>
                  {hasSession && (
                    <span
                      className={`mt-1 h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-[#E8A54B]' : 'bg-[#457352]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Preview card when tapping another day */}
          {selectedDay && selectedDayIndex > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E3DAC0] bg-[#EFE9D5]/80 px-4 py-3 text-xs">
              <div>
                <p className="font-bold text-[#3D2218]">
                  {selectedDay.weekdayShort} {selectedDay.dayNumber} ·{' '}
                  {getWeatherDescription(selectedDay.weatherCode).label}
                </p>
                <p className="mt-0.5 text-[#6B5044]">
                  UV máx <strong>{selectedDay.uvMax}</strong> · {selectedDay.tempMin}° /{' '}
                  {selectedDay.tempMax}°C
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-[#6B5044]">
                <span className="inline-flex items-center gap-1">
                  <Sunrise className="h-3.5 w-3.5 text-[#3D2218]" />
                  {selectedDay.sunrise}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sunset className="h-3.5 w-3.5 text-[#3D2218]" />
                  {selectedDay.sunset}
                </span>
              </div>
            </div>
          )}
        </section>
      )}

      {/* BEST TANNING WINDOW + HOURLY UV FORECAST */}
      {daytimeHourly.length > 0 && (
        <section className="rounded-[28px] border border-[#E3DAC0] bg-[#FFFDF6] p-4 shadow-[0_4px_18px_rgba(61,34,24,0.04)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#3D2218]">
                <Sparkles className="h-3 w-3" /> Mejor horario hoy
              </span>
              <h3 className="mt-1.5 font-display text-xl font-extrabold text-[#3D2218]">
                {bestWindow.rangeLabel}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B5044]">{bestWindow.reason}</p>
            </div>
            {bestWindow.quality !== 'none' && (
              <div className="shrink-0 rounded-2xl bg-[#FAF7EC] px-3 py-2 text-right">
                <p className="text-[10px] font-bold uppercase text-[#967D70]">UV prom.</p>
                <p className="font-display text-lg font-extrabold text-[#3D2218]">
                  {bestWindow.avgUv}
                </p>
                <p className="text-[10px] font-semibold text-[#6B5044]">{bestWindow.avgTemp}°C</p>
              </div>
            )}
          </div>

          <p className="mt-3 text-[11px] font-semibold text-[#967D70]">
            Tocá cualquier hora para simular el cálculo en ese horario:
          </p>

          {/* Interactive Hourly Bar Chart */}
          <div className="no-scrollbar mt-2.5 flex items-end gap-1.5 overflow-x-auto pb-1 pt-2">
            {daytimeHourly.map((pt) => {
              const isCurrent = pt.hour === currentHour;
              const isSelected = selectedHourPoint?.hour === pt.hour;
              const inBestWindow =
                bestWindow.quality !== 'none' &&
                pt.hour >= bestWindow.startHour &&
                pt.hour < bestWindow.endHour;

              const barPct = Math.max(10, Math.round((pt.uvIndex / maxChartUv) * 100));
              const barColor = isSelected
                ? '#3D2218'
                : pt.uvIndex >= 8
                  ? '#C24E32'
                  : inBestWindow
                    ? '#457352'
                    : pt.uvIndex >= 3
                      ? '#D98A2B'
                      : '#D4C8AA';

              return (
                <button
                  key={pt.isoTime}
                  type="button"
                  onClick={() =>
                    setSelectedHourPoint(isSelected ? null : pt)
                  }
                  className={`flex min-w-[44px] flex-col items-center rounded-2xl px-1.5 py-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFE9D5] ring-2 ring-[#3D2218]'
                      : isCurrent
                        ? 'bg-[#FAF7EC] ring-1 ring-[#3D2218]/30'
                        : 'hover:bg-[#FAF7EC]'
                  }`}
                >
                  <span className="text-[10px] font-extrabold text-[#3D2218]">
                    {pt.uvIndex.toFixed(1)}
                  </span>
                  <div className="my-1.5 flex h-16 w-4 items-end justify-center rounded-full bg-[#EFE9D5] p-0.5">
                    <div
                      className="w-full rounded-full transition-all"
                      style={{ height: `${barPct}%`, backgroundColor: barColor }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#3D2218]">
                    {Math.round(pt.temperatureC)}°
                  </span>
                  <span
                    className={`mt-0.5 text-[10px] font-semibold ${
                      isCurrent ? 'text-[#3D2218] underline' : 'text-[#967D70]'
                    }`}
                  >
                    {pt.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[10px] font-semibold text-[#6B5044]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#457352]" /> Franja ideal
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D98A2B]" /> UV moderado/alto
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C24E32]" /> UV 8+ (extremo)
            </span>
            {weather && (
              <span className="ml-auto inline-flex items-center gap-1 text-[#967D70]">
                <CloudSun className="h-3 w-3" /> Open-Meteo
              </span>
            )}
          </div>
        </section>
      )}

      {/* Detailed Live Calculation Breakdown */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-lg font-extrabold text-[#3D2218]">
            Tu fórmula {selectedHourPoint ? `a las ${selectedHourPoint.label}` : 'en vivo'}
          </h3>
          <span className="text-xs font-semibold text-[#6B5044]">
            Piel {skinInfo.roman} · {skinInfo.name}
          </span>
        </div>

        <CalculationBreakdown
          result={liveCalculation}
          spf={profile.defaultSpf}
          temperatureC={activeTemp}
          accumulatedTodayPct={accumulatedTodayPct}
        />
      </section>
    </div>
  );
};
