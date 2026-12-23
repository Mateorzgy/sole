import React from 'react';
import {
  AlertTriangle,
  Droplets,
  Flame,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { CalculationResult, SpfValue, TanningPaceId } from '../types';
import { getSpfLabel } from '../lib/tanningEngine';

interface CalculationBreakdownProps {
  result: CalculationResult;
  spf: SpfValue;
  temperatureC: number;
  accumulatedTodayPct: number;
}

const PACE_STEPS: { id: TanningPaceId; label: string; color: string }[] = [
  { id: 'none', label: 'Nulo', color: '#C6B99E' },
  { id: 'slow', label: 'Suave', color: '#789A7C' },
  { id: 'ideal', label: 'Ideal', color: '#457352' },
  { id: 'fast', label: 'Alto', color: '#C67B24' },
  { id: 'danger', label: 'Peligro', color: '#B53B2A' },
];

export const CalculationBreakdown: React.FC<CalculationBreakdownProps> = ({
  result,
  spf,
  temperatureC,
  accumulatedTodayPct,
}) => {
  const paceIdx = PACE_STEPS.findIndex((p) => p.id === result.tanningPace);
  const dailyBarPct = Math.min(100, result.projectedDailyDosePct);
  const alreadyBarPct = Math.min(100, accumulatedTodayPct);

  return (
    <div className="space-y-3.5">
      {/* Tanning Pace Gauge + Accumulated UV Dose */}
      <div className="rounded-[26px] border border-[#E3DAC0] bg-[#FFFDF6] p-4 shadow-[0_4px_18px_rgba(61,34,24,0.04)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE9D5] text-[#3D2218]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#967D70]">
                Ritmo de bronceado
              </p>
              <p className="font-display text-base font-extrabold text-[#3D2218]">
                {result.tanningPaceLabel} · UV efectivo {result.effectiveUv}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              result.tanningPace === 'ideal'
                ? 'bg-[#E6EFE5] text-[#2F5B3C]'
                : result.tanningPace === 'danger'
                  ? 'bg-[#F6DADA] text-[#9A2E22]'
                  : result.tanningPace === 'fast'
                    ? 'bg-[#F8E3D9] text-[#A24220]'
                    : 'bg-[#EFE9D5] text-[#3D2218]'
            }`}
          >
            Riesgo {result.uvRiskLevel}
          </span>
        </div>

        {/* 5-segment gauge */}
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {PACE_STEPS.map((step, i) => {
            const filled = i <= paceIdx;
            const isCurrent = i === paceIdx;
            return (
              <div key={step.id} className="flex flex-col items-center gap-1">
                <div
                  className={`h-2.5 w-full rounded-full transition-all ${
                    isCurrent ? 'ring-2 ring-[#3D2218]/25 ring-offset-1 ring-offset-[#FFFDF6]' : ''
                  }`}
                  style={{
                    backgroundColor: filled ? step.color : '#EFE9D5',
                  }}
                />
                <span
                  className={`text-[10px] font-bold ${
                    isCurrent ? 'text-[#3D2218]' : 'text-[#967D70]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-[#6B5044]">{result.tanningPaceDesc}</p>

        {/* Daily UV Dose Progress */}
        <div className="mt-3.5 rounded-2xl bg-[#FAF7EC] p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#3D2218]">Dosis UV acumulada hoy (% límite diario)</span>
            <span className="font-extrabold text-[#3D2218]">
              {accumulatedTodayPct}%{' '}
              {result.canTanNow && (
                <span className="font-semibold text-[#6B5044]">
                  → {result.projectedDailyDosePct}% tras sesión
                </span>
              )}
            </span>
          </div>
          <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E3DAC0]">
            {/* Projected total */}
            <div
              className={`absolute inset-y-0 left-0 rounded-full transition-all duration-300 ${
                result.projectedDailyDosePct >= 90 ? 'bg-[#C24E32]/65' : 'bg-[#D98A2B]/65'
              }`}
              style={{ width: `${dailyBarPct}%` }}
            />
            {/* Already logged today */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#3D2218] transition-all duration-300"
              style={{ width: `${alreadyBarPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-[#6B5044]">
            Esta sesión aportaría aprox. <strong>+{result.sessionDosePctMed}%</strong> de tu dosis
            máxima diaria segura (MED).
          </p>
        </div>
      </div>

      {/* 4 Core Metric Tiles (echoing "Your Cravings" tactile cards) */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Recommended Time per Side */}
        <div className="rounded-[24px] border border-[#E3DAC0] bg-[#EFE9D5]/75 p-3.5">
          <div className="flex items-center gap-1.5 text-[#6B5044]">
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="text-[11px] font-bold uppercase tracking-wide">Por lado</span>
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-[#3D2218]">
            {result.canTanNow ? `${result.recommendedPerSideMin} min` : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B5044]">
            {result.canTanNow
              ? `${result.recommendedPerSideMin} frente + ${result.recommendedPerSideMin} espalda (${result.recommendedTotalMin} total)`
              : 'UV muy bajo ahora'}
          </p>
        </div>

        {/* Burn Threshold */}
        <div className="rounded-[24px] border border-[#E3DAC0] bg-[#EFE9D5]/75 p-3.5">
          <div className="flex items-center gap-1.5 text-[#6B5044]">
            <Flame className="h-3.5 w-3.5" />
            <span className="text-[11px] font-bold uppercase tracking-wide">Límite quemadura</span>
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-[#3D2218]">
            {result.effectiveUv < 0.3
              ? 'Sin riesgo'
              : `~${spf === 0 ? result.unprotectedBurnMin : result.protectedBurnMin} min`}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B5044]">
            {result.effectiveUv < 0.3
              ? 'Radiación mínima'
              : spf === 0
                ? 'Sin protector aplicado'
                : `Con ${getSpfLabel(spf)} (${result.unprotectedBurnMin}m sin SPF)`}
          </p>
        </div>

        {/* Suggested SPF & Reapply */}
        <div className="rounded-[24px] border border-[#E3DAC0] bg-[#FFFDF6] p-3.5">
          <div className="flex items-center gap-1.5 text-[#6B5044]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="text-[11px] font-bold uppercase tracking-wide">SPF y reaplicar</span>
          </div>
          <p className="mt-1.5 font-display text-xl font-extrabold text-[#3D2218]">
            {result.suggestedSpf}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B5044]">
            Reaplicá cada <strong>{result.reapplyEveryMin} min</strong> (o tras agua/toalla)
          </p>
        </div>

        {/* Hydration & Heat */}
        <div className="rounded-[24px] border border-[#E3DAC0] bg-[#FFFDF6] p-3.5">
          <div className="flex items-center gap-1.5 text-[#6B5044]">
            <Droplets className="h-3.5 w-3.5" />
            <span className="text-[11px] font-bold uppercase tracking-wide">
              Agua · {Math.round(temperatureC)}°C
            </span>
          </div>
          <p className="mt-1.5 font-display text-xl font-extrabold text-[#3D2218]">
            {result.hydrationMlPerHour} ml/h
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B5044]">
            {result.heatStressLevel} · {result.hydrationNote.split(':')[0]}
          </p>
        </div>
      </div>

      {/* Time of Day Note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#E3DAC0] bg-[#FFFDF6] px-3.5 py-2.5 text-xs text-[#6B5044]">
        <Sun className="mt-0.5 h-4 w-4 shrink-0 text-[#3D2218]" />
        <span>{result.timeOfDayNote}</span>
      </div>

      {/* Contextual Health Alerts */}
      {result.warnings.length > 0 && (
        <div className="space-y-2">
          {result.warnings.map((w, idx) => {
            const isDanger = w.severity === 'danger';
            const isWarn = w.severity === 'warn';
            return (
              <div
                key={idx}
                className={`flex items-start gap-2.5 rounded-2xl border p-3 text-xs ${
                  isDanger
                    ? 'border-[#C24E32]/30 bg-[#F6DADA]/75 text-[#782318]'
                    : isWarn
                      ? 'border-[#D98A2B]/35 bg-[#F7EBCE]/80 text-[#6F430C]'
                      : 'border-[#E3DAC0] bg-[#EFE9D5]/70 text-[#3D2218]'
                }`}
              >
                {isDanger || isWarn ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>
                  <p className="font-bold">{w.title}</p>
                  <p className="mt-0.5 leading-snug opacity-90">{w.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
