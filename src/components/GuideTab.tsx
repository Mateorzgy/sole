import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  HeartHandshake,
  HelpCircle,
  ShieldAlert,
  Sparkles,
  Sun,
} from 'lucide-react';
import { getSkinTypeInfo } from '../lib/tanningEngine';
import { UserProfile } from '../types';

interface GuideTabProps {
  profile: UserProfile;
  onOpenProfileModal: (mode?: 'select' | 'quiz') => void;
}

const UV_SCALE = [
  {
    range: '0 – 2',
    level: 'Bajo',
    color: '#6D9171',
    bg: '#E6EFE5',
    text: 'Casi no activa melanina. Podés estar al aire libre sin quemarte rápido, aunque igual se acumula UVA suave.',
  },
  {
    range: '3 – 5',
    level: 'Moderado · Punto dulce',
    color: '#B8731E',
    bg: '#F7EBCE',
    text: 'La franja más elegida para broncearte con control: ya activa melanina pero te da mejor margen antes de enrojecer.',
  },
  {
    range: '6 – 7',
    level: 'Alto',
    color: '#B8512A',
    bg: '#F8E3D9',
    text: 'Radiación intensa. Acortá el tiempo por lado, usá SPF 30–50 y evitá quedarte dormido/a al sol.',
  },
  {
    range: '8 – 10',
    level: 'Muy alto',
    color: '#A53528',
    bg: '#F6DADA',
    text: 'Pieles claras pueden empezar a quemarse en 10–15 min sin SPF. Conviene esperar a después de las 16:00.',
  },
  {
    range: '11+',
    level: 'Extremo',
    color: '#681E2B',
    bg: '#F2D3D8',
    text: 'Zona de máximo riesgo: sombra, gorra, lentes UV y SPF 50+. No es recomendable tomar sol directo.',
  },
];

const MYTHS = [
  {
    q: '“Si hace 20°C y hay brisa fresca, no me bronceo ni me quemo”',
    tag: 'Mito',
    a: 'Falso. La temperatura del aire no mide los rayos UV. En primavera o con viento fresco podés tener UV 7 u 8 y quemarte igual que en un día de 35°C, solo que sin sentir el aviso del calor.',
  },
  {
    q: '“Si está nublado no hace falta protector solar”',
    tag: 'Mito',
    a: 'Falso. Las nubes bloquean el calor (infrarrojo), pero hasta un 80% de la radiación UV atraviesa nubes finas o cielo parcialmente nublado. Muchas quemaduras fuertes ocurren en días nublados.',
  },
  {
    q: '“La arena, la pileta y la nieve aumentan el sol que recibo”',
    tag: 'Realidad',
    a: 'Verdadero. La arena clara refleja ~15–25% de UV, el agua ~10–30% y la nieve hasta un 80%. Además, cada 1.000 m de altitud suma cerca de +10% de intensidad UV.',
  },
  {
    q: '“Con SPF 30 o 50 no te bronceás”',
    tag: 'Mito',
    a: 'Falso. Ningún protector bloquea el 100% de los rayos; un SPF 30 filtra ~97% y un SPF 50 ~98% de UVB. Esa pequeña fracción permite tomar tono progresivo y duradero reduciendo ardor y descamación.',
  },
  {
    q: '“Tener una ‘base’ de bronceado reemplaza el protector”',
    tag: 'Mito',
    a: 'Falso. Un bronceado previo aporta una protección natural equivalente apenas a un SPF 3 o 4 — muy insuficiente contra quemaduras, manchas y envejecimiento prematuro.',
  },
  {
    q: '“Quedarme 3 o 4 horas seguidas me broncea el doble”',
    tag: 'Mito',
    a: 'Falso. La producción de melanina llega a un tope biológico diario después de ~1 a 2 horas de exposición. Quedarte más tiempo no acelera el color: solo suma inflamación y daño celular.',
  },
];

const POST_SUN_STEPS = [
  'Ducha tibia o fresca (no caliente) para sacar sal, cloro y restos de sudor.',
  'Secar dando toquecitos suaves con la toalla, sin frotar la piel.',
  'Aplicar gel de aloe vera o crema hidratante ligera (sin alcohol ni perfumes fuertes).',
  'Tomar 1 o 2 vasos extra de agua para recuperar la hidratación perdida.',
  'Si notás ardor, tirantez o enrojecimiento fuerte, evitar el sol por 48–72 horas.',
];

export const GuideTab: React.FC<GuideTabProps> = ({ profile, onOpenProfileModal }) => {
  const [openMyth, setOpenMyth] = useState<number | null>(0);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const skin = getSkinTypeInfo(profile.skinType);

  const toggleCheck = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-5 pb-4">
      {/* Header */}
      <header>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE9D5] px-3 py-1 text-[11px] font-bold text-[#3D2218]">
          Aprender en 2 minutos
        </span>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[#3D2218]">
          Guía de sol y piel
        </h1>
        <p className="text-xs text-[#6B5044]">
          Todo lo que conviene saber sobre UV, fototipos, temperatura y cuidados post-solar.
        </p>
      </header>

      {/* Current Fitzpatrick Skin Card + Test CTA */}
      <section className="rounded-[28px] bg-[#3D2218] p-5 text-[#FAF7EC] shadow-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[#FAF7EC] font-display text-lg font-extrabold text-[#3D2218]"
              style={{ backgroundColor: skin.swatch }}
            >
              {skin.roman}
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#E8D8B8]">
                Tu perfil activo
              </p>
              <h2 className="font-display text-xl font-extrabold">
                Fototipo {skin.roman} · {skin.name}
              </h2>
            </div>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FAF7EC]/15 px-3 py-1 text-[11px] font-bold">
            MED {skin.med} J/m²
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#FAF7EC]/85">{skin.reaction}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenProfileModal('quiz')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7EC] px-4 py-2 text-xs font-extrabold text-[#3D2218] cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Hacer test de 3 preguntas
          </button>
          <button
            type="button"
            onClick={() => onOpenProfileModal('select')}
            className="rounded-full border border-[#FAF7EC]/30 px-4 py-2 text-xs font-bold text-[#FAF7EC] hover:bg-[#FAF7EC]/10 cursor-pointer"
          >
            Cambiar manual
          </button>
        </div>
      </section>

      {/* UV Reference Table */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <Sun className="h-4 w-4 text-[#3D2218]" />
          <h3 className="font-display text-lg font-extrabold text-[#3D2218]">
            Tabla rápida de Índice UV
          </h3>
        </div>

        <div className="space-y-2">
          {UV_SCALE.map((item) => (
            <div
              key={item.range}
              className="rounded-[22px] border border-[#E3DAC0] bg-[#FFFDF6] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-3 py-0.5 text-xs font-extrabold"
                  style={{ backgroundColor: item.bg, color: item.color }}
                >
                  UV {item.range} · {item.level}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#6B5044]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Myths vs Reality Accordion */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <Sparkles className="h-4 w-4 text-[#3D2218]" />
          <h3 className="font-display text-lg font-extrabold text-[#3D2218]">
            Mitos vs. Realidad
          </h3>
        </div>

        <div className="space-y-2">
          {MYTHS.map((m, i) => {
            const isOpen = openMyth === i;
            return (
              <div
                key={i}
                className="overflow-hidden rounded-[22px] border border-[#E3DAC0] bg-[#FFFDF6]"
              >
                <button
                  type="button"
                  onClick={() => setOpenMyth(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left cursor-pointer"
                >
                  <div className="space-y-1">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        m.tag === 'Realidad'
                          ? 'bg-[#E6EFE5] text-[#2F5B3C]'
                          : 'bg-[#F8E3D9] text-[#A24220]'
                      }`}
                    >
                      {m.tag}
                    </span>
                    <p className="text-xs font-extrabold text-[#3D2218] sm:text-sm">{m.q}</p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#6B5044] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#EFE9D5] bg-[#FAF7EC] px-4 py-3 text-xs leading-relaxed text-[#6B5044]">
                    {m.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Post-Sun Care Checklist */}
      <section className="rounded-[28px] border border-[#E3DAC0] bg-[#EFE9D5]/80 p-4">
        <div className="flex items-center gap-2">
          <HeartHandshake className="h-4 w-4 text-[#3D2218]" />
          <h3 className="font-display text-lg font-extrabold text-[#3D2218]">
            Rutina post-solar
          </h3>
        </div>
        <p className="mt-0.5 text-xs text-[#6B5044]">
          Tildá cada paso al terminar tu sesión para cuidar la piel y que el tono dure más:
        </p>

        <ul className="mt-3 space-y-2">
          {POST_SUN_STEPS.map((text, idx) => {
            const checked = !!checkedSteps[idx];
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => toggleCheck(idx)}
                  className={`flex w-full items-start gap-2.5 rounded-2xl border p-3 text-left text-xs transition-all cursor-pointer ${
                    checked
                      ? 'border-[#3D2218] bg-[#3D2218] text-[#FAF7EC]'
                      : 'border-[#E3DAC0] bg-[#FFFDF6] text-[#3D2218]'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8A54B]" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#967D70]" />
                  )}
                  <span className={checked ? 'line-through opacity-85' : ''}>{text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Responsible Dermatological Disclaimer */}
      <footer className="flex items-start gap-3 rounded-[24px] border border-[#E3DAC0] bg-[#FFFDF6] p-4 text-xs text-[#6B5044]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#3D2218]" />
        <div className="space-y-1">
          <p className="font-extrabold text-[#3D2218]">Aviso de cuidado dermatológico</p>
          <p className="leading-relaxed">
            Desde el punto de vista médico, el bronceado es una respuesta de defensa ante la
            radiación UV y siempre existe daño celular acumulativo. <strong>Solé</strong> ofrece
            estimaciones educativas basadas en el índice UV (OMS) y la escala Fitzpatrick; ante
            lunares cambiantes, medicamentos fotosensibles o antecedentes de piel, consultá con un/a
            dermatólogo/a.
          </p>
        </div>
      </footer>
    </div>
  );
};
