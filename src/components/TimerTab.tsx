import React, { useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Check,
  CheckCircle2,
  Droplets,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Sun,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getSpfLabel, getSurfaceInfo } from '../lib/tanningEngine';
import { DiarySession, TimerLaunchConfig } from '../types';
import { SolcitoMini, SolcitoRelax } from './MascotIllustrations';

export type TimerPhaseId = 'prep' | 'front' | 'flip' | 'back' | 'done';

export interface ActiveTimerState {
  config: TimerLaunchConfig;
  phase: TimerPhaseId;
  remainingSec: number;
  phaseTotalSec: number;
  running: boolean;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  elapsedSessionSec: number;
  savedToDiary: boolean;
}

interface TimerTabProps {
  timer: ActiveTimerState | null;
  onStartQuickSession: (perSideMin: number) => void;
  onToggleRun: () => void;
  onAdvancePhase: () => void;
  onResetTimer: () => void;
  onClearTimer: () => void;
  onToggleSound: () => void;
  onToggleVibrate: () => void;
  onSaveSessionToDiary: (feeling: DiarySession['feeling'], note: string) => void;
  onGoToLive: () => void;
}

const STEP_NODES: { id: TimerPhaseId; label: string; short: string }[] = [
  { id: 'prep', label: 'Aplicar SPF', short: 'SPF' },
  { id: 'front', label: 'Frente', short: 'Frente' },
  { id: 'flip', label: 'Girar lado', short: 'Girar' },
  { id: 'back', label: 'Espalda', short: 'Espalda' },
  { id: 'done', label: 'Reaplicar / Fin', short: 'Fin' },
];

const FEELING_OPTIONS: { id: DiarySession['feeling']; label: string }[] = [
  { id: 'genial', label: 'Genial' },
  { id: 'suave', label: 'Suave' },
  { id: 'caluroso', label: 'Caluroso' },
  { id: 'rojizo', label: 'Algo rojizo' },
];

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export const TimerTab: React.FC<TimerTabProps> = ({
  timer,
  onStartQuickSession,
  onToggleRun,
  onAdvancePhase,
  onResetTimer,
  onClearTimer,
  onToggleSound,
  onToggleVibrate,
  onSaveSessionToDiary,
  onGoToLive,
}) => {
  const [quickPerSide, setQuickPerSide] = useState(15);
  const [feeling, setFeeling] = useState<DiarySession['feeling']>('genial');
  const [note, setNote] = useState('');

  // EMPTY STATE — directly mirrors the "No Coffee Yet / Time to Add Coffee" reference screen!
  if (!timer) {
    return (
      <div className="space-y-5 pb-4">
        <header>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-3 py-1 text-[11px] font-bold text-[#3D2218]">
            Tracker guiado
          </span>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[#3D2218]">
            Sesión al sol
          </h1>
          <p className="text-xs text-[#6B5044]">
            Seguí tus etapas con avisos de giro, agua y reaplicación de SPF.
          </p>
        </header>

        <div className="flex flex-col items-center rounded-[32px] border border-[#E3DAC0] bg-[#FFFDF6] px-6 py-8 text-center shadow-sm">
          <SolcitoRelax className="h-36 w-44" />

          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#3D2218]">
            Sin sesión activa
          </h2>
          <p className="mt-1.5 max-w-[300px] text-xs leading-relaxed text-[#6B5044]">
            Elegí los minutos por lado acá mismo o iniciá directo desde tu cálculo de Clima Live o
            Manual.
          </p>

          {/* Quick per-side picker */}
          <div className="mt-6 w-full max-w-[320px]">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#967D70]">
              Minutos por lado (frente y espalda)
            </p>
            <div className="flex justify-center gap-2">
              {[10, 15, 20, 25, 30].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setQuickPerSide(m)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                    quickPerSide === m
                      ? 'bg-[#3D2218] text-[#FAF7EC] shadow-md'
                      : 'border border-[#E3DAC0] bg-[#EFE9D5] text-[#3D2218] hover:bg-[#E3DAC0]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartQuickSession(quickPerSide)}
            className="mt-6 flex w-full max-w-[270px] items-center justify-between rounded-full bg-[#3D2218] py-3 pl-6 pr-2.5 text-sm font-extrabold text-[#FAF7EC] shadow-[0_10px_24px_rgba(61,34,24,0.24)] transition-transform active:scale-95 cursor-pointer"
          >
            <span>Empezar ({quickPerSide * 2} min total)</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF7EC] text-[#3D2218]">
              <ArrowRight className="h-4 w-4 stroke-[2.6]" />
            </span>
          </button>

          <button
            type="button"
            onClick={onGoToLive}
            className="mt-3 text-xs font-bold text-[#6B5044] underline decoration-[#3D2218]/25 underline-offset-4 hover:text-[#3D2218] cursor-pointer"
          >
            Calcular primero con el clima en vivo
          </button>
        </div>
      </div>
    );
  }

  const phaseIndex = STEP_NODES.findIndex((s) => s.id === timer.phase);
  const overallProgressPct = (() => {
    if (timer.phase === 'prep') return 8;
    if (timer.phase === 'front') {
      const done = 1 - timer.remainingSec / Math.max(1, timer.phaseTotalSec);
      return 12 + done * 36;
    }
    if (timer.phase === 'flip') return 50;
    if (timer.phase === 'back') {
      const done = 1 - timer.remainingSec / Math.max(1, timer.phaseTotalSec);
      return 54 + done * 42;
    }
    return 100;
  })();

  const phaseHeadline: Record<TimerPhaseId, { badge: string; title: string; subtitle: string }> = {
    prep: {
      badge: 'Etapa 1 · Preparación',
      title: 'Aplicá protector parejo',
      subtitle: `Usá ${getSpfLabel(timer.config.spf)} en cara, cuello, hombros y empeines antes de arrancar.`,
    },
    front: {
      badge: 'Etapa 2 · Boca arriba',
      title: 'Tomando sol · Frente',
      subtitle: 'Relajate, usá lentes UV y tené agua fresca a mano.',
    },
    flip: {
      badge: 'Etapa 3 · Cambio de lado',
      title: '¡Hora de darte vuelta!',
      subtitle: 'Pasá boca abajo para un bronceado parejo. Tomá un buen sorbo de agua.',
    },
    back: {
      badge: 'Etapa 4 · Boca abajo',
      title: 'Tomando sol · Espalda',
      subtitle: 'Último tramo de la sesión. Avisaremos apenas termines.',
    },
    done: {
      badge: 'Sesión completada',
      title: '¡Listo por hoy!',
      subtitle: `Si seguís afuera, reaplicá ${getSpfLabel(timer.config.spf)} o pasá a la sombra.`,
    },
  };

  const info = phaseHeadline[timer.phase];
  const surfaceInfo = getSurfaceInfo(timer.config.surface);

  // Position sun along SVG arc (x: 34..286)
  const arcT = overallProgressPct / 100;
  const sunX = 34 + arcT * 252;
  const sunY = 82 - Math.sin(arcT * Math.PI) * 58;

  return (
    <div className="space-y-4 pb-4">
      {/* TOP SUN-ARC TRACKER VISUAL (inspired by top map visual of the delivery screen!) */}
      <div className="relative overflow-hidden rounded-[32px] border border-[#E3DAC0] bg-[#EFE9D5] p-4 shadow-sm">
        {/* Top bar pills */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3D2218] px-3 py-1 text-[11px] font-bold text-[#FAF7EC]">
            <Sun className="h-3.5 w-3.5 text-[#E8A54B]" />
            {timer.config.locationLabel} · UV {timer.config.effectiveUv}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Alternar sonido"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                timer.soundEnabled
                  ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                  : 'border-[#E3DAC0] bg-[#FFFDF6] text-[#6B5044]'
              }`}
            >
              {timer.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onToggleVibrate}
              aria-label="Alternar vibración"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                timer.vibrateEnabled
                  ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                  : 'border-[#E3DAC0] bg-[#FFFDF6] text-[#6B5044]'
              }`}
            >
              <Vibrate className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Retro Sun Arc SVG */}
        <div className="mt-2">
          <svg viewBox="0 0 320 124" className="w-full" aria-hidden="true">
            {/* Soft horizon hill */}
            <path d="M0 98 Q160 84 320 98 L320 124 L0 124 Z" fill="#FAF7EC" />
            {/* Dashed flight arc */}
            <path
              d="M 34 82 Q 160 -34 286 82"
              fill="none"
              stroke="#C9BEA0"
              strokeWidth="3"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            {/* Milestone dots on arc */}
            <circle cx="34" cy="82" r="4.5" fill="#3D2218" />
            <circle cx="160" cy="24" r="4.5" fill={arcT >= 0.5 ? '#3D2218' : '#C9BEA0'} />
            <circle cx="286" cy="82" r="4.5" fill={arcT >= 0.99 ? '#3D2218' : '#C9BEA0'} />

            {/* Moving Sun Badge */}
            <g transform={`translate(${sunX - 18}, ${sunY - 18})`}>
              <circle cx="18" cy="18" r="18" fill="#3D2218" opacity="0.12" />
              <circle cx="18" cy="18" r="13" fill="#FFFDF6" stroke="#3D2218" strokeWidth="2.8" />
              <rect x="11.5" y="14.5" width="5.5" height="4" rx="1.6" fill="#3D2218" />
              <rect x="19" y="14.5" width="5.5" height="4" rx="1.6" fill="#3D2218" />
              <path d="M14.5 22C16.5 24 19.5 24 21.5 22" stroke="#3D2218" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* Labels comfortably clear of the arc & sun badge */}
            <text x="34" y="116" textAnchor="middle" fill="#6B5044" fontSize="9.5" fontWeight="700">
              Inicio
            </text>
            <text x="160" y="116" textAnchor="middle" fill="#6B5044" fontSize="9.5" fontWeight="700">
              Girar ({timer.config.perSideMin}m)
            </text>
            <text x="286" y="116" textAnchor="middle" fill="#6B5044" fontSize="9.5" fontWeight="700">
              Fin ({timer.config.totalMin}m)
            </text>
          </svg>
        </div>
      </div>

      {/* MAIN STEPPER CARD (EXACT VISUAL HOMAGE TO BOTTOM-LEFT DELIVERY TRACKER!) */}
      <section className="rounded-[32px] border border-[#E3DAC0] bg-[#FFFDF6] p-5 shadow-[0_10px_28px_rgba(61,34,24,0.08)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#6B5044]">{info.badge}</p>
            <p className="mt-0.5 font-display text-[44px] font-extrabold leading-none tracking-tight text-[#3D2218]">
              {timer.phase === 'prep'
                ? `${timer.config.perSideMin}:00`
                : timer.phase === 'flip'
                  ? '¡GIRÁ!'
                  : timer.phase === 'done'
                    ? '00:00'
                    : formatClock(timer.remainingSec)}
            </p>
          </div>
          <span className="rounded-full bg-[#EFE9D5] px-3 py-1 text-[11px] font-extrabold text-[#3D2218]">
            {Math.round(overallProgressPct)}%
          </span>
        </div>

        {/* Horizontal Espresso Node Stepper (exact coffee-delivery line + dark pill nodes!) */}
        <div className="relative my-5 flex items-center justify-between px-1">
          {/* Background line */}
          <div className="absolute inset-x-5 top-4 h-1 rounded-full bg-[#E3DAC0]" />
          {/* Filled espresso progress line */}
          <div
            className="absolute left-5 top-4 h-1 rounded-full bg-[#3D2218] transition-all duration-300"
            style={{ width: `calc(${(phaseIndex / (STEP_NODES.length - 1)) * 100}% - 24px)` }}
          />

          {STEP_NODES.map((node, i) => {
            const completed = i < phaseIndex || timer.phase === 'done';
            const active = i === phaseIndex && timer.phase !== 'done';
            return (
              <div key={node.id} className="relative z-10 flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border-2 transition-all ${
                    active
                      ? 'animate-pulse-espresso border-[#3D2218] bg-[#3D2218] text-[#FAF7EC] scale-110'
                      : completed
                        ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                        : 'border-[#D8CEB2] bg-[#FAF7EC] text-[#967D70]'
                  }`}
                >
                  {completed ? (
                    <Check className="h-4 w-4 stroke-[2.6]" />
                  ) : node.id === 'prep' ? (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  ) : node.id === 'flip' ? (
                    <RefreshCw className="h-3.5 w-3.5" />
                  ) : node.id === 'done' ? (
                    <Sparkles className="h-3.5 w-3.5" />
                  ) : (
                    <Sun className="h-3.5 w-3.5" />
                  )}
                </div>
                <span
                  className={`mt-1.5 text-[10px] font-bold ${
                    active || completed ? 'text-[#3D2218]' : 'text-[#967D70]'
                  }`}
                >
                  {node.short}
                </span>
              </div>
            );
          })}
        </div>

        {/* Status Copy */}
        <div className="rounded-2xl bg-[#FAF7EC] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#3D2218]">{info.title}</h2>
            <SolcitoMini className="h-7 w-7 shrink-0" />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#6B5044]">{info.subtitle}</p>
        </div>

        {/* Action Controls */}
        {timer.phase === 'done' ? (
          <div className="mt-4 space-y-3">
            {timer.savedToDiary ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#E6EFE5] p-3.5 text-sm font-bold text-[#2F5B3C]">
                <CheckCircle2 className="h-5 w-5" />
                ¡Sesión guardada en tu Diario!
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-[#E3DAC0] bg-[#EFE9D5]/60 p-3.5">
                <p className="text-xs font-extrabold text-[#3D2218]">
                  ¿Cómo sentiste la piel hoy? Guardalo en tu Diario:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {FEELING_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFeeling(f.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        feeling === f.id
                          ? 'bg-[#3D2218] text-[#FAF7EC]'
                          : 'bg-[#FFFDF6] text-[#3D2218] border border-[#E3DAC0]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nota opcional (ej. playa con brisa, usé aloe)..."
                  className="w-full rounded-xl border border-[#E3DAC0] bg-[#FFFDF6] px-3 py-2 text-xs text-[#3D2218] outline-none focus:border-[#3D2218]"
                />
                <button
                  type="button"
                  onClick={() => onSaveSessionToDiary(feeling, note)}
                  className="flex w-full items-center justify-between rounded-full bg-[#3D2218] py-3 pl-5 pr-2.5 text-sm font-extrabold text-[#FAF7EC] shadow-md cursor-pointer"
                >
                  <span>Guardar sesión en mi Diario</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF7EC] text-[#3D2218]">
                    <Check className="h-4 w-4 stroke-[2.6]" />
                  </span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClearTimer}
              className="w-full rounded-full border border-[#3D2218]/25 py-3 text-xs font-extrabold text-[#3D2218] hover:bg-[#EFE9D5] cursor-pointer"
            >
              Finalizar y volver a nueva sesión
            </button>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2">
            {timer.phase === 'prep' || timer.phase === 'flip' ? (
              <button
                type="button"
                onClick={onAdvancePhase}
                className="flex flex-1 items-center justify-between rounded-full bg-[#3D2218] py-3 pl-6 pr-2.5 text-sm font-extrabold text-[#FAF7EC] shadow-lg active:scale-[0.98] cursor-pointer"
              >
                <span>
                  {timer.phase === 'prep'
                    ? 'Ya me puse SPF · Iniciar Frente'
                    : 'Ya me di vuelta · Iniciar Espalda'}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF7EC] text-[#3D2218]">
                  <Play className="h-4 w-4 fill-current" />
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onToggleRun}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3D2218] py-3.5 text-sm font-extrabold text-[#FAF7EC] shadow-lg active:scale-[0.98] cursor-pointer"
                >
                  {timer.running ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" /> Pausar
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" /> Reanudar
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onAdvancePhase}
                  title="Pasar a la siguiente etapa"
                  className="flex h-12 items-center gap-1 rounded-full border border-[#E3DAC0] bg-[#EFE9D5] px-4 text-xs font-extrabold text-[#3D2218] hover:bg-[#E3DAC0] cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                  <span>Siguiente</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onResetTimer}
              title="Reiniciar"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E3DAC0] bg-[#FFFDF6] text-[#3D2218] hover:bg-[#EFE9D5] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {/* Bottom Care Promise Card (echoing "On-time Coffee Promise / Remind Me" card!) */}
      <div className="rounded-[26px] border border-[#E3DAC0] bg-[#EFE9D5]/80 p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3D2218] text-[#FAF7EC]">
            <BellRing className="h-4 w-4" />
          </span>
          <div className="flex-1 text-xs">
            <p className="font-extrabold text-[#3D2218]">Recordatorio inteligente de sesión</p>
            <p className="mt-0.5 text-[#6B5044]">
              Entorno: <strong>{surfaceInfo.label}</strong> · Reaplicar{' '}
              <strong>{getSpfLabel(timer.config.spf)}</strong> cada{' '}
              <strong>{timer.config.reapplyEveryMin} min</strong> · Meta de agua:{' '}
              <span className="inline-flex items-center gap-0.5 font-bold text-[#3D2218]">
                <Droplets className="h-3 w-3" /> {timer.config.hydrationMlPerHour} ml/h
              </span>
            </p>
          </div>
        </div>
        {timer.phase !== 'done' && (
          <button
            type="button"
            onClick={onClearTimer}
            className="mt-3 w-full rounded-full border border-[#3D2218]/20 bg-[#FAF7EC] py-2 text-xs font-bold text-[#6B5044] hover:text-[#3D2218] cursor-pointer"
          >
            Cancelar sesión actual
          </button>
        )}
      </div>
    </div>
  );
};
