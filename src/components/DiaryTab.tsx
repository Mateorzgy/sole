import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  Clock,
  Flame,
  Plus,
  Shield,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  calculateTanning,
  getSpfLabel,
  getSurfaceInfo,
  SPF_OPTIONS,
  SURFACES,
} from '../lib/tanningEngine';
import { getAccumulatedDoseForDate, getTodayDateString } from '../lib/storage';
import { DiarySession, SkinTypeId, SpfValue, SurfaceId } from '../types';
import { SolcitoRelax } from './MascotIllustrations';

interface DiaryTabProps {
  sessions: DiarySession[];
  skinType: SkinTypeId;
  defaultSpf: SpfValue;
  defaultLocationName: string;
  onAddSession: (session: DiarySession) => void;
  onDeleteSession: (id: string) => void;
  onGoToTimer: () => void;
}

const WEEKDAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const FEELING_BADGE: Record<DiarySession['feeling'], { label: string; style: string }> = {
  genial: { label: 'Genial', style: 'bg-[#E6EFE5] text-[#2F5B3C]' },
  suave: { label: 'Suave', style: 'bg-[#EFE9D5] text-[#3D2218]' },
  caluroso: { label: 'Caluroso', style: 'bg-[#F7EBCE] text-[#7A4B0C]' },
  rojizo: { label: 'Algo rojizo', style: 'bg-[#F6DADA] text-[#9A2E22]' },
};

function buildLast7Days(): { date: string; weekday: string; dayNum: string; isToday: boolean }[] {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    days.push({
      date: `${y}-${m}-${d}`,
      weekday: WEEKDAYS_ES[dt.getDay()],
      dayNum: d,
      isToday: i === 0,
    });
  }
  return days;
}

export const DiaryTab: React.FC<DiaryTabProps> = ({
  sessions,
  skinType,
  defaultSpf,
  defaultLocationName,
  onAddSession,
  onDeleteSession,
  onGoToTimer,
}) => {
  const todayStr = getTodayDateString();
  const weekDays = useMemo(() => buildLast7Days(), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [showAll, setShowAll] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Manual log form state
  const [durationMin, setDurationMin] = useState(30);
  const [uvIndex, setUvIndex] = useState(5.5);
  const [tempC, setTempC] = useState(27);
  const [spf, setSpf] = useState<SpfValue>(defaultSpf);
  const [surface, setSurface] = useState<SurfaceId>('city');
  const [feeling, setFeeling] = useState<DiarySession['feeling']>('genial');
  const [note, setNote] = useState('');

  const selectedDayDosePct = useMemo(
    () => getAccumulatedDoseForDate(sessions, selectedDate),
    [sessions, selectedDate]
  );

  const visibleSessions = useMemo(() => {
    const list = showAll ? sessions : sessions.filter((s) => s.date === selectedDate);
    return [...list].sort((a, b) => `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`));
  }, [sessions, selectedDate, showAll]);

  const weeklyStats = useMemo(() => {
    const validDates = new Set(weekDays.map((d) => d.date));
    const weekList = sessions.filter((s) => validDates.has(s.date));
    const totalMin = weekList.reduce((a, s) => a + s.durationMin, 0);
    const avgUv =
      weekList.length > 0
        ? Math.round((weekList.reduce((a, s) => a + s.effectiveUv, 0) / weekList.length) * 10) / 10
        : 0;
    return {
      count: weekList.length,
      totalMin,
      avgUv,
    };
  }, [sessions, weekDays]);

  const handleCreateManualLog = (e: React.FormEvent) => {
    e.preventDefault();
    const calc = calculateTanning({
      uvIndex,
      temperatureC: tempC,
      hour: 14,
      skinType,
      spf,
      surface,
      cloudLevel: 'clear',
      uvAlreadyIncludesClouds: true,
    });

    // Scale session dose proportionally to user's actual duration
    const baseMin = Math.max(1, calc.recommendedTotalMin || 30);
    const actualDose = Math.min(
      140,
      Math.round((calc.sessionDosePctMed / baseMin) * durationMin)
    );

    const now = new Date();
    const startTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const entry: DiarySession = {
      id: `sess_${Date.now()}`,
      date: selectedDate,
      startTime,
      durationMin,
      uvIndex,
      effectiveUv: calc.effectiveUv,
      temperatureC: tempC,
      spf,
      surface,
      dosePctMed: Math.max(1, actualDose),
      source: 'manual',
      locationLabel: defaultLocationName,
      feeling,
      note: note.trim() || undefined,
    };

    onAddSession(entry);
    setNote('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5 pb-4">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-3 py-1 text-[11px] font-bold text-[#3D2218]">
            Historial solar
          </span>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[#3D2218]">
            Tu diario al sol
          </h1>
          <p className="text-xs text-[#6B5044]">
            Llevá el registro de tus sesiones y controlá tu dosis UV acumulada.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3D2218] px-3.5 py-2.5 text-xs font-extrabold text-[#FAF7EC] shadow-md transition-transform active:scale-95 cursor-pointer"
        >
          {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>{showAddForm ? 'Cerrar' : 'Registrar'}</span>
        </button>
      </header>

      {/* Weekly Calendar Strip (mirrors "Schedule Your Coffee" pill calendar!) */}
      <section className="rounded-[28px] border border-[#E3DAC0] bg-[#FFFDF6] p-3.5 shadow-sm">
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-xs font-extrabold text-[#3D2218]">Últimos 7 días</span>
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-[11px] font-bold text-[#6B5044] underline decoration-[#3D2218]/25 underline-offset-4 hover:text-[#3D2218] cursor-pointer"
          >
            {showAll ? 'Filtrar por día' : `Ver todo (${sessions.length})`}
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {weekDays.map((d) => {
            const active = !showAll && selectedDate === d.date;
            const daySessions = sessions.filter((s) => s.date === d.date);
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => {
                  setSelectedDate(d.date);
                  setShowAll(false);
                }}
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
                  {d.isToday ? 'Hoy' : d.weekday}
                </span>
                <span className="mt-1 font-display text-sm font-extrabold">{d.dayNum}</span>
                <span
                  className={`mt-1.5 h-1.5 w-1.5 rounded-full ${
                    daySessions.length > 0
                      ? active
                        ? 'bg-[#E8A54B]'
                        : 'bg-[#457352]'
                      : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Daily UV Dose Progress */}
        <div className="mt-3.5 rounded-2xl bg-[#FAF7EC] p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#3D2218]">
              Dosis UV acumulada ({selectedDate === todayStr ? 'hoy' : selectedDate})
            </span>
            <span
              className={`font-extrabold ${
                selectedDayDosePct >= 90
                  ? 'text-[#A53528]'
                  : selectedDayDosePct >= 60
                    ? 'text-[#B8731E]'
                    : 'text-[#3D2218]'
              }`}
            >
              {selectedDayDosePct}% MED
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E3DAC0]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                selectedDayDosePct >= 90
                  ? 'bg-[#C24E32]'
                  : selectedDayDosePct >= 60
                    ? 'bg-[#D98A2B]'
                    : 'bg-[#3D2218]'
              }`}
              style={{ width: `${Math.min(100, selectedDayDosePct)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Weekly KPI Row */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-[22px] border border-[#E3DAC0] bg-[#EFE9D5]/75 p-3 text-center">
          <p className="text-[10px] font-bold uppercase text-[#6B5044]">Sesiones</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#3D2218]">
            {weeklyStats.count}
          </p>
        </div>
        <div className="rounded-[22px] border border-[#E3DAC0] bg-[#EFE9D5]/75 p-3 text-center">
          <p className="text-[10px] font-bold uppercase text-[#6B5044]">Min. semana</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#3D2218]">
            {weeklyStats.totalMin}m
          </p>
        </div>
        <div className="rounded-[22px] border border-[#E3DAC0] bg-[#EFE9D5]/75 p-3 text-center">
          <p className="text-[10px] font-bold uppercase text-[#6B5044]">UV prom.</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#3D2218]">
            {weeklyStats.avgUv || '—'}
          </p>
        </div>
      </div>

      {/* Inline Add Manual Session Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateManualLog}
          className="space-y-4 rounded-[28px] border-2 border-[#3D2218] bg-[#FFFDF6] p-4 shadow-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#3D2218]">
              Anotar sesión ({selectedDate === todayStr ? 'Hoy' : selectedDate})
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-[#6B5044]">
                Duración (min)
              </label>
              <input
                type="number"
                min={5}
                max={240}
                value={durationMin}
                onChange={(e) => setDurationMin(Math.max(5, Number(e.target.value)))}
                className="w-full rounded-xl border border-[#E3DAC0] bg-[#FAF7EC] px-3 py-2 text-sm font-bold text-[#3D2218] outline-none focus:border-[#3D2218]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-[#6B5044]">
                UV aprox.
              </label>
              <input
                type="number"
                min={0.5}
                max={13}
                step={0.5}
                value={uvIndex}
                onChange={(e) => setUvIndex(Math.max(0.5, Number(e.target.value)))}
                className="w-full rounded-xl border border-[#E3DAC0] bg-[#FAF7EC] px-3 py-2 text-sm font-bold text-[#3D2218] outline-none focus:border-[#3D2218]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-[#6B5044]">
                Temp (°C)
              </label>
              <input
                type="number"
                min={5}
                max={48}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E3DAC0] bg-[#FAF7EC] px-3 py-2 text-sm font-bold text-[#3D2218] outline-none focus:border-[#3D2218]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-bold uppercase text-[#6B5044]">
              Protector usado
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SPF_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setSpf(o.value)}
                  className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                    spf === o.value
                      ? 'bg-[#3D2218] text-[#FAF7EC]'
                      : 'bg-[#EFE9D5] text-[#3D2218]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase text-[#6B5044]">
                Entorno
              </label>
              <select
                value={surface}
                onChange={(e) => setSurface(e.target.value as SurfaceId)}
                className="w-full rounded-xl border border-[#E3DAC0] bg-[#FAF7EC] px-3 py-2 text-xs font-bold text-[#3D2218] outline-none"
              >
                {SURFACES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase text-[#6B5044]">
                ¿Cómo quedó tu piel?
              </label>
              <select
                value={feeling}
                onChange={(e) => setFeeling(e.target.value as DiarySession['feeling'])}
                className="w-full rounded-xl border border-[#E3DAC0] bg-[#FAF7EC] px-3 py-2 text-xs font-bold text-[#3D2218] outline-none"
              >
                <option value="genial">Genial</option>
                <option value="suave">Suave</option>
                <option value="caluroso">Caluroso</option>
                <option value="rojizo">Algo rojizo</option>
              </select>
            </div>
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nota opcional (ej. pileta a la tarde, reapliqué a los 45m)..."
            className="w-full rounded-xl border border-[#E3DAC0] bg-[#FAF7EC] px-3 py-2 text-xs text-[#3D2218] outline-none focus:border-[#3D2218]"
          />

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#3D2218] py-3 text-xs font-extrabold text-[#FAF7EC] shadow-md cursor-pointer"
          >
            <Check className="h-4 w-4" />
            Guardar en mi Diario
          </button>
        </form>
      )}

      {/* Sessions List */}
      <section className="space-y-2.5">
        <h3 className="px-1 font-display text-lg font-extrabold text-[#3D2218]">
          {showAll
            ? 'Todas tus sesiones'
            : `Sesiones del ${selectedDate === todayStr ? 'día de hoy' : selectedDate}`}
        </h3>

        {visibleSessions.length === 0 ? (
          <div className="flex flex-col items-center rounded-[28px] border border-[#E3DAC0] bg-[#FFFDF6] px-5 py-7 text-center">
            <SolcitoRelax className="h-28 w-36" />
            <p className="mt-2 font-display text-lg font-extrabold text-[#3D2218]">
              Todavía no hay registros {showAll ? '' : 'en este día'}
            </p>
            <p className="mt-1 max-w-[260px] text-xs text-[#6B5044]">
              Cuando termines una sesión con el temporizador o anotes una manual, va a aparecer acá.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={onGoToTimer}
                className="rounded-full bg-[#3D2218] px-4 py-2 text-xs font-extrabold text-[#FAF7EC] cursor-pointer"
              >
                Abrir Temporizador
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="rounded-full border border-[#E3DAC0] bg-[#EFE9D5] px-4 py-2 text-xs font-extrabold text-[#3D2218] cursor-pointer"
              >
                Anotar manual
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleSessions.map((s) => {
              const fb = FEELING_BADGE[s.feeling];
              return (
                <article
                  key={s.id}
                  className="rounded-[24px] border border-[#E3DAC0] bg-[#FFFDF6] p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3D2218]">
                          <CalendarDays className="h-3.5 w-3.5 text-[#6B5044]" />
                          {s.date === todayStr ? 'Hoy' : s.date} · {s.startTime}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${fb.style}`}>
                          {fb.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#6B5044]">
                        {s.locationLabel} · {getSurfaceInfo(s.surface).shortLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteSession(s.id)}
                      aria-label="Eliminar sesión"
                      className="rounded-full p-1.5 text-[#967D70] hover:bg-[#EFE9D5] hover:text-[#A53528] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold text-[#3D2218]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-2.5 py-1">
                      <Clock className="h-3 w-3" /> {s.durationMin} min
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-2.5 py-1">
                      <Sun className="h-3 w-3" /> UV {s.effectiveUv}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-2.5 py-1">
                      <Shield className="h-3 w-3" /> {getSpfLabel(s.spf)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7EC] px-2.5 py-1 text-[#6B5044]">
                      <Flame className="h-3 w-3" /> +{s.dosePctMed}% dosis diaria
                    </span>
                  </div>

                  {s.note && (
                    <p className="mt-2.5 rounded-xl bg-[#FAF7EC] px-3 py-2 text-xs italic text-[#6B5044]">
                      “{s.note}”
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
