export type Lang = 'en' | 'es';

export const COPY: Record<Lang, {
  keyWords: string[];
  vertebralLbl: string;
  dissectionLbl: string;
  narrowedLbl: string;
  clotLbl: string;
  ischemicLbl: string;
  uncertainLbl: string;
  emergencyBanner: string;
  symptoms: { title: string; code: string }[];
  gentleStretch: string;
}> = {
  en: {
    keyWords: [
      'cracking', 'neck', 'artery', 'stroke', 'vertebral', 'twist', 'dissection',
      'lining', 'tears', 'blood', 'clot', 'blocks', 'oxygen', 'ischemic',
      'rare', 'risk', 'headache', 'dizziness', 'vision', 'weakness', 'speaking', 'emergency', 'gently',
    ],
    vertebralLbl: 'VERTEBRAL ARTERIES',
    dissectionLbl: 'ARTERIAL DISSECTION',
    narrowedLbl: 'NARROWED FLOW CHANNEL',
    clotLbl: 'BLOOD CLOT BLOCKAGE',
    ischemicLbl: 'ISCHEMIC STROKE',
    uncertainLbl: 'RARE · EXACT RISK UNCERTAIN',
    emergencyBanner: 'SEEK EMERGENCY CARE IMMEDIATELY IF:',
    symptoms: [
      { title: 'SEVERE HEADACHE', code: '01' },
      { title: 'DIZZINESS', code: '02' },
      { title: 'DOUBLE VISION', code: '03' },
      { title: 'WEAKNESS', code: '04' },
      { title: 'SPEECH TROUBLE', code: '05' },
      { title: 'CALL 911', code: '911' },
    ],
    gentleStretch: 'GENTLE STRETCH · NO FORCEFUL TWIST',
  },
  es: {
    keyWords: [
      'cuello', 'arteria', 'derrame', 'cerebral', 'vertebrales', 'giro', 'disección',
      'revestimiento', 'sangre', 'coágulo', 'bloquear', 'oxígeno', 'isquémico',
      'frecuente', 'riesgo', 'cabeza', 'mareos', 'visión', 'debilidad', 'hablar', 'inmediato', 'suavidad',
    ],
    vertebralLbl: 'ARTERIAS VERTEBRALES',
    dissectionLbl: 'DISECCIÓN ARTERIAL',
    narrowedLbl: 'CANAL ESTRECHADO',
    clotLbl: 'COÁGULO BLOQUEANDO EL FLUJO',
    ischemicLbl: 'ACV ISQUÉMICO',
    uncertainLbl: 'POCO FRECUENTE · RIESGO INCIERTO',
    emergencyBanner: 'ACUDE A URGENCIAS DE INMEDIATO SI NOTAS:',
    symptoms: [
      { title: 'DOLOR INTENSO', code: '01' },
      { title: 'MAREOS', code: '02' },
      { title: 'VISIÓN DOBLE', code: '03' },
      { title: 'DEBILIDAD', code: '04' },
      { title: 'AL HABLAR', code: '05' },
      { title: 'URGENCIAS', code: '911' },
    ],
    gentleStretch: 'ESTIRAMIENTO SUAVE · SIN GIROS FORZADOS',
  },
};
