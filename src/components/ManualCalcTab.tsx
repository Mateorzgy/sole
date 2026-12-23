import React, { useMemo } from 'react';
import {
  ArrowRight,
  Clock,
  Cloud,
  CloudDownload,
  HelpCircle,
  MapPin,
  Shield,
  Sparkles,
  Sun,
  Thermometer,
} from 'lucide-react';
import {
  calculateTanning,
  CLOUD_LEVELS,
  cloudCoverToLevel,
  estimateTypicalUvForHour,
  getSkinTypeInfo,
  getUvRiskLevel,
  SKIN_TYPES,
  SPF_OPTIONS,
  SURFACES,
} from '../lib/tanningEngine';
import {
  CloudLevelId,
  SkinTypeId,
  SpfValue,
  SurfaceId,
  TimerLaunchConfig,
  WeatherBundle,
} from '../types';
import { CalculationBreakdown } from './CalculationBreakdown';

export interface ManualState {
  hour: number;
  uvIndex: number;
  temperatureC: number;
  skinType: SkinTypeId;
  spf: SpfValue;
  surface: SurfaceId;
  cloudLevel: CloudLevelId;
}

interface ManualCalcTabProps {
  state: ManualState;
  weather: WeatherBundle | null;
  accumulatedTodayPct: number;
  onChange: (patch: Partial<ManualState>) => void;
  onOpenQuiz: () => void;
  onStartTimer: (config: TimerLaunchConfig) => void;
}

export const ManualCalcTab: React.FC<ManualCalcTabProps> = ({
  state,
  weather,
  accumulatedTodayPct,
  onChange,
  onOpenQuiz,
  onStartTimer,
}) => {
  const result = useMemo(
    () =>
      calculateTanning({
        uvIndex: state.uvIndex,
        temperatureC: state.temperatureC,
        hour: state.hour,
        skinType: state.skinType,
        spf: state.spf,
        surface: state.surface,
        cloudLevel: state.cloudLevel,
        uvAlreadyIncludesClouds: false,
        accumulatedDosePctToday: accumulatedTodayPct,
      }),
    [state, accumulatedTodayPct]
  );

  const activeSkin = getSkinTypeInfo(state.skinType);

  const handleSyncLive = () => {
    if (!weather) return;
    onChange({
      hour: weather.current.localHour,
      uvIndex: Math.min(13, Math.round(weather.current.uvIndex * 2) / 2),
      temperatureC: Math.max(10, Math.min(44, Math.round(weather.current.temperatureC))),
      cloudLevel: cloudCoverToLevel(weather.current.cloudCover),
    });
  };

  const handleLaunchTimer = () => {
    const perSide = result.canTanNow ? result.recommendedPerSideMin : 15;
    onStartTimer({
      perSideMin: perSide,
      totalMin: perSide * 2,
      reapplyEveryMin: result.reapplyEveryMin,
      uvIndex: state.uvIndex,
      effectiveUv: result.effectiveUv,
      temperatureC: state.temperatureC,
      spf: state.spf,
      surface: state.surface,
      dosePctMed: result.sessionDosePctMed,
      hydrationMlPerHour: result.hydrationMlPerHour,
      source: 'manual',
      locationLabel: 'Simulación manual',
    });
  };

  return (
    <div className="space-y-5 pb-4">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-3 py-1 text-[11px] font-bold text-[#3D2218]">
            Modo simulación
          </span>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[#3D2218]">
            Calculadora manual
          </h1>
          <p className="text-xs text-[#6B5044]">
            Ajustá cualquier escenario para planificar tu bronceado al detalle.
          </p>
        </div>

        {weather && (
          <button
            type="button"
            onClick={handleSyncLive}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E3DAC0] bg-[#FFFDF6] px-3 py-2 text-[11px] font-bold text-[#3D2218] shadow-sm hover:bg-[#EFE9D5] cursor-pointer"
          >
            <CloudDownload className="h-3.5 w-3.5" />
            <span>Copiar clima</span>
          </button>
        )}
      </header>

      {/* Dark Espresso Instant Result Banner */}
      <section className="rounded-[28px] bg-[#3D2218] p-5 text-[#FAF7EC] shadow-[0_12px_30px_rgba(61,34,24,0.2)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#E8D8B8]">
              Resultado estimado · {result.tanningPaceLabel}
            </p>
            <p className="mt-0.5 font-display text-3xl font-extrabold">
              {result.canTanNow ? `${result.recommendedPerSideMin} min / lado` : 'Sin estímulo UV'}
            </p>
            <p className="mt-1 text-xs text-[#FAF7EC]/80">
              {result.canTanNow
                ? `${result.recommendedTotalMin} min totales · UV efectivo ${result.effectiveUv} · Quemadura ~${state.spf === 0 ? result.unprotectedBurnMin : result.protectedBurnMin}m`
                : `UV efectivo ${result.effectiveUv} — Subí el UV a 3+ para bronceado activo`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLaunchTimer}
            className="inline-flex items-center gap-2 rounded-full bg-[#FAF7EC] py-2.5 pl-4 pr-2 text-xs font-extrabold text-[#3D2218] shadow-md transition-transform active:scale-95 cursor-pointer"
          >
            <span>Llevar al timer</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3D2218] text-[#FAF7EC]">
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
          </button>
        </div>
      </section>

      {/* Controls Grid (1 col mobile, 2 cols wider desktop) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Card 1: Hora, UV & Temperatura */}
        <div className="space-y-5 rounded-[28px] border border-[#E3DAC0] bg-[#FFFDF6] p-4 shadow-sm">
          {/* Hour Slider */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
                <Clock className="h-3.5 w-3.5" />
                Hora del día
              </label>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#3D2218] px-3 py-0.5 font-display text-sm font-extrabold text-[#FAF7EC]">
                  {String(state.hour).padStart(2, '0')}:00
                </span>
              </div>
            </div>
            <input
              type="range"
              min={6}
              max={20}
              step={1}
              value={state.hour}
              onChange={(e) => onChange({ hour: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to right, #3D2218 ${((state.hour - 6) / 14) * 100}%, #E3DAC0 ${((state.hour - 6) / 14) * 100}%)`,
              }}
              className="sole-slider"
            />
            <div className="mt-1.5 flex items-center justify-between text-[10px] font-semibold text-[#967D70]">
              <span>06:00</span>
              <button
                type="button"
                onClick={() => onChange({ uvIndex: estimateTypicalUvForHour(state.hour) })}
                className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-2.5 py-0.5 text-[10px] font-bold text-[#3D2218] hover:bg-[#E3DAC0] cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                Estimar UV de las {String(state.hour).padStart(2, '0')}h
              </button>
              <span>20:00</span>
            </div>
          </div>

          {/* UV Slider */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
                <Sun className="h-3.5 w-3.5" />
                Índice UV (base)
              </label>
              <span className="rounded-full bg-[#EFE9D5] px-3 py-0.5 text-xs font-extrabold text-[#3D2218]">
                UV {state.uvIndex.toFixed(1)} · {getUvRiskLevel(state.uvIndex)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={13}
              step={0.5}
              value={state.uvIndex}
              onChange={(e) => onChange({ uvIndex: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to right, #3D2218 ${(state.uvIndex / 13) * 100}%, #E3DAC0 ${(state.uvIndex / 13) * 100}%)`,
              }}
              className="sole-slider"
            />
            <div className="mt-1 flex justify-between text-[10px] font-semibold text-[#967D70]">
              <span>0 (Nulo)</span>
              <span className="text-[#457352]">3–5 Ideal</span>
              <span className="text-[#C24E32]">8+ Extremo</span>
              <span>13</span>
            </div>
          </div>

          {/* Temperature Slider */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
                <Thermometer className="h-3.5 w-3.5" />
                Temperatura
              </label>
              <span className="rounded-full bg-[#EFE9D5] px-3 py-0.5 text-xs font-extrabold text-[#3D2218]">
                {state.temperatureC}°C · {result.heatStressLevel}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={44}
              step={1}
              value={state.temperatureC}
              onChange={(e) => onChange({ temperatureC: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to right, #3D2218 ${((state.temperatureC - 10) / 34) * 100}%, #E3DAC0 ${((state.temperatureC - 10) / 34) * 100}%)`,
              }}
              className="sole-slider"
            />
            <p className="mt-1.5 text-[11px] text-[#6B5044]">
              El calor define hidratación y sudor (cuándo reaplicar SPF), pero no multiplica el UV.
            </p>
          </div>
        </div>

        {/* Card 2: Piel, SPF, Entorno & Nubosidad */}
        <div className="space-y-4 rounded-[28px] border border-[#E3DAC0] bg-[#FFFDF6] p-4 shadow-sm">
          {/* Skin Type */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
                Tipo de piel
              </label>
              <button
                type="button"
                onClick={onOpenQuiz}
                className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-2.5 py-1 text-[11px] font-bold text-[#3D2218] hover:bg-[#E3DAC0] cursor-pointer"
              >
                <HelpCircle className="h-3 w-3" />
                No sé mi tipo
              </button>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {SKIN_TYPES.map((st) => {
                const selected = st.id === state.skinType;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChange({ skinType: st.id })}
                    className={`flex flex-col items-center rounded-2xl border-2 py-2 transition-all cursor-pointer ${
                      selected
                        ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                        : 'border-[#E3DAC0] bg-[#FAF7EC] text-[#3D2218] hover:border-[#3D2218]/40'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full border-2"
                      style={{
                        backgroundColor: st.swatch,
                        borderColor: selected ? '#FAF7EC' : st.swatchBorder,
                      }}
                    />
                    <span className="mt-1 text-[11px] font-extrabold">{st.roman}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-[#6B5044]">
              <strong>Tipo {activeSkin.roman} ({activeSkin.name}):</strong> {activeSkin.shortDesc}.
            </p>
          </div>

          {/* SPF */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
              <Shield className="h-3.5 w-3.5" />
              Protector solar (SPF)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SPF_OPTIONS.map((opt) => {
                const active = opt.value === state.spf;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ spf: opt.value })}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#3D2218] text-[#FAF7EC]'
                        : 'border border-[#E3DAC0] bg-[#EFE9D5]/80 text-[#3D2218] hover:bg-[#E3DAC0]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Environment / Surface */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
              <MapPin className="h-3.5 w-3.5" />
              Entorno y reflejo
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SURFACES.map((s) => {
                const active = s.id === state.surface;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChange({ surface: s.id })}
                    className={`flex items-center justify-between rounded-2xl border px-3 py-2 text-left text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                        : 'border-[#E3DAC0] bg-[#FAF7EC] text-[#3D2218] hover:bg-[#EFE9D5]'
                    }`}
                  >
                    <span>{s.shortLabel}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active ? 'bg-[#FAF7EC]/18 text-[#FAF7EC]' : 'bg-[#EFE9D5] text-[#6B5044]'
                      }`}
                    >
                      {s.extraPct}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cloudiness */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3D2218]">
              <Cloud className="h-3.5 w-3.5" />
              Cielo / Nubosidad
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {CLOUD_LEVELS.map((c) => {
                const active = c.id === state.cloudLevel;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onChange({ cloudLevel: c.id as CloudLevelId })}
                    className={`flex flex-col items-center rounded-2xl border px-2 py-2 text-center transition-all cursor-pointer ${
                      active
                        ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                        : 'border-[#E3DAC0] bg-[#FAF7EC] text-[#3D2218] hover:bg-[#EFE9D5]'
                    }`}
                  >
                    <span className="text-[11px] font-bold leading-tight">{c.label}</span>
                    <span
                      className={`mt-0.5 text-[10px] ${
                        active ? 'text-[#FAF7EC]/75' : 'text-[#967D70]'
                      }`}
                    >
                      {c.uvPassesPct}% UV
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Full Calculation Breakdown */}
      <CalculationBreakdown
        result={result}
        spf={state.spf}
        temperatureC={state.temperatureC}
        accumulatedTodayPct={accumulatedTodayPct}
      />
    </div>
  );
};
