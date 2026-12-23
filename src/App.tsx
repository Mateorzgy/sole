import { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DiaryTab } from './components/DiaryTab';
import { GuideTab } from './components/GuideTab';
import { HomeLiveTab } from './components/HomeLiveTab';
import { ManualCalcTab, ManualState } from './components/ManualCalcTab';
import { SolcitoMini } from './components/MascotIllustrations';
import { Onboarding } from './components/Onboarding';
import { SkinProfileModal } from './components/SkinProfileModal';
import { ActiveTimerState, TimerTab } from './components/TimerTab';
import { playChime, triggerHaptic } from './lib/sound';
import {
  getAccumulatedDoseForDate,
  getTodayDateString,
  loadDiary,
  loadProfile,
  saveDiary,
  saveProfile,
} from './lib/storage';
import { calculateTanning, cloudCoverToLevel } from './lib/tanningEngine';
import { fetchWeatherBundle } from './lib/weatherApi';
import {
  DiarySession,
  GeoLocation,
  SurfaceId,
  TabId,
  TimerLaunchConfig,
  UserProfile,
  WeatherBundle,
} from './types';

export function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [diarySessions, setDiarySessions] = useState<DiarySession[]>(() => loadDiary());
  const [activeTab, setActiveTab] = useState<TabId>('live');

  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [profileModal, setProfileModal] = useState<{ open: boolean; mode: 'select' | 'quiz' }>({
    open: false,
    mode: 'select',
  });

  const [manualState, setManualState] = useState<ManualState>(() => ({
    hour: Math.min(20, Math.max(6, new Date().getHours())),
    uvIndex: 5.0,
    temperatureC: 27,
    skinType: profile.skinType,
    spf: profile.defaultSpf,
    surface: profile.defaultSurface,
    cloudLevel: 'clear',
  }));

  const [activeTimer, setActiveTimer] = useState<ActiveTimerState | null>(null);

  // Persist profile & diary
  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveDiary(diarySessions);
  }, [diarySessions]);

  // Scroll to top when switching tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  // Keep manual skin type synced when user updates their profile skin type
  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.skinType !== undefined) {
        setManualState((m) => ({ ...m, skinType: patch.skinType! }));
      }
      return next;
    });
  }, []);

  // Fetch live weather from Open-Meteo
  const loadWeather = useCallback(async (loc: GeoLocation) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const bundle = await fetchWeatherBundle(loc);
      setWeather(bundle);
    } catch (err) {
      setWeatherError(
        err instanceof Error
          ? err.message
          : 'No pudimos conectar con el clima. Usá la calculadora manual.'
      );
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile.onboardingDone) {
      loadWeather(profile.savedLocation);
    }
  }, [profile.onboardingDone, profile.savedLocation, loadWeather]);

  const handleSelectLocation = useCallback((loc: GeoLocation) => {
    setProfile((prev) => ({ ...prev, savedLocation: loc, locationCustomized: true }));
  }, []);

  const todayStr = getTodayDateString();
  const accumulatedTodayPct = useMemo(
    () => getAccumulatedDoseForDate(diarySessions, todayStr),
    [diarySessions, todayStr]
  );

  // Active Timer Countdown Effect (runs across all tabs!)
  useEffect(() => {
    if (!activeTimer || !activeTimer.running) return;
    if (activeTimer.phase !== 'front' && activeTimer.phase !== 'back') return;

    const interval = window.setInterval(() => {
      setActiveTimer((prev) => {
        if (!prev || !prev.running) return prev;
        if (prev.phase !== 'front' && prev.phase !== 'back') return prev;

        if (prev.remainingSec <= 1) {
          if (prev.phase === 'front') {
            if (prev.soundEnabled) playChime('flip');
            if (prev.vibrateEnabled) triggerHaptic([180, 90, 180]);
            return {
              ...prev,
              phase: 'flip',
              remainingSec: 0,
              running: false,
              elapsedSessionSec: prev.elapsedSessionSec + 1,
            };
          } else {
            if (prev.soundEnabled) playChime('done');
            if (prev.vibrateEnabled) triggerHaptic([200, 100, 200, 100, 250]);
            return {
              ...prev,
              phase: 'done',
              remainingSec: 0,
              running: false,
              elapsedSessionSec: prev.elapsedSessionSec + 1,
            };
          }
        }

        return {
          ...prev,
          remainingSec: prev.remainingSec - 1,
          elapsedSessionSec: prev.elapsedSessionSec + 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeTimer?.running, activeTimer?.phase]);

  const handleStartTimer = useCallback((config: TimerLaunchConfig) => {
    const sideSec = Math.max(60, config.perSideMin * 60);
    setActiveTimer({
      config,
      phase: 'prep',
      remainingSec: sideSec,
      phaseTotalSec: sideSec,
      running: false,
      soundEnabled: true,
      vibrateEnabled: true,
      elapsedSessionSec: 0,
      savedToDiary: false,
    });
    setActiveTab('timer');
  }, []);

  const handleStartQuickSession = useCallback(
    (perSideMin: number) => {
      const uv = weather?.current.uvIndex ?? manualState.uvIndex;
      const temp = weather?.current.temperatureC ?? manualState.temperatureC;
      const calc = calculateTanning({
        uvIndex: uv,
        temperatureC: temp,
        hour: weather?.current.localHour ?? new Date().getHours(),
        skinType: profile.skinType,
        spf: profile.defaultSpf,
        surface: profile.defaultSurface,
        cloudLevel: weather ? cloudCoverToLevel(weather.current.cloudCover) : 'clear',
        uvAlreadyIncludesClouds: true,
      });

      handleStartTimer({
        perSideMin,
        totalMin: perSideMin * 2,
        reapplyEveryMin: calc.reapplyEveryMin,
        uvIndex: uv,
        effectiveUv: calc.effectiveUv,
        temperatureC: temp,
        spf: profile.defaultSpf,
        surface: profile.defaultSurface,
        dosePctMed: Math.max(
          5,
          Math.round(
            (calc.sessionDosePctMed / Math.max(1, calc.recommendedTotalMin || perSideMin * 2)) *
              (perSideMin * 2)
          )
        ),
        hydrationMlPerHour: calc.hydrationMlPerHour,
        source: weather ? 'live' : 'manual',
        locationLabel: weather?.location.name ?? profile.savedLocation.name,
      });
    },
    [weather, manualState.uvIndex, manualState.temperatureC, profile, handleStartTimer]
  );

  const handleAdvanceTimerPhase = useCallback(() => {
    setActiveTimer((prev) => {
      if (!prev) return null;
      const sideSec = Math.max(60, prev.config.perSideMin * 60);
      if (prev.phase === 'prep') {
        if (prev.soundEnabled) playChime('start');
        if (prev.vibrateEnabled) triggerHaptic(80);
        return {
          ...prev,
          phase: 'front',
          remainingSec: sideSec,
          phaseTotalSec: sideSec,
          running: true,
        };
      }
      if (prev.phase === 'front') {
        if (prev.soundEnabled) playChime('flip');
        if (prev.vibrateEnabled) triggerHaptic([160, 80, 160]);
        return { ...prev, phase: 'flip', remainingSec: 0, running: false };
      }
      if (prev.phase === 'flip') {
        if (prev.soundEnabled) playChime('start');
        if (prev.vibrateEnabled) triggerHaptic(80);
        return {
          ...prev,
          phase: 'back',
          remainingSec: sideSec,
          phaseTotalSec: sideSec,
          running: true,
        };
      }
      if (prev.phase === 'back') {
        if (prev.soundEnabled) playChime('done');
        if (prev.vibrateEnabled) triggerHaptic([200, 100, 200]);
        return { ...prev, phase: 'done', remainingSec: 0, running: false };
      }
      return prev;
    });
  }, []);

  const handleSaveTimerToDiary = useCallback(
    (feeling: DiarySession['feeling'], note: string) => {
      if (!activeTimer) return;
      const now = new Date();
      const startTime = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const actualMin = Math.max(
        activeTimer.config.totalMin,
        Math.round(activeTimer.elapsedSessionSec / 60)
      );

      const entry: DiarySession = {
        id: `timer_${Date.now()}`,
        date: getTodayDateString(),
        startTime,
        durationMin: actualMin,
        uvIndex: activeTimer.config.uvIndex,
        effectiveUv: activeTimer.config.effectiveUv,
        temperatureC: activeTimer.config.temperatureC,
        spf: activeTimer.config.spf,
        surface: activeTimer.config.surface,
        dosePctMed: activeTimer.config.dosePctMed,
        source: 'timer',
        locationLabel: activeTimer.config.locationLabel,
        feeling,
        note: note.trim() || undefined,
      };

      setDiarySessions((prev) => [entry, ...prev]);
      setActiveTimer((prev) => (prev ? { ...prev, savedToDiary: true } : null));
    },
    [activeTimer]
  );

  const handleSendToManual = useCallback(
    (hour: number, uv: number, temp: number, surface: SurfaceId) => {
      setManualState((prev) => ({
        ...prev,
        hour: Math.min(20, Math.max(6, hour)),
        uvIndex: Math.min(13, Math.round(uv * 2) / 2),
        temperatureC: Math.min(44, Math.max(10, temp)),
        surface,
        skinType: profile.skinType,
        spf: profile.defaultSpf,
      }));
      setActiveTab('manual');
    },
    [profile.skinType, profile.defaultSpf]
  );

  // Show Welcome Onboarding on first visit
  if (!profile.onboardingDone) {
    return <Onboarding profile={profile} onComplete={updateProfile} />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#FAF7EC] text-[#3D2218]">
      {/* Subtle Desktop Top Brand Bar */}
      <div className="hidden border-b border-[#E3DAC0]/70 bg-[#FAF7EC]/90 backdrop-blur-sm md:block">
        <div className="mx-auto flex max-w-[780px] items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <SolcitoMini className="h-6 w-6" />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#3D2218]">
              SOLÉ
            </span>
            <span className="rounded-full bg-[#EFE9D5] px-2.5 py-0.5 text-[10px] font-bold text-[#6B5044]">
              Calculadora UV & Bronceado
            </span>
          </div>
          <span className="text-xs font-semibold text-[#6B5044]">
            {weather
              ? `${weather.location.name} · ${Math.round(weather.current.temperatureC)}°C · UV ${weather.current.uvIndex}`
              : 'Conectando al clima...'}
          </span>
        </div>
      </div>

      {/* Responsive Mobile-First Main Container */}
      <main className="mx-auto w-full max-w-[500px] px-4 pb-28 pt-5 md:max-w-[780px] md:px-6 md:pt-6">
        {activeTab === 'live' && (
          <HomeLiveTab
            profile={profile}
            weather={weather}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            accumulatedTodayPct={accumulatedTodayPct}
            diarySessions={diarySessions}
            onRefreshWeather={() => loadWeather(profile.savedLocation)}
            onSelectLocation={handleSelectLocation}
            onUpdateProfileQuick={updateProfile}
            onOpenProfileModal={(mode = 'select') => setProfileModal({ open: true, mode })}
            onStartTimer={handleStartTimer}
            onSendToManual={handleSendToManual}
            onOpenDiary={() => setActiveTab('diary')}
          />
        )}

        {activeTab === 'manual' && (
          <ManualCalcTab
            state={manualState}
            weather={weather}
            accumulatedTodayPct={accumulatedTodayPct}
            onChange={(patch) => setManualState((prev) => ({ ...prev, ...patch }))}
            onOpenQuiz={() => setProfileModal({ open: true, mode: 'quiz' })}
            onStartTimer={handleStartTimer}
          />
        )}

        {activeTab === 'timer' && (
          <TimerTab
            timer={activeTimer}
            onStartQuickSession={handleStartQuickSession}
            onToggleRun={() =>
              setActiveTimer((prev) => (prev ? { ...prev, running: !prev.running } : null))
            }
            onAdvancePhase={handleAdvanceTimerPhase}
            onResetTimer={() =>
              setActiveTimer((prev) => {
                if (!prev) return null;
                const sideSec = Math.max(60, prev.config.perSideMin * 60);
                return {
                  ...prev,
                  phase: 'prep',
                  remainingSec: sideSec,
                  phaseTotalSec: sideSec,
                  running: false,
                  elapsedSessionSec: 0,
                  savedToDiary: false,
                };
              })
            }
            onClearTimer={() => setActiveTimer(null)}
            onToggleSound={() =>
              setActiveTimer((prev) => (prev ? { ...prev, soundEnabled: !prev.soundEnabled } : null))
            }
            onToggleVibrate={() =>
              setActiveTimer((prev) =>
                prev ? { ...prev, vibrateEnabled: !prev.vibrateEnabled } : null
              )
            }
            onSaveSessionToDiary={handleSaveTimerToDiary}
            onGoToLive={() => setActiveTab('live')}
          />
        )}

        {activeTab === 'diary' && (
          <DiaryTab
            sessions={diarySessions}
            skinType={profile.skinType}
            defaultSpf={profile.defaultSpf}
            defaultLocationName={weather?.location.name ?? profile.savedLocation.name}
            onAddSession={(sess) => setDiarySessions((prev) => [sess, ...prev])}
            onDeleteSession={(id) =>
              setDiarySessions((prev) => prev.filter((item) => item.id !== id))
            }
            onGoToTimer={() => setActiveTab('timer')}
          />
        )}

        {activeTab === 'guide' && (
          <GuideTab
            profile={profile}
            onOpenProfileModal={(mode = 'select') => setProfileModal({ open: true, mode })}
          />
        )}
      </main>

      {/* Signature Reference Floating Pill Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelect={setActiveTab}
        timerRunning={Boolean(activeTimer?.running)}
      />

      {/* Skin Phototype Selector & 3-Question Quiz Modal */}
      <SkinProfileModal
        isOpen={profileModal.open}
        initialMode={profileModal.mode}
        profile={profile}
        onClose={() => setProfileModal((p) => ({ ...p, open: false }))}
        onSave={updateProfile}
      />
    </div>
  );
}

export default App;
