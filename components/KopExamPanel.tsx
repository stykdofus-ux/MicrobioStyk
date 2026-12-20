import React, { useState } from 'react';
import { KopExam } from '../types';
import {
  Bug,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  FileText,
  Eye,
  Microscope,
  FlaskConical,
  ClipboardCheck,
  Sparkles,
  CheckSquare,
} from 'lucide-react';

interface KopExamPanelProps {
  kopExam: KopExam;
  onChange: <K extends keyof KopExam>(field: K, value: KopExam[K]) => void;
}

const COLOR_OPTIONS = [
  'Brunâtre',
  'Jaune chamois',
  'Marron clair',
  'Marron foncé',
  'Rougeâtre',
];

const CONSISTENCY_OPTIONS = [
  'Diarrhéique',
  'Glairo-sanglante',
  'Liquide',
  'Molle',
  'Moulée',
  'Mousseuse',
  'Pâteuse',
  'Semi-diarrhéique',
];

const MUCUS_OPTIONS = ['Absence', 'Néant', 'Présence'];

const ADULT_PARASITES_OPTIONS = [
  'Absence',
  'Néant',
  'Présence',
  'Vers adultes (Ascaris / Oxyure)',
  'Anneau(x) Taenia',
];

const RBC_OPTIONS = ['Absence', 'Assez nombreuses', 'Nombreuses', 'Présence', 'Quelques', 'Rares'];
const LEUKOCYTES_OPTIONS = ['Absence', 'Nombreux', 'Nombreux altérés', 'Quelques', 'Rares'];
const EPITHELIAL_OPTIONS = ['Absence', 'Présence'];
const YEASTS_OPTIONS = ['Absence', 'Nombreuses', 'Néant', "Présence à l'examen direct", 'Quelques', 'Rares'];
const BACTERIAL_FLORA_OPTIONS = ['Absence', 'Néant', 'Présence'];
const PARASITIC_ELEMENTS_OPTIONS = ['Absence', 'Néant', 'Traces', 'Positif'];
const CHARCOT_LEYDEN_OPTIONS = ['Absence', 'Présence'];

const DELAY_SERIES_OPTIONS = [
  '< 3 h (formes mobiles)',
  '1er examen (série /10j)',
  '2e examen (série /10j)',
  '3e examen (série /10j)',
  'Contrôle post-TT (FT = 15j)',
];

const KOP_CONCLUSION_PRESETS = [
  'Absence de KOP.',
  'Absence de kystes, œufs et parasites.',
  'Absence de parasites intestinaux.',
  'Entamoeba histolytica (formes kystiques).',
  'Entamoeba histolytica (formes kystiques), Entamoeba histolytica histolytica (forme végétative).',
  "Entamoeba histolytica (formes kystiques), forme végétative d'Entamoeba histolytica histolytica.",
  'Giardiase intestinale à Giardia intestinalis.',
  'Oxyurose à Enterobius vermicularis.',
];

const TRACKED_FIELDS: (keyof KopExam)[] = [
  'color',
  'consistency',
  'mucus',
  'adultParasites',
  'redBloodCells',
  'leukocytes',
  'epithelialCells',
  'yeasts',
  'bacterialFlora',
  'parasiticElements',
  'charcotLeyden',
];

const KopExamPanel: React.FC<KopExamPanelProps> = ({ kopExam, onChange }) => {
  const [showMoreSections, setShowMoreSections] = useState(true);
  const [showPreAnalytical, setShowPreAnalytical] = useState(false);

  const filledCount = TRACKED_FIELDS.filter(
    k => Boolean(kopExam[k] && String(kopExam[k]).trim() !== '')
  ).length;

  const hasMucus = kopExam.mucus === 'Présence';
  const hasCharcot = kopExam.charcotLeyden === 'Présence';
  const hasEhVegetative = Boolean(kopExam.protoEhVegetative || kopExam.freshAmoebaVegetative);
  const isInvasiveStool =
    kopExam.color === 'Rougeâtre' ||
    kopExam.consistency === 'Glairo-sanglante' ||
    kopExam.leukocytes === 'Nombreux' ||
    kopExam.leukocytes === 'Nombreux altérés';
  const isParasitePositive =
    kopExam.parasiticElements === 'Positif' ||
    kopExam.adultParasites === 'Présence' ||
    kopExam.adultParasites === 'Vers adultes (Ascaris / Oxyure)' ||
    kopExam.adultParasites === 'Anneau(x) Taenia' ||
    Boolean(
      kopExam.protoEhVegetative ||
      kopExam.protoEhCyst ||
      kopExam.protoGiardiaVegetative ||
      kopExam.protoGiardiaCyst ||
      kopExam.protoTrichomonas ||
      kopExam.protoOther?.trim() ||
      kopExam.helStrongyloidesLarvae ||
      kopExam.helAscarisEggs ||
      kopExam.helAscarisAdult ||
      kopExam.helEnterobiusEggs ||
      kopExam.helEnterobiusAdult ||
      kopExam.helHookworm ||
      kopExam.helTrichuris ||
      kopExam.helTaenia ||
      kopExam.helTremSchistosoma ||
      kopExam.helTremFasciola ||
      kopExam.helTremDicrocoelium ||
      kopExam.helOther?.trim()
    );

  const renderSelect = (
    label: string,
    field: keyof KopExam,
    options: string[],
    optional = false,
    highlight = false
  ) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
        <span>{label}</span>
        {optional && <span className="text-[10px] font-normal text-slate-400">(fac.)</span>}
      </label>
      <select
        value={(kopExam[field] as string) || ''}
        onChange={(e) => onChange(field, e.target.value as any)}
        className={`p-1.5 rounded-lg border text-xs bg-white outline-none focus:ring-2 focus:ring-emerald-400 transition-colors ${
          highlight
            ? 'border-rose-300 bg-rose-50 text-rose-900 font-semibold'
            : 'border-emerald-200 text-slate-800'
        }`}
      >
        <option value="">—</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );

  const renderCheckbox = (label: string, field: keyof KopExam, badgeClass?: string) => (
    <label
      className={`inline-flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer transition-colors select-none ${
        kopExam[field]
          ? badgeClass || 'bg-emerald-100 border-emerald-400 text-emerald-950 font-semibold'
          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50/60'
      }`}
    >
      <input
        type="checkbox"
        checked={Boolean(kopExam[field])}
        onChange={(e) => onChange(field, e.target.checked as any)}
        className="rounded border-emerald-400 text-emerald-600 focus:ring-emerald-400"
      />
      <span>{label}</span>
    </label>
  );

  return (
    <div className="bg-emerald-50/80 p-5 rounded-xl border border-emerald-200 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-emerald-200">
        <div className="flex items-center gap-2 flex-wrap">
          <Bug className="w-5 h-5 text-emerald-700" />
          <h3 className="font-bold text-emerald-900">Fiche de Paillasse — KOP / EPS (Parasitologie des selles)</h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-300">
            {filledCount} / {TRACKED_FIELDS.length} renseignés
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href="/assets/aistudio/Fiche_Paillasse_KOP_84f2e02e.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors"
            title="Ouvrir la fiche de paillasse KOP (PDF)"
          >
            <FileText className="w-3.5 h-3.5" /> Fiche KOP
          </a>
          <a
            href="/assets/aistudio/Fiche_paillasse_KOP_EPS_GHALIMLAB_fddb97b8.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors"
            title="Ouvrir la fiche de paillasse EPS (PDF)"
          >
            <FileText className="w-3.5 h-3.5" /> Fiche EPS
          </a>
          <button
            type="button"
            onClick={() => setShowMoreSections(prev => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {showMoreSections ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showMoreSections ? 'Réduire' : 'Tout afficher'}
          </button>
        </div>
      </div>

      {/* Real-time clinical alerts */}
      {(hasEhVegetative || isInvasiveStool || hasCharcot || hasMucus || isParasitePositive) && (
        <div className="space-y-1.5">
          {hasEhVegetative && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>
                Formes végétatives d’amibes signalées : vérifier l’hématophagie et différencier <em>Entamoeba histolytica</em> de <em>E. dispar</em>.
              </span>
            </div>
          )}
          {isInvasiveStool && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>Selles rougeâtres / glairo-sanglantes ou leucocytes nombreux : évoquer une amibiase aiguë ou une cause bactérienne invasive.</span>
            </div>
          )}
          {hasCharcot && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>Cristaux de Charcot-Leyden présents : fortement associés à une parasitose intestinale (helminthiase, amibiase) ou à une éosinophilie digestive.</span>
            </div>
          )}
          {hasMucus && !isInvasiveStool && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>Présence de mucus à la macroscopie : cibler la zone glaireuse lors du prélèvement pour l’examen direct à l’état frais.</span>
            </div>
          )}
          {isParasitePositive && !hasEhVegetative && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg px-3 py-1.5">
              <CheckSquare className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>Élément(s) parasitaire(s) identifié(s) — préciser la forme (kystique / végétative / œufs / larves) dans la conclusion.</span>
            </div>
          )}
        </div>
      )}

      {/* Optional pre-analytical / EPS header (collapsible) */}
      <div className="bg-white rounded-xl border border-emerald-200/90 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowPreAnalytical(p => !p)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-emerald-800 hover:bg-emerald-50/60 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5" /> Pré-analytique, Série &amp; Contexte clinique (EPS)
          </span>
          {showPreAnalytical ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showPreAnalytical && (
          <div className="p-4 pt-2 border-t border-emerald-100 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Date de réception</label>
                <input
                  type="text"
                  placeholder="JJ/MM/AAAA"
                  value={kopExam.receptionDate || ''}
                  onChange={(e) => onChange('receptionDate', e.target.value)}
                  className="p-1.5 rounded-lg border border-emerald-200 text-xs outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              {renderSelect('Délai / Série', 'delaySeries', DELAY_SERIES_OPTIONS, true)}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Traitement antiparasitaire</label>
                <input
                  type="text"
                  placeholder="ex : Non / Métronidazole..."
                  value={kopExam.antiparasiticTreatment || ''}
                  onChange={(e) => onChange('antiparasiticTreatment', e.target.value)}
                  className="p-1.5 rounded-lg border border-emerald-200 text-xs outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600">Type de prélèvement :</p>
              <div className="flex flex-wrap gap-2">
                {renderCheckbox('Selle fraîche', 'sampleFresh')}
                {renderCheckbox('Selle + fixateur (amibes/végétatives)', 'sampleFixative')}
                {renderCheckbox('Scotch test anal', 'sampleScotchTest')}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600">Contexte clinique &amp; Préparation (&gt; 3 j) :</p>
              <div className="flex flex-wrap gap-2">
                {renderCheckbox('Séjour tropical récent', 'contextTropical')}
                {renderCheckbox('Immunodépression / Corticoïdes', 'contextImmunodep')}
                {renderCheckbox('Épidémie collective', 'contextOutbreak')}
                {renderCheckbox('Hyperéosinophilie', 'contextEosinophilia')}
                {renderCheckbox('Sans baryte/charbon/laxatifs', 'prepNoBarium')}
                {renderCheckbox('Régime pauvre en fibres', 'prepLowFiber')}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 1. EXAMEN MACROSCOPIQUE (Mucus ici, Éléments non fécaux retirés) */}
      <div className="bg-white p-4 rounded-xl border border-emerald-200/90 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 border-b border-emerald-100 pb-1.5">
          <Eye className="w-3.5 h-3.5" /> Examen Macroscopique
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {renderSelect('Couleur', 'color', COLOR_OPTIONS, false, kopExam.color === 'Rougeâtre')}
          {renderSelect('Consistance', 'consistency', CONSISTENCY_OPTIONS, false, kopExam.consistency === 'Glairo-sanglante')}
          {renderSelect('Mucus', 'mucus', MUCUS_OPTIONS, false, hasMucus)}
          {renderSelect(
            'Parasites adultes',
            'adultParasites',
            ADULT_PARASITES_OPTIONS,
            false,
            Boolean(kopExam.adultParasites && kopExam.adultParasites !== 'Absence' && kopExam.adultParasites !== 'Néant')
          )}
        </div>
      </div>

      {showMoreSections && (
        <>
          {/* 2. EXAMEN DIRECT (MICROSCOPIQUE) */}
          <div className="bg-white p-4 rounded-xl border border-emerald-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 border-b border-emerald-100 pb-1.5">
              <Microscope className="w-3.5 h-3.5" /> Examen Direct (Microscopique / État frais)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {renderSelect('Hématies', 'redBloodCells', RBC_OPTIONS)}
              {renderSelect('Leucocytes', 'leukocytes', LEUKOCYTES_OPTIONS, false, kopExam.leukocytes === 'Nombreux' || kopExam.leukocytes === 'Nombreux altérés')}
              {renderSelect('Cellules épithéliales', 'epithelialCells', EPITHELIAL_OPTIONS)}
              {renderSelect('Levures', 'yeasts', YEASTS_OPTIONS)}
              {renderSelect('Flore bactérienne', 'bacterialFlora', BACTERIAL_FLORA_OPTIONS)}
              {renderSelect('Éléments parasitaires', 'parasiticElements', PARASITIC_ELEMENTS_OPTIONS, true, kopExam.parasiticElements === 'Positif')}
              {renderSelect('Cristaux de Charcot-Leyden', 'charcotLeyden', CHARCOT_LEYDEN_OPTIONS, false, hasCharcot)}
            </div>

            <div className="pt-2 border-t border-emerald-100 space-y-2">
              <p className="text-[11px] font-bold text-slate-600">État frais / Autres éléments directs :</p>
              <div className="flex flex-wrap gap-2">
                {renderCheckbox('Formes végétatives amibes (mobiles)', 'freshAmoebaVegetative', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                {renderCheckbox('Flagellés (Giardia…)', 'freshFlagellates', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                {renderCheckbox('Larves anguillule', 'freshStrongyloidesLarvae', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                {renderCheckbox('Œufs', 'freshEggs', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                {renderCheckbox('Kystes', 'freshCysts', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
              </div>
              <input
                type="text"
                placeholder="Observations examen direct..."
                value={kopExam.directNotes || ''}
                onChange={(e) => onChange('directNotes', e.target.value)}
                className="w-full p-2 rounded-lg border border-emerald-200 text-xs outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          {/* 3. CONCENTRATIONS & TECHNIQUES COMPLÉMENTAIRES */}
          <div className="bg-white p-4 rounded-xl border border-emerald-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 border-b border-emerald-100 pb-1.5">
              <FlaskConical className="w-3.5 h-3.5" /> Concentrations &amp; Techniques Complémentaires
            </h4>
            <div className="flex flex-wrap gap-2">
              {renderCheckbox('Sédimentation', 'concSedimentation')}
              {renderCheckbox('MIF', 'concMIF')}
              {renderCheckbox('Bailenger', 'concBailenger')}
              {renderCheckbox('Scotch test anal réalisé', 'scotchTestDone')}
            </div>
            <input
              type="text"
              placeholder="Remarques techniques (ex : Baermann, coproculture parasitaire…)"
              value={kopExam.techniqueNotes || ''}
              onChange={(e) => onChange('techniqueNotes', e.target.value)}
              className="w-full p-2 rounded-lg border border-emerald-200 text-xs outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* 4. ÉLÉMENTS TROUVÉS — PROTOZOOSES & HELMINTHOSES */}
          <div className="bg-white p-4 rounded-xl border border-emerald-200/90 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" /> Éléments Trouvés — Protozooses &amp; Helminthoses
              </h4>
              {renderCheckbox('Aucun parasite décelé', 'noParasiteFound', 'bg-emerald-600 border-emerald-700 text-white font-semibold')}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Protozooses */}
              <div className="space-y-2.5 bg-emerald-50/40 p-3 rounded-lg border border-emerald-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Protozooses</p>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-700">
                    <em>Entamoeba histolytica</em>{' '}
                    <span className="text-[10px] font-normal text-slate-500">(différencier E. h. dispar)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {renderCheckbox('Forme végétative', 'protoEhVegetative', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                    {renderCheckbox('Forme kystique', 'protoEhCyst', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-700"><em>Giardia intestinalis</em></p>
                  <div className="flex flex-wrap gap-2">
                    {renderCheckbox('Forme végétative', 'protoGiardiaVegetative', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                    {renderCheckbox('Forme kystique', 'protoGiardiaCyst', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {renderCheckbox('Trichomonas intestinalis', 'protoTrichomonas', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                </div>

                <input
                  type="text"
                  placeholder="Autre protozoaire (ex : Blastocystis hominis, Endolimax nana…)"
                  value={kopExam.protoOther || ''}
                  onChange={(e) => onChange('protoOther', e.target.value)}
                  className="w-full p-1.5 rounded-lg border border-emerald-200 bg-white text-xs outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              {/* Helminthoses */}
              <div className="space-y-2.5 bg-emerald-50/40 p-3 rounded-lg border border-emerald-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Helminthoses</p>

                <div className="flex flex-wrap gap-2">
                  {renderCheckbox('Anguillulose (Strongyloides) : Larves', 'helStrongyloidesLarvae', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                  {renderCheckbox('Ascaridiose : Œufs', 'helAscarisEggs', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                  {renderCheckbox('Ascaridiose : Ver adulte', 'helAscarisAdult', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                  {renderCheckbox('Oxyurose : Œufs (scotch test)', 'helEnterobiusEggs', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                  {renderCheckbox('Oxyurose : Ver adulte', 'helEnterobiusAdult', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                  {renderCheckbox('Ankylostomose (Ancylostoma / Necator)', 'helHookworm', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                  {renderCheckbox('Trichocéphalose (Trichuris trichiura)', 'helTrichuris', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                  {renderCheckbox('Taeniasis (T. saginata / T. solium)', 'helTaenia', 'bg-rose-100 border-rose-400 text-rose-900 font-semibold')}
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-slate-600">Trématodes :</p>
                  <div className="flex flex-wrap gap-2">
                    {renderCheckbox('Schistosoma spp.', 'helTremSchistosoma', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                    {renderCheckbox('Fasciola hepatica', 'helTremFasciola', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                    {renderCheckbox('Dicrocoelium', 'helTremDicrocoelium', 'bg-amber-100 border-amber-400 text-amber-900 font-semibold')}
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Autre helminthe..."
                  value={kopExam.helOther || ''}
                  onChange={(e) => onChange('helOther', e.target.value)}
                  className="w-full p-1.5 rounded-lg border border-emerald-200 bg-white text-xs outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const KopConclusionSection: React.FC<KopExamPanelProps> = ({ kopExam, onChange }) => (
  <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-emerald-600" /> Conclusion &amp; Remarques (KOP / EPS)
      </h4>
      <select
        value=""
        onChange={(e) => {
          if (e.target.value) onChange('conclusion', e.target.value);
        }}
        className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 outline-none cursor-pointer max-w-xs"
      >
        <option value="">+ Choisir une conclusion…</option>
        {KOP_CONCLUSION_PRESETS.map((preset, i) => (
          <option key={i} value={preset}>
            {preset.length > 62 ? `${preset.slice(0, 62)}…` : preset}
          </option>
        ))}
      </select>
    </div>

    <div className="space-y-3">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Conclusion <span className="text-[10px] font-normal text-slate-400">(modifiable)</span>
        </label>
        <textarea
          rows={2}
          placeholder="Choisir une conclusion type ci-dessus ou saisir une conclusion personnalisée..."
          value={kopExam.conclusion || ''}
          onChange={(e) => onChange('conclusion', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-emerald-200 text-xs outline-none focus:ring-2 focus:ring-emerald-400 resize-y"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Remarques / Contrôle recommandé <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
        </label>
        <textarea
          rows={2}
          placeholder="ex : Répéter l'examen sur 3 selles à J+2/J+3 en raison de l'excrétion intermittente des kystes..."
          value={kopExam.remarks || ''}
          onChange={(e) => onChange('remarks', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-emerald-200 text-xs outline-none focus:ring-2 focus:ring-emerald-400 resize-y"
        />
      </div>
    </div>
  </div>
);

export default KopExamPanel;
