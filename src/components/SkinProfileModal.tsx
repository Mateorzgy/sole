import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, HelpCircle, Sparkles, X } from 'lucide-react';
import {
  computeFitzpatrickFromQuiz,
  getSkinTypeInfo,
  SKIN_TYPES,
  SPF_OPTIONS,
} from '../lib/tanningEngine';
import { SkinTypeId, SpfValue, UserProfile } from '../types';

interface SkinProfileModalProps {
  isOpen: boolean;
  initialMode?: 'select' | 'quiz';
  profile: UserProfile;
  onClose: () => void;
  onSave: (updated: Partial<UserProfile>) => void;
}

const QUIZ_QUESTIONS = [
  {
    title: '1. ¿Cuál es el tono natural de tu piel sin broncear?',
    subtitle: 'Pensá en una zona que casi no ve el sol (como la parte interna del brazo).',
    options: [
      { label: 'Muy pálida, marfil o con muchas pecas', score: 0 },
      { label: 'Clara / rosada', score: 1 },
      { label: 'Intermedia / beige cálido', score: 2 },
      { label: 'Trigueña / oliva', score: 3 },
      { label: 'Morena / castaña media', score: 4 },
      { label: 'Oscura / muy pigmentada', score: 5 },
    ],
  },
  {
    title: '2. Si estás 45 min al sol fuerte sin protector, ¿qué te pasa?',
    subtitle: 'Tu reacción habitual al inicio del verano.',
    options: [
      { label: 'Me quemo siempre, arde y nunca me bronceo', score: 0 },
      { label: 'Me enrojezco fácil y tomo apenas un tono suave', score: 1 },
      { label: 'A veces me pongo rosado/a al principio, luego me bronceo', score: 2 },
      { label: 'Casi nunca me quemo, agarro color enseguida', score: 3 },
      { label: 'Muy rara vez me quemo, me bronceo profundo', score: 4 },
      { label: 'Prácticamente nunca me quemo al sol', score: 5 },
    ],
  },
  {
    title: '3. ¿Cómo son naturalmente tus ojos y tu cabello?',
    subtitle: 'Ayuda a afinar tu nivel base de melanina.',
    options: [
      { label: 'Cabello pelirrojo o rubio muy claro · ojos celestes/verdes claros', score: 0 },
      { label: 'Cabello rubio o castaño claro · ojos claros o avellana', score: 1 },
      { label: 'Cabello castaño medio · ojos avellana o marrones claros', score: 2 },
      { label: 'Cabello castaño oscuro · ojos marrones', score: 3 },
      { label: 'Cabello negro o castaño muy oscuro · ojos marrones oscuros', score: 4 },
      { label: 'Cabello negro intenso · ojos muy oscuros', score: 5 },
    ],
  },
];

export const SkinProfileModal: React.FC<SkinProfileModalProps> = ({
  isOpen,
  initialMode = 'select',
  profile,
  onClose,
  onSave,
}) => {
  const [mode, setMode] = useState<'select' | 'quiz'>(initialMode);
  const [name, setName] = useState(profile.name);
  const [skinType, setSkinType] = useState<SkinTypeId>(profile.skinType);
  const [defaultSpf, setDefaultSpf] = useState<SpfValue>(profile.defaultSpf);

  const [quizStep, setQuizStep] = useState(0);
  const [quizScores, setQuizScores] = useState<[number | null, number | null, number | null]>([
    null,
    null,
    null,
  ]);
  const [quizResult, setQuizResult] = useState<SkinTypeId | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setName(profile.name);
      setSkinType(profile.skinType);
      setDefaultSpf(profile.defaultSpf);
      setQuizStep(0);
      setQuizScores([null, null, null]);
      setQuizResult(null);
    }
  }, [isOpen, initialMode, profile]);

  if (!isOpen) return null;

  const handleQuizOption = (score: number) => {
    const next: [number | null, number | null, number | null] = [...quizScores] as [
      number | null,
      number | null,
      number | null,
    ];
    next[quizStep] = score;
    setQuizScores(next);

    if (quizStep < 2) {
      setQuizStep(quizStep + 1);
    } else {
      const computed = computeFitzpatrickFromQuiz(next[0] ?? 2, next[1] ?? 2, next[2] ?? 2);
      setQuizResult(computed);
      setSkinType(computed);
    }
  };

  const handleConfirmSave = () => {
    onSave({
      name: name.trim() || 'Solcito',
      skinType,
      defaultSpf,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B160F]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tu perfil de piel"
    >
      <div className="max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-t-[32px] border border-[#E3DAC0] bg-[#FAF7EC] p-5 shadow-2xl sm:rounded-[32px] sm:p-6">
        {/* Top bar */}
        <div className="mb-4 flex items-center justify-between">
          {mode === 'quiz' ? (
            <button
              type="button"
              onClick={() => {
                if (quizResult) {
                  setQuizResult(null);
                  setQuizStep(2);
                } else if (quizStep > 0) {
                  setQuizStep(quizStep - 1);
                } else {
                  setMode('select');
                }
              }}
              className="flex items-center gap-1.5 rounded-full bg-[#EFE9D5] px-3 py-1.5 text-xs font-bold text-[#3D2218] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver
            </button>
          ) : (
            <span className="rounded-full bg-[#EFE9D5] px-3 py-1 text-xs font-bold text-[#3D2218]">
              Tu perfil solar
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFE9D5] text-[#3D2218] hover:bg-[#E3DAC0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {mode === 'select' ? (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#3D2218]">
                Configurá tu piel
              </h2>
              <p className="mt-1 text-sm text-[#6B5044]">
                Guardamos esto en tu navegador para personalizar cada cálculo en vivo y manual.
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#6B5044]">
                Tu nombre o apodo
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

            {/* Skin Types */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6B5044]">
                  Fototipo de piel (Fitzpatrick)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setQuizStep(0);
                    setQuizResult(null);
                    setMode('quiz');
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#3D2218]/20 bg-[#EFE9D5] px-3 py-1 text-xs font-bold text-[#3D2218] hover:bg-[#E3DAC0] cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  No sé mi tipo (test)
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {SKIN_TYPES.map((st) => {
                  const selected = st.id === skinType;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSkinType(st.id)}
                      className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC] shadow-md'
                          : 'border-[#E3DAC0] bg-[#FFFDF6] text-[#3D2218] hover:border-[#3D2218]/40'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className="h-7 w-7 rounded-full border-2 shadow-inner"
                          style={{
                            backgroundColor: st.swatch,
                            borderColor: selected ? '#FAF7EC' : st.swatchBorder,
                          }}
                        />
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                            selected ? 'bg-[#FAF7EC]/15 text-[#FAF7EC]' : 'bg-[#EFE9D5] text-[#3D2218]'
                          }`}
                        >
                          Tipo {st.roman}
                        </span>
                      </div>
                      <span className="mt-2 text-sm font-extrabold">{st.name}</span>
                      <span
                        className={`mt-0.5 text-[11px] leading-snug ${
                          selected ? 'text-[#FAF7EC]/80' : 'text-[#6B5044]'
                        }`}
                      >
                        {st.shortDesc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Default SPF */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#6B5044]">
                Protector habitual (para Clima Live)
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
                          : 'border border-[#E3DAC0] bg-[#EFE9D5] text-[#3D2218] hover:bg-[#E3DAC0]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Save CTA */}
            <button
              type="button"
              onClick={handleConfirmSave}
              className="flex w-full items-center justify-between rounded-full bg-[#3D2218] py-3.5 pl-6 pr-3 text-base font-bold text-[#FAF7EC] shadow-lg transition-transform active:scale-[0.98] cursor-pointer"
            >
              <span>Guardar mi perfil</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7EC] text-[#3D2218]">
                <Check className="h-5 w-5 stroke-[2.6]" />
              </span>
            </button>
          </div>
        ) : quizResult ? (
          /* Quiz result view */
          <div className="space-y-5 py-2 text-center">
            {(() => {
              const info = getSkinTypeInfo(quizResult);
              return (
                <>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#3D2218] shadow-md" style={{ backgroundColor: info.swatch }}>
                    <span className="font-display text-2xl font-extrabold text-[#3D2218] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]">
                      {info.roman}
                    </span>
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-3 py-1 text-xs font-bold text-[#3D2218]">
                      <Sparkles className="h-3.5 w-3.5" /> Resultado del test
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-extrabold text-[#3D2218]">
                      Fototipo {info.roman} — {info.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#6B5044]">{info.reaction}</p>
                    {info.cautionNote && (
                      <p className="mt-3 rounded-2xl border border-[#C24E32]/25 bg-[#F8E3D9] p-3 text-xs font-medium text-[#7D2B19]">
                        {info.cautionNote}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSkinType(quizResult);
                      onSave({ name: name.trim() || 'Solcito', skinType: quizResult, defaultSpf });
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-full bg-[#3D2218] py-3.5 pl-6 pr-3 text-base font-bold text-[#FAF7EC] shadow-lg cursor-pointer"
                  >
                    <span>Aplicar Tipo {info.roman}</span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7EC] text-[#3D2218]">
                      <ArrowRight className="h-5 w-5 stroke-[2.4]" />
                    </span>
                  </button>
                </>
              );
            })()}
          </div>
        ) : (
          /* Quiz Questions */
          <div className="space-y-4">
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`h-2 flex-1 rounded-full transition-all ${
                    i <= quizStep ? 'bg-[#3D2218]' : 'bg-[#E3DAC0]'
                  }`}
                />
              ))}
            </div>
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#3D2218]">
                {QUIZ_QUESTIONS[quizStep].title}
              </h3>
              <p className="mt-1 text-xs text-[#6B5044]">{QUIZ_QUESTIONS[quizStep].subtitle}</p>
            </div>
            <div className="space-y-2">
              {QUIZ_QUESTIONS[quizStep].options.map((opt) => (
                <button
                  key={opt.score}
                  type="button"
                  onClick={() => handleQuizOption(opt.score)}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#E3DAC0] bg-[#FFFDF6] px-4 py-3 text-left text-sm font-semibold text-[#3D2218] transition-all hover:border-[#3D2218] hover:bg-[#EFE9D5] cursor-pointer"
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#6B5044]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
