import { Quantity, VaginalExam, MycoplasmaAntibiogram, SensitivityStatus } from '../types';

export interface FloraAnalysis {
  floraType: 'Type 1' | 'Type 2' | 'Type 3' | 'Type 4';
  label: string;
  nugentEstimate: number; // 0..8 based on Döderlein + G. vaginalis/Clue cells/Mobiluncus
  nugentCategory: 'Normal (0–3)' | 'Intermédiaire (4–6)' | 'Vaginose (7–8+)';
  reason: string;
  alerts: string[];
  badgeClass: string;
}

const qtyScore = (q: Quantity): number => {
  switch (q) {
    case Quantity.ABSENT: return 0;
    case Quantity.RARE: return 1;
    case Quantity.FEW: return 2;
    case Quantity.MANY: return 3;
    case Quantity.VERY_MANY: return 4;
    default: return 0;
  }
};

// Inverse scoring for Lactobacillus (Döderlein) following Nugent principle
const lactoNugentScore = (q: Quantity): number => {
  switch (q) {
    case Quantity.VERY_MANY: return 0;
    case Quantity.MANY: return 0;
    case Quantity.FEW: return 1;
    case Quantity.RARE: return 3;
    case Quantity.ABSENT: return 4;
    default: return 0;
  }
};

export function evaluateVaginalFlora(exam: Pick<
  VaginalExam,
  'doderlein' | 'gardnerella' | 'cocciPos' | 'cocciNeg' | 'gncIntracellular' | 'bgn' | 'bgp'
>): FloraAnalysis {
  const lacto = qtyScore(exam.doderlein);
  const gard = qtyScore(exam.gardnerella);
  const cPos = qtyScore(exam.cocciPos);
  const cNeg = qtyScore(exam.cocciNeg);
  const bgn = qtyScore(exam.bgn);
  const bgp = qtyScore(exam.bgp);

  const otherScores = [cPos, cNeg, bgn, bgp];
  const otherMax = Math.max(...otherScores);
  const otherCount = otherScores.filter(s => s >= 1).length;
  const otherTotal = otherScores.reduce((a, b) => a + b, 0);

  const nugentEstimate = lactoNugentScore(exam.doderlein) + gard;
  const nugentCategory: FloraAnalysis['nugentCategory'] =
    nugentEstimate >= 7
      ? 'Vaginose (7–8+)'
      : nugentEstimate >= 4
        ? 'Intermédiaire (4–6)'
        : 'Normal (0–3)';

  const alerts: string[] = [];
  if (exam.gncIntracellular) {
    alerts.push('Alerte IST : diplocoques Gram négatif intracellulaires (« grains de café ») évoquant Neisseria gonorrhoeae.');
  }
  if (gard >= 2) {
    alerts.push('Présence marquée de G. vaginalis / Clue Cells / Mobiluncus : évocateur de vaginose bactérienne.');
  }

  // Build readable summary of associated flora
  const othersPresent: string[] = [];
  if (cPos > 0) othersPresent.push(`Cocci+ (${exam.cocciPos.toLowerCase()})`);
  if (cNeg > 0) othersPresent.push(`Cocci- (${exam.cocciNeg.toLowerCase()})`);
  if (bgn > 0) othersPresent.push(`BGN (${exam.bgn.toLowerCase()})`);
  if (bgp > 0) othersPresent.push(`BGP (${exam.bgp.toLowerCase()})`);

  let floraType: FloraAnalysis['floraType'];
  let label: string;
  let reason: string;
  let badgeClass: string;

  // Type 4: Classic bacterial vaginosis / complete loss of Lactobacillus replaced by anaerobic/Gardnerella or massive polymicrobial flora
  if (
    nugentEstimate >= 7 ||
    (lacto === 0 && (gard >= 2 || otherMax >= 3)) ||
    (lacto === 1 && gard >= 3)
  ) {
    floraType = 'Type 4';
    label = 'Flore de vaginose bactérienne (déséquilibre sévère)';
    reason = gard >= 2
      ? `Döderlein ${exam.doderlein.toLowerCase()} avec prolifération de G. vaginalis / Clue Cells / Mobiluncus (${exam.gardnerella.toLowerCase()}).`
      : `Disparition des lactobacilles (Döderlein ${exam.doderlein.toLowerCase()}) remplacés par une flore abondante : ${othersPresent.join(', ')}.`;
    badgeClass = 'bg-rose-50 border-rose-200 text-rose-800';
  }
  // Type 3: Clearly disturbed / absent Döderlein without full Gardnerella-dominant vaginosis
  else if (
    lacto === 0 ||
    (lacto === 1 && (gard >= 1 || otherMax >= 2 || otherTotal >= 2)) ||
    (nugentEstimate >= 4 && (gard >= 2 || otherMax >= 3))
  ) {
    floraType = 'Type 3';
    label = 'Flore déséquilibrée / appauvrie';
    if (lacto === 0 && gard === 0 && otherTotal === 0) {
      reason = 'Absence totale de flore lactobacillaire et de germes associés (flore très pauvre, atrophique ou antibiothérapie).';
    } else if (lacto === 0) {
      reason = `Absence de Döderlein avec présence d'autres morphotypes (${[gard > 0 ? `G. vaginalis: ${exam.gardnerella.toLowerCase()}` : '', ...othersPresent].filter(Boolean).join(', ')}).`;
    } else {
      reason = `Döderlein rare (${exam.doderlein.toLowerCase()}) associé à une flore étrangère notable (${[gard > 0 ? `G. vaginalis: ${exam.gardnerella.toLowerCase()}` : '', ...othersPresent].filter(Boolean).join(', ')}).`;
    }
    badgeClass = 'bg-orange-50 border-orange-200 text-orange-800';
  }
  // Type 2: Intermediate / mixed flora
  else if (
    gard >= 1 ||
    otherMax >= 2 ||
    otherCount >= 2 ||
    exam.gncIntracellular ||
    (lacto === 1) ||
    (lacto === 2 && otherMax >= 1)
  ) {
    floraType = 'Type 2';
    label = 'Flore intermédiaire / mixte';
    const parts: string[] = [];
    if (gard >= 1) parts.push(`G. vaginalis/Clue Cells (${exam.gardnerella.toLowerCase()})`);
    if (othersPresent.length > 0) parts.push(othersPresent.join(', '));
    if (exam.gncIntracellular) parts.push('diplocoques Gram- intracellulaires');
    reason = parts.length > 0
      ? `Döderlein ${exam.doderlein.toLowerCase()} associé à ${parts.join(' et ')}.`
      : `Flore lactobacillaire diminuée (Döderlein ${exam.doderlein.toLowerCase()}).`;
    badgeClass = 'bg-amber-50 border-amber-200 text-amber-900';
  }
  // Type 1: Normal / predominantly Lactobacillus flora
  else {
    floraType = 'Type 1';
    label = 'Flore normale (à Döderlein prédominant)';
    reason = othersPresent.length > 0
      ? `Döderlein ${exam.doderlein.toLowerCase()} nettement dominant malgré de rares ${othersPresent.join(', ')}.`
      : `Flore exclusivement lactobacillaire : Döderlein ${exam.doderlein.toLowerCase()}, sans G. vaginalis ni flore pathogène associée.`;
    badgeClass = 'bg-emerald-50 border-emerald-200 text-emerald-800';
  }

  return {
    floraType,
    label,
    nugentEstimate,
    nugentCategory,
    reason,
    alerts,
    badgeClass,
  };
}

export interface MycoplasmaAntibioticMeta {
  key: keyof MycoplasmaAntibiogram;
  label: string;
  shortCode: string;
  family: 'Cyclines' | 'Macrolides' | 'Fluoroquinolones';
  naturalResistanceMHominis?: boolean;
}

// Exact left-to-right order of the ICLEAR Mycoplasma ID/AST Test Kit strip
export const MYCOPLASMA_ANTIBIOTICS: MycoplasmaAntibioticMeta[] = [
  { key: 'tetracycline', label: 'Tétracycline', shortCode: 'TET', family: 'Cyclines' },
  { key: 'levofloxacine', label: 'Lévofloxacine', shortCode: 'LEV', family: 'Fluoroquinolones' },
  { key: 'erythromycine', label: 'Érythromycine', shortCode: 'ERY', family: 'Macrolides', naturalResistanceMHominis: true },
  { key: 'josamycine', label: 'Josamycine', shortCode: 'JOS', family: 'Macrolides' },
  { key: 'doxycycline', label: 'Doxycycline', shortCode: 'DOX', family: 'Cyclines' },
  { key: 'ciprofloxacine', label: 'Ciprofloxacine', shortCode: 'CIP', family: 'Fluoroquinolones' },
  { key: 'ofloxacine', label: 'Ofloxacine', shortCode: 'OFL', family: 'Fluoroquinolones' },
  { key: 'minocycline', label: 'Minocycline', shortCode: 'MIN', family: 'Cyclines' },
  { key: 'roxithromycine', label: 'Roxithromycine', shortCode: 'ROX', family: 'Macrolides', naturalResistanceMHominis: true },
  { key: 'azithromycine', label: 'Azithromycine', shortCode: 'AZI', family: 'Macrolides', naturalResistanceMHominis: true },
  { key: 'clarithromycine', label: 'Clarithromycine', shortCode: 'CLA', family: 'Macrolides', naturalResistanceMHominis: true },
  { key: 'sparfloxacine', label: 'Sparfloxacine', shortCode: 'SPA', family: 'Fluoroquinolones' },
];

export const DEFAULT_MYCOPLASMA_ANTIBIOGRAM: MycoplasmaAntibiogram = {
  tetracycline: 'NT',
  levofloxacine: 'NT',
  erythromycine: 'NT',
  josamycine: 'NT',
  doxycycline: 'NT',
  ciprofloxacine: 'NT',
  ofloxacine: 'NT',
  minocycline: 'NT',
  roxithromycine: 'NT',
  azithromycine: 'NT',
  clarithromycine: 'NT',
  sparfloxacine: 'NT',
};

export const SENSITIVITY_OPTIONS: { value: SensitivityStatus; label: string; title: string }[] = [
  { value: 'NT', label: 'NT', title: 'Non testé' },
  { value: 'S', label: 'S', title: 'Sensible (Jaune / Jaune)' },
  { value: 'I', label: 'I', title: 'Intermédiaire (Jaune / Rouge)' },
  { value: 'R', label: 'R', title: 'Résistant (Rouge / Rouge)' },
];
