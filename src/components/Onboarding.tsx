import React, { useState } from 'react';
import { ArrowRight, HelpCircle, Sparkles } from 'lucide-react';
import {
  computeFitzpatrickFromQuiz,
  getSkinTypeInfo,
  SKIN_TYPES,
  SPF_OPTIONS,
} from '../lib/tanningEngine';
import { SkinTypeId, SpfValue, UserProfile } from '../types';
import { HandCircledWord, SolcitoMini, SolcitoWelcome } from './MascotIllustrations';

interface OnboardingProps {
  profile: UserProfile;
  onComplete: (updated: Partial<UserProfile>) => void;
}

const MINI_QUIZ = [
  {
    q: 'Tono natural de tu piel sin sol',
    opts: [
      { label: 'Muy pálida / con pecas', score: 0 },
      { label: 'Clara / rosada', score: 1 },
      { label: 'Intermedia / cálida', score: 2 },
      { label: 'Trigueña / oliva', score: 3 },
      { label: 'Morena', score: 4 },
      { label: 'Muy oscura', score: 5 },
    ],
  },
  {
    q: 'Tras 45 min de sol fuerte sin SPF...',
    opts: [
      { label: 'Siempre me quemo, nunca tomo color', score: 0 },
      { label: 'Me quemo fácil, tomo color mínimo', score: 1 },
      { label: 'A veces me quemo, luego me bronceo', score: 2 },
      { label: 'Rara vez me quemo, tomo color rápido', score: 3 },
      { label: 'Muy rara vez me quemo, color profundo', score: 4 },
      { label: 'Casi nunca me quemo', score: 5 },
    ],
  },
  {
    q: 'Color natural de ojos y pelo',
    opts: [
      { label: 'Pelirrojo / rubio claro + ojos claros', score: 0 },
      { label: 'Rubio / castaño claro + ojos claros/avellana', score: 1 },
      { label: 'Castaño medio + ojos avellana/marrón', score: 2 },
      { label: 'Castaño oscuro + ojos marrones', score: 3 },
      { label: 'Negro / muy oscuro + ojos oscuros', score: 4 },
      { label: 'Negro intenso + ojos muy oscuros', score: 5 },
    ],
  },
];

export const Onboarding: React.FC<OnboardingProps> = ({ profile, onComplete }) => {
  const [step, setStep] = useState<'welcome' | 'setup' | 'quiz'>('welcome');
  const [name, setName] = useState(profile.name === 'Solcito' ? '' : profile.name);
  const [skinType, setSkinType] = useState<SkinTypeId>(profile.skinType);
  const [defaultSpf, setDefaultSpf] = useState<SpfValue>(profile.defaultSpf);

  const [quizIndex, setQuizIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([2, 2, 2]);

  const finishOnboarding = (skip = false) => {
    onComplete({
      name: skip ? 'Solcito' : name.trim() || 'Solcito',
      skinType,
      defaultSpf,
      onboardingDone: true,
    });
  };

  if (step === 'welcome') {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-between bg-[#FAF7EC] px-6 py-8">
        {/* Top Wordmark (echoes KAFE retro style) */}
        <div className="flex items-center gap-2 rounded-full border border-[#E3DAC0] bg-[#FFFDF6] px-4 py-1.5 shadow-sm">
          <SolcitoMini className="h-6 w-6" />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#3D2218]">
            SOLÉ
          </span>
        </div>

        {/* Center Hero Mascot + Copy (exact match to "Earn While You Sip") */}
        <div className="my-auto flex w-full max-w-[380px] flex-col items-center text-center">
          <div className="animate-float-slow">
            <SolcitoWelcome className="h-60 w-60 sm:h-64 sm:w-64" />
          </div>

          <h1 className="mt-2 font-display text-[38px] font-extrabold leading-[1.06] text-[#3D2218] sm:text-[42px]">
            Bronceate con cabeza
          </h1>

          <p className="mt-3 max-w-[310px] text-[15px] leading-relaxed text-[#6B5044]">
            Calculá tu tiempo ideal según el UV real, cuidá tu{' '}
            <HandCircledWord>piel</HandCircledWord> y disfrutá cada rayo de sol.
          </p>

          {/* Reference Signature Dark Espresso Pill Button */}
          <button
            type="button"
            onClick={() => setStep('setup')}
            className="mt-8 flex w-full max-w-[270px] items-center justify-between rounded-full bg-[#3D2218] py-3 pl-7 pr-3 text-lg font-bold text-[#FAF7EC] shadow-[0_12px_28px_rgba(61,34,24,0.28)] transition-all hover:bg-[#2B160F] active:scale-[0.98] cursor-pointer"
          >
            <span>Empezar</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF7EC] text-[#3D2218]">
              <ArrowRight className="h-5 w-5 stroke-[2.6]" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => finishOnboarding(true)}
            className="mt-4 text-xs font-semibold text-[#6B5044] underline decoration-[#3D2218]/30 underline-offset-4 hover:text-[#3D2218] cursor-pointer"
          >
            Entrar directo sin configurar
          </button>
        </div>

        {/* Reference-style pagination pill dots */}
        <div className="flex items-center gap-1.5 pt-4">
          <span className="h-1.5 w-6 rounded-full bg-[#3D2218]" />
          <span className="h-1.5 w-2 rounded-full bg-[#D8CEB2]" />
          <span className="h-1.5 w-2 rounded-full bg-[#D8CEB2]" />
        </div>
      </div>
    );
  }

  if (step === 'quiz') {
    const currentQ = MINI_QUIZ[quizIndex];
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#FAF7EC] px-5 py-8">
        <div className="w-full max-w-[420px] space-y-5 rounded-[32px] border border-[#E3DAC0] bg-[#FFFDF6] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-3 py-1 text-xs font-bold text-[#3D2218]">
              <Sparkles className="h-3.5 w-3.5" /> Test rápido · {quizIndex + 1}/3
            </span>
            <button
              type="button"
              onClick={() => setStep('setup')}
              className="text-xs font-bold text-[#6B5044] hover:text-[#3D2218] cursor-pointer"
            >
              Volver
            </button>
          </div>

          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${i <= quizIndex ? 'bg-[#3D2218]' : 'bg-[#EFE9D5]'}`}
              />
            ))}
          </div>

          <h2 className="font-display text-2xl font-extrabold text-[#3D2218]">{currentQ.q}</h2>

          <div className="space-y-2">
            {currentQ.opts.map((opt) => (
              <button
                key={opt.score}
                type="button"
                onClick={() => {
                  const next = [...scores];
                  next[quizIndex] = opt.score;
                  setScores(next);
                  if (quizIndex < 2) {
                    setQuizIndex(quizIndex + 1);
                  } else {
                    const detected = computeFitzpatrickFromQuiz(next[0], next[1], next[2]);
                    setSkinType(detected);
                    setStep('setup');
                  }
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-[#E3DAC0] bg-[#FAF7EC] px-4 py-3 text-left text-sm font-semibold text-[#3D2218] transition-all hover:border-[#3D2218] hover:bg-[#EFE9D5] cursor-pointer"
              >
                <span>{opt.label}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6B5044]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeSkin = getSkinTypeInfo(skinType);

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-between bg-[#FAF7EC] px-5 py-7">
      <div className="w-full max-w-[440px] space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SolcitoMini className="h-6 w-6" />
            <span className="font-display text-base font-extrabold text-[#3D2218]">SOLÉ</span>
          </div>
          <button
            type="button"
            onClick={() => finishOnboarding(true)}
            className="rounded-full bg-[#EFE9D5] px-3 py-1 text-xs font-bold text-[#6B5044] hover:text-[#3D2218] cursor-pointer"
          >
            Omitir
          </button>
        </div>

        <div>
          <h2 className="font-display text-3xl font-extrabold text-[#3D2218]">
            Armemos tu perfil solar
          </h2>
          <p className="mt-1 text-sm text-[#6B5044]">
            Solo 10 segundos para que los tiempos de bronceado sean precisos para tu piel.
          </p>
        </div>

        {/* Name */}
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#6B5044]">
            ¿Cómo te llamás? (opcional)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            placeholder="Ej. Mateo, Lara..."
            className="w-full rounded-2xl border border-[#E3DAC0] bg-[#FFFDF6] px-4 py-3 text-sm font-semibold text-[#3D2218] outline-none focus:border-[#3D2218]"
          />
        </div>

        {/* Skin Type selector + Quiz trigger */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#6B5044]">
              Tu tipo de piel
            </label>
            <button
              type="button"
              onClick={() => {
                setQuizIndex(0);
                setStep('quiz');
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-3 py-1 text-xs font-bold text-[#3D2218] hover:bg-[#E3DAC0] cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              No sé mi tipo (test)
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {SKIN_TYPES.map((st) => {
              const selected = st.id === skinType;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSkinType(st.id)}
                  className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition-all cursor-pointer ${
                    selected
                      ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                      : 'border-[#E3DAC0] bg-[#FFFDF6] text-[#3D2218] hover:border-[#3D2218]/40'
                  }`}
                >
                  <span
                    className="h-8 w-8 rounded-full border-2 shadow-inner"
                    style={{
                      backgroundColor: st.swatch,
                      borderColor: selected ? '#FAF7EC' : st.swatchBorder,
                    }}
                  />
                  <span className="mt-1.5 text-xs font-extrabold">Tipo {st.roman}</span>
                  <span
                    className={`text-[10px] font-medium ${
                      selected ? 'text-[#FAF7EC]/80' : 'text-[#6B5044]'
                    }`}
                  >
                    {st.name}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 rounded-xl bg-[#EFE9D5] px-3 py-2 text-xs text-[#3D2218]">
            <strong>Tipo {activeSkin.roman}:</strong> {activeSkin.shortDesc}.
          </p>
        </div>

        {/* Default SPF */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#6B5044]">
            ¿Qué protector solés usar?
          </label>
          <div className="flex flex-wrap gap-2">
            {SPF_OPTIONS.map((opt) => {
              const active = opt.value === defaultSpf;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDefaultSpf(opt.value)}
                  className={`rounded-full px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3D2218] text-[#FAF7EC]'
                      : 'border border-[#E3DAC0] bg-[#FFFDF6] text-[#3D2218]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => finishOnboarding(false)}
          className="mt-2 flex w-full items-center justify-between rounded-full bg-[#3D2218] py-3.5 pl-6 pr-3 text-base font-bold text-[#FAF7EC] shadow-[0_10px_24px_rgba(61,34,24,0.24)] transition-transform active:scale-[0.98] cursor-pointer"
        >
          <span>Ver el clima y calcular</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7EC] text-[#3D2218]">
            <ArrowRight className="h-5 w-5 stroke-[2.5]" />
          </span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 pt-6">
        <span className="h-1.5 w-2 rounded-full bg-[#D8CEB2]" />
        <span className="h-1.5 w-6 rounded-full bg-[#3D2218]" />
        <span className="h-1.5 w-2 rounded-full bg-[#D8CEB2]" />
      </div>
    </div>
  );
};
