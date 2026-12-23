import {
  BestWindow,
  CalculationInput,
  CalculationResult,
  CloudInfo,
  CloudLevelId,
  HourlyPoint,
  SkinTypeId,
  SkinTypeInfo,
  SpfValue,
  SurfaceId,
  SurfaceInfo,
  TanningPaceId,
} from '../types';

export const SKIN_TYPES: SkinTypeInfo[] = [
  {
    id: 1,
    roman: 'I',
    name: 'Muy clara',
    shortDesc: 'Siempre se quema, casi nunca se broncea',
    reaction: 'Piel muy pálida o con pecas; enrojece rápido al sol.',
    med: 200,
    swatch: '#FDE8DA',
    swatchBorder: '#DFC0AE',
    cautionNote:
      'Tu fototipo produce muy poca melanina. Priorizá SPF 50+, sombra en horas pico y sesiones muy cortas.',
  },
  {
    id: 2,
    roman: 'II',
    name: 'Clara',
    shortDesc: 'Se quema fácil, se broncea suave',
    reaction: 'Primero suele ponerse rosada y toma color muy de a poco.',
    med: 270,
    swatch: '#F5D1B8',
    swatchBorder: '#D5AE94',
  },
  {
    id: 3,
    roman: 'III',
    name: 'Intermedia',
    shortDesc: 'A veces se quema, se broncea gradualmente',
    reaction: 'Puede arder si te pasás al principio, luego logra buen tono.',
    med: 380,
    swatch: '#DFB089',
    swatchBorder: '#BF8E68',
  },
  {
    id: 4,
    roman: 'IV',
    name: 'Trigueña / Oliva',
    shortDesc: 'Rara vez se quema, se broncea fácil',
    reaction: 'Toma color rápido y con buen margen frente al enrojecimiento.',
    med: 500,
    swatch: '#BD8659',
    swatchBorder: '#9D6A41',
  },
  {
    id: 5,
    roman: 'V',
    name: 'Morena',
    shortDesc: 'Muy rara vez se quema, bronceado intenso',
    reaction: 'Alta protección natural de melanina, igual requiere SPF ante UV alto.',
    med: 750,
    swatch: '#8B5A37',
    swatchBorder: '#6F4427',
  },
  {
    id: 6,
    roman: 'VI',
    name: 'Muy oscura',
    shortDesc: 'Casi nunca se quema',
    reaction: 'Muy rica en melanina; el SPF igual cuida del fotoenvejecimiento y manchas.',
    med: 1200,
    swatch: '#533422',
    swatchBorder: '#3D2218',
  },
];

export const SURFACES: SurfaceInfo[] = [
  {
    id: 'city',
    label: 'Ciudad / Pasto',
    shortLabel: 'Ciudad',
    multiplier: 1.0,
    extraPct: 'Base',
    hint: 'Reflexión mínima de radiación UV.',
  },
  {
    id: 'sand',
    label: 'Playa / Arena',
    shortLabel: 'Arena',
    multiplier: 1.2,
    extraPct: '+20% UV',
    hint: 'La arena clara rebota hasta un 20–25% de los rayos UV.',
  },
  {
    id: 'water',
    label: 'Pileta / Agua',
    shortLabel: 'Agua',
    multiplier: 1.22,
    extraPct: '+22% UV',
    hint: 'El reflejo del agua suma UV y además acorta la duración del protector.',
  },
  {
    id: 'snow',
    label: 'Montaña / Nieve',
    shortLabel: 'Nieve',
    multiplier: 1.65,
    extraPct: '+65% UV',
    hint: 'La nieve refleja gran parte del UV y la altitud intensifica la radiación.',
  },
];

export const CLOUD_LEVELS: CloudInfo[] = [
  { id: 'clear', label: 'Despejado', factor: 1.0, uvPassesPct: 100 },
  { id: 'partly', label: 'Nubes parciales', factor: 0.85, uvPassesPct: 85 },
  { id: 'overcast', label: 'Nublado', factor: 0.55, uvPassesPct: 55 },
];

export const SPF_OPTIONS: { value: SpfValue; label: string; realFactor: number; filterPct: string }[] = [
  { value: 0, label: 'Sin SPF', realFactor: 1.0, filterPct: '0%' },
  { value: 15, label: 'SPF 15', realFactor: 3.1, filterPct: '~93%' },
  { value: 30, label: 'SPF 30', realFactor: 4.6, filterPct: '~97%' },
  { value: 50, label: 'SPF 50', realFactor: 5.8, filterPct: '~98%' },
  { value: 55, label: 'SPF 50+', realFactor: 6.5, filterPct: '~98.5%' },
];

export function getSkinTypeInfo(id: SkinTypeId): SkinTypeInfo {
  return SKIN_TYPES.find((s) => s.id === id) ?? SKIN_TYPES[2];
}

export function getSurfaceInfo(id: SurfaceId): SurfaceInfo {
  return SURFACES.find((s) => s.id === id) ?? SURFACES[0];
}

export function getCloudInfo(id: CloudLevelId): CloudInfo {
  return CLOUD_LEVELS.find((c) => c.id === id) ?? CLOUD_LEVELS[0];
}

export function getSpfLabel(spf: SpfValue): string {
  if (spf === 0) return 'Sin SPF';
  if (spf === 55) return 'SPF 50+';
  return `SPF ${spf}`;
}

export function cloudCoverToLevel(cloudPct: number): CloudLevelId {
  if (cloudPct < 25) return 'clear';
  if (cloudPct < 70) return 'partly';
  return 'overcast';
}

export function getUvRiskLevel(uv: number): CalculationResult['uvRiskLevel'] {
  if (uv < 3) return 'Bajo';
  if (uv < 6) return 'Moderado';
  if (uv < 8) return 'Alto';
  if (uv < 11) return 'Muy alto';
  return 'Extremo';
}

/** Typical diurnal solar curve estimator for Manual mode helper button */
export function estimateTypicalUvForHour(hour: number): number {
  if (hour < 7 || hour > 19) return 0;
  // Smooth bell curve peaking around 13:00 at UV 8.5
  const radians = ((hour - 6.5) / 13) * Math.PI;
  const raw = Math.max(0, Math.sin(radians));
  return Math.round(Math.pow(raw, 1.35) * 9 * 10) / 10;
}

export function getTimeOfDayNote(hour: number): string {
  if (hour < 7 || hour >= 19) {
    return 'Fuera de horario solar activo: casi no hay radiación UVB para broncearte.';
  }
  if (hour >= 11 && hour <= 15) {
    return 'Franja pico solar (11:00–15:00): el sol cae más vertical y el riesgo de quemadura sube rápido.';
  }
  if ((hour >= 9 && hour < 11) || (hour > 15 && hour <= 17)) {
    return 'Horario amigable: buena inclinación solar para un bronceado más progresivo y cómodo.';
  }
  return 'Sol bajo en el horizonte: radiación suave ideal para empezar de a poco o pasear.';
}

/**
 * Core scientifically grounded tanning & UV exposure calculator.
 * Uses WHO erythemal dose rate (1 UV unit = 1.5 J/m²/min),
 * Fitzpatrick MED thresholds, real-world dampened SPF protection,
 * surface albedo reflection, cloud transmittance, and temperature heat stress.
 */
export function calculateTanning(input: CalculationInput): CalculationResult {
  const skin = getSkinTypeInfo(input.skinType);
  const surface = getSurfaceInfo(input.surface);
  const cloud = getCloudInfo(input.cloudLevel);
  const spfInfo = SPF_OPTIONS.find((o) => o.value === input.spf) ?? SPF_OPTIONS[2];

  const baseUv = Math.max(0, input.uvIndex);
  const cloudFactor = input.uvAlreadyIncludesClouds ? 1.0 : cloud.factor;
  const effectiveUv = Math.round(baseUv * surface.multiplier * cloudFactor * 10) / 10;

  const uvRiskLevel = getUvRiskLevel(effectiveUv);

  // Determine tanning pace
  let tanningPace: TanningPaceId;
  let tanningPaceLabel: string;
  let tanningPaceDesc: string;
  let canTanNow = true;

  if (effectiveUv < 1.5) {
    tanningPace = 'none';
    tanningPaceLabel = 'Sin estímulo';
    tanningPaceDesc = 'El UV es demasiado bajo para activar la melanina. Ideal para estar al aire libre sin preocuparte.';
    canTanNow = false;
  } else if (effectiveUv < 3.0) {
    tanningPace = 'slow';
    tanningPaceLabel = 'Suave';
    tanningPaceDesc = 'Bronceado muy lento y delicado; sirve para pieles claras o sesiones tranquilas.';
  } else if (effectiveUv < 6.0) {
    tanningPace = 'ideal';
    tanningPaceLabel = 'Punto dulce';
    tanningPaceDesc = 'UV entre 3 y 5.9: activa la melanina con un margen mucho más controlado antes de quemarte.';
  } else if (effectiveUv < 8.0) {
    tanningPace = 'fast';
    tanningPaceLabel = 'Rápido · Alto';
    tanningPaceDesc = 'Radiación fuerte: el bronceado avanza rápido, pero el margen de error se achica bastante.';
  } else {
    tanningPace = 'danger';
    tanningPaceLabel = 'Peligroso';
    tanningPaceDesc = 'UV muy alto o extremo: el riesgo de quemadura supera al beneficio. Mejor acortar o esperar otra hora.';
  }

  // Burn time calculations (WHO: 1 UV = 1.5 J/m²/min)
  const doseRatePerMin = Math.max(effectiveUv * 1.5, 0.01);
  const unprotectedBurnMin =
    effectiveUv < 0.3 ? 300 : Math.max(4, Math.min(300, Math.round(skin.med / doseRatePerMin)));

  const protectedBurnMin =
    effectiveUv < 0.3
      ? 360
      : Math.max(unprotectedBurnMin, Math.min(360, Math.round(unprotectedBurnMin * spfInfo.realFactor)));

  // Recommended controlled session duration
  let recommendedTotalMin = 0;
  let recommendedPerSideMin = 0;

  if (canTanNow) {
    const targetFraction = input.skinType === 1 ? 0.42 : input.skinType === 2 ? 0.5 : 0.56;
    const spfSessionBoost = input.spf === 0 ? 1.0 : Math.pow(spfInfo.realFactor, 0.52);
    const rawRec = unprotectedBurnMin * targetFraction * spfSessionBoost;

    // Respect biological melanin plateau & healthy single-session caps
    const maxCap =
      input.skinType === 1
        ? 24
        : effectiveUv >= 8
          ? input.spf === 0
            ? 16
            : 34
          : input.spf === 0
            ? 50
            : 80;

    const minCap = effectiveUv >= 8 && input.spf === 0 ? 6 : 12;
    recommendedTotalMin = Math.max(minCap, Math.min(maxCap, Math.round(rawRec / 2) * 2));
    recommendedPerSideMin = Math.max(3, Math.round(recommendedTotalMin / 2));
    recommendedTotalMin = recommendedPerSideMin * 2;
  }

  // Dose accumulated during this recommended session (% of skin's MED, accounting for real-world SPF attenuation)
  const sessionDosePctMed = !canTanNow
    ? 0
    : Math.min(
        120,
        Math.round(((recommendedTotalMin * doseRatePerMin) / (skin.med * spfInfo.realFactor)) * 100)
      );

  const accumulatedToday = Math.max(0, input.accumulatedDosePctToday ?? 0);
  const projectedDailyDosePct = Math.round(accumulatedToday + sessionDosePctMed);

  // Suggested SPF
  let suggestedSpf = 'SPF 30';
  if (input.skinType <= 2 || effectiveUv >= 8) {
    suggestedSpf = 'SPF 50+';
  } else if (effectiveUv >= 5 || input.skinType === 3) {
    suggestedSpf = 'SPF 30 – 50';
  } else if (effectiveUv < 3) {
    suggestedSpf = 'SPF 15 – 30';
  }

  // Temperature -> Heat stress, Hydration & Reapplication
  const temp = input.temperatureC;
  let heatStressLevel: CalculationResult['heatStressLevel'];
  let hydrationMlPerHour: number;
  let hydrationNote: string;
  let reapplyEveryMin = 120;

  if (temp >= 34) {
    heatStressLevel = 'Calor intenso';
    hydrationMlPerHour = 800;
    hydrationNote = 'Calor fuerte: tomá agua fría cada 15 min y descansá a la sombra si sentís mareo.';
    reapplyEveryMin = 70;
  } else if (temp >= 28) {
    heatStressLevel = 'Calor';
    hydrationMlPerHour = 600;
    hydrationNote = 'Buen calor: hidratate seguido porque el sudor diluye el protector más rápido.';
    reapplyEveryMin = 90;
  } else if (temp >= 21) {
    heatStressLevel = 'Agradable';
    hydrationMlPerHour = 400;
    hydrationNote = 'Temperatura muy cómoda: recordá tomar agua aunque no sientas mucha sed.';
    reapplyEveryMin = 120;
  } else {
    heatStressLevel = 'Fresco';
    hydrationMlPerHour = 300;
    hydrationNote = 'Clima fresco: el viento o frío NO bloquean el UV, te podés quemar sin sentir calor.';
    reapplyEveryMin = 120;
  }

  if (input.surface === 'water') {
    reapplyEveryMin = Math.min(reapplyEveryMin, 75);
  }

  // Smart contextual warnings
  const warnings: CalculationResult['warnings'] = [];

  if (input.skinType === 1 && effectiveUv >= 3) {
    warnings.push({
      severity: 'warn',
      title: 'Piel muy sensible (Fototipo I)',
      detail: 'Tu piel suele quemarse antes de broncearse. Usá SPF 50+ y tiempos cortos.',
    });
  }

  if (effectiveUv >= 8) {
    warnings.push({
      severity: 'danger',
      title: `UV ${uvRiskLevel} (${effectiveUv})`,
      detail:
        'La radiación está en zona agresiva. Si podés, pasá tu sesión para la mañana o después de las 16:00.',
    });
  }

  if (input.spf === 0 && effectiveUv >= 3) {
    warnings.push({
      severity: effectiveUv >= 6 ? 'danger' : 'warn',
      title: 'Estás calculando sin protector solar',
      detail: `Usar al menos ${suggestedSpf} te permite broncearte de forma pareja reduciendo quemaduras y descamación.`,
    });
  }

  if (temp < 21 && effectiveUv >= 4) {
    warnings.push({
      severity: 'info',
      title: 'Efecto "engañador" del clima fresco',
      detail: `Aunque hagan ${Math.round(temp)}°C, el UV efectivo es ${effectiveUv}. El calor no determina cuánto quema el sol.`,
    });
  }

  if (temp >= 34) {
    warnings.push({
      severity: 'warn',
      title: 'Alerta por calor intenso',
      detail: `Con ${Math.round(temp)}°C el riesgo es deshidratación y golpe de calor. Llevá agua fresca y sombra.`,
    });
  }

  if (!input.uvAlreadyIncludesClouds && input.cloudLevel !== 'clear' && baseUv >= 4) {
    warnings.push({
      severity: 'info',
      title: 'Las nubes dejan pasar gran parte del UV',
      detail: `Con cielo ${cloud.label.toLowerCase()}, alrededor del ${cloud.uvPassesPct}% de los rayos UV igual llegan a tu piel.`,
    });
  }

  if (input.surface !== 'city' && effectiveUv >= 3) {
    warnings.push({
      severity: 'info',
      title: `Reflejo de ${surface.shortLabel.toLowerCase()} (${surface.extraPct})`,
      detail: surface.hint,
    });
  }

  if (accumulatedToday >= 75) {
    warnings.push({
      severity: 'danger',
      title: 'Cupo diario de sol casi completo',
      detail: `Ya registraste ${accumulatedToday}% de tu dosis diaria hoy. Conviene descansar a la sombra hasta mañana.`,
    });
  }

  return {
    effectiveUv,
    uvRiskLevel,
    tanningPace,
    tanningPaceLabel,
    tanningPaceDesc,
    unprotectedBurnMin,
    protectedBurnMin,
    recommendedTotalMin,
    recommendedPerSideMin,
    sessionDosePctMed,
    projectedDailyDosePct,
    suggestedSpf,
    reapplyEveryMin,
    hydrationMlPerHour,
    hydrationNote,
    heatStressLevel,
    timeOfDayNote: getTimeOfDayNote(input.hour),
    warnings,
    canTanNow,
  };
}

/** Finds the best tanning window in today's hourly forecast (sweet spot UV 3–5.9) */
export function findBestTanningWindow(hourly: HourlyPoint[]): BestWindow {
  const daytime = hourly.filter((h) => h.hour >= 7 && h.hour <= 20);
  if (daytime.length === 0) {
    return {
      startHour: 10,
      endHour: 12,
      rangeLabel: 'Sin datos',
      avgUv: 0,
      maxUv: 0,
      avgTemp: 0,
      quality: 'none',
      reason: 'No hay horas solares disponibles para hoy.',
    };
  }

  const maxDayUv = Math.max(...daytime.map((h) => h.uvIndex));
  if (maxDayUv < 1.5) {
    return {
      startHour: 12,
      endHour: 14,
      rangeLabel: 'Hoy sin ventana UV',
      avgUv: maxDayUv,
      maxUv: maxDayUv,
      avgTemp: Math.round(daytime[Math.floor(daytime.length / 2)].temperatureC),
      quality: 'none',
      reason: 'El UV máximo de hoy es menor a 1.5; prácticamente no habrá estímulo de bronceado.',
    };
  }

  // Score every 2-hour window
  let bestScore = -999;
  let bestPair: HourlyPoint[] = [daytime[0]];

  for (let i = 0; i < daytime.length; i++) {
    const slice = daytime.slice(i, Math.min(i + 2, daytime.length));
    const avgUv = slice.reduce((acc, p) => acc + p.uvIndex, 0) / slice.length;
    const avgTemp = slice.reduce((acc, p) => acc + p.temperatureC, 0) / slice.length;
    const avgCloud = slice.reduce((acc, p) => acc + p.cloudCover, 0) / slice.length;

    let uvScore = 0;
    if (avgUv >= 3.0 && avgUv <= 5.8) {
      // Ideal sweet spot! Peak near 4.5
      uvScore = 100 - Math.abs(avgUv - 4.5) * 10;
    } else if (avgUv > 5.8 && avgUv <= 7.5) {
      uvScore = 72 - (avgUv - 5.8) * 14;
    } else if (avgUv >= 2.0 && avgUv < 3.0) {
      uvScore = 58 - (3.0 - avgUv) * 20;
    } else if (avgUv > 7.5) {
      uvScore = Math.max(10, 45 - (avgUv - 7.5) * 12);
    } else {
      uvScore = avgUv * 12;
    }

    // Comfort bonus for warm weather (21–31°C) and clearer sky
    const tempBonus = avgTemp >= 21 && avgTemp <= 31 ? 10 : avgTemp > 34 ? -8 : 0;
    const cloudBonus = (100 - avgCloud) * 0.08;
    const score = uvScore + tempBonus + cloudBonus;

    if (score > bestScore) {
      bestScore = score;
      bestPair = slice;
    }
  }

  const startHour = bestPair[0].hour;
  const endHour = Math.min(23, bestPair[bestPair.length - 1].hour + 1);
  const avgUv = Math.round((bestPair.reduce((a, b) => a + b.uvIndex, 0) / bestPair.length) * 10) / 10;
  const maxUv = Math.round(Math.max(...bestPair.map((b) => b.uvIndex)) * 10) / 10;
  const avgTemp = Math.round(bestPair.reduce((a, b) => a + b.temperatureC, 0) / bestPair.length);

  const fmt = (h: number) => `${String(h).padStart(2, '0')}:00`;

  let quality: BestWindow['quality'] = 'good';
  let reason = 'Buen equilibrio entre activación de melanina y margen seguro.';

  if (avgUv >= 3 && avgUv <= 5.8) {
    quality = 'ideal';
    reason = 'Franja en el "punto dulce" (UV 3–5.8): te bronceás parejo evitando el pico agresivo.';
  } else if (avgUv > 5.8) {
    quality = 'caution';
    reason = 'Es la ventana menos intensa disponible hoy, pero igual usá SPF alto y tiempos cortos.';
  } else {
    quality = 'good';
    reason = 'UV suave hoy: ideal para una exposición tranquila sin riesgo rápido de enrojecer.';
  }

  return {
    startHour,
    endHour,
    rangeLabel: `${fmt(startHour)} – ${fmt(endHour)}`,
    avgUv,
    maxUv,
    avgTemp,
    quality,
    reason,
  };
}

/** 3-question mini quiz scoring -> Fitzpatrick I to VI */
export function computeFitzpatrickFromQuiz(q1Tone: number, q2Burn: number, q3Features: number): SkinTypeId {
  // Each answer scored 0..5 -> total 0..15
  const total = q1Tone + q2Burn + q3Features;
  if (total <= 2) return 1;
  if (total <= 5) return 2;
  if (total <= 8) return 3;
  if (total <= 11) return 4;
  if (total <= 13) return 5;
  return 6;
}
