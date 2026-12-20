import React, { useState } from 'react';
import { PusExam } from '../types';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Microscope,
  FlaskConical,
  Sparkles,
  Info,
} from 'lucide-react';

interface PusExamPanelProps {
  pusExam: PusExam;
  onChange: (field: keyof PusExam, value: string) => void;
}

const NATURE_GROUPS = [
  {
    label: 'Pus superficiel',
    options: [
      'Pus superficiel',
      'Pus "Pustule"',
      'Écoulement mamelonnaire',
      'Écoulement auriculaire / oculaire',
      'Prélèvement cutané / plaie',
    ],
  },
  {
    label: 'Pus profond & Matériel',
    options: [
      'Pus profond',
      'Prélèvement profond + Vis',
      'Abcès profond / Collection',
      'Matériel prothétique / Cathéter',
    ],
  },
  {
    label: 'Liquides de ponction (sites stériles)',
    options: [
      'Liquide de ponction',
      'LCR (Liquide céphalo-rachidien)',
      'Liquide pleural',
      "Liquide d'ascite",
      'Liquide articulaire / synovial',
      'Liquide péricardique',
    ],
  },
];

const LEUKOCYTES_OPTIONS = [
  'Absence',
  'Peu nombreux',
  'Rares',
  'Quelques',
  'Assez nombreux',
  'Nombreux',
];

const RBC_OPTIONS = [
  'Absence',
  'Peu nombreuses',
  'Rares',
  'Quelques',
  'Assez nombreuses',
  'Nombreuses',
];

const YEASTS_OPTIONS = [
  'Absence',
  'Négatif',
  'Assez nombreuses/Chp',
  'Assez nombreuses/Chp plus ou moins altérés isolés',
  'Nombreuses/Chp souvent bourgeonnantes',
];

const FILAMENTS_OPTIONS = [
  'Absence',
  'Absents',
  'Assez nombreux/Chp',
  'Assez nombreux/Chp plus ou moins altérés isolés',
  'Nombreux',
  'Nombreux intacts souvent en amas',
];

const OTHER_SUGGESTIONS = [
  'Absence',
  'Absents',
  'Assez nombreux/Chp',
  'Assez nombreux/Chp plus ou moins altérés isolés',
  'Nombreux',
  'Nombreux intacts souvent en amas',
];

const ECB20_PRESETS = [
  'Absence de germes visibles',
  'Frottis assez inflammatoire présentant de nombreux polynucléaires',
  'Frottis inflammatoire à prédominance lymphocytaire',
  'Frottis non inflammatoire',
];

const ECB120_PRESETS = [
  'Absence de germes visibles',
  'Flore polymorphe sans prédominance',
  'Présence de cocci Gram positif groupés en amas',
];

const PUS_CONCLUSION_PRESETS = [
  'Profil compatible avec une infection décapitée. À corréler aux données cliniques et thérapeutiques.',
  "Stérile après 48 h d'incubation à 37 °C.",
  'Culture positive à Pseudomonas aeruginosa.',
  'Culture positive à cocci Gram positif en amas (Staphylococcus).',
  'Flore polymorphe sans prédominance — à confronter au contexte clinique.',
  'Liquide de ponction stérile — absence de germe décelable après incubation.',
];

const TRACKED_FIELDS: (keyof PusExam)[] = [
  'nature',
  'leukocytes',
  'neutrophilsPct',
  'lymphocytesPct',
  'redBloodCells',
  'yeasts',
  'mycelialFilaments',
  'otherElements',
  'gramEcb20',
  'gramEcb120',
];

const detectNatureCategory = (nature?: string): { key: 'fluid' | 'deep' | 'superficial' | null; label: string; className: string } => {
  const n = (nature || '').toLowerCase();
  if (!n.trim()) return { key: null, label: '', className: '' };
  if (/lcr|céphalo|pleural|ascite|articulaire|synovial|péricard|ponction/.test(n)) {
    return { key: 'fluid', label: 'Liquide de ponction', className: 'bg-blue-100 text-blue-800 border-blue-300' };
  }
  if (/profond|vis|abcès|proth|cathéter/.test(n)) {
    return { key: 'deep', label: 'Pus profond', className: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
  }
  return { key: 'superficial', label: 'Pus superficiel', className: 'bg-sky-100 text-sky-800 border-sky-300' };
};

const PusExamPanel: React.FC<PusExamPanelProps> = ({ pusExam, onChange }) => {
  const [showMoreSections, setShowMoreSections] = useState(true);

  const filledCount = TRACKED_FIELDS.filter(
    k => Boolean(pusExam[k] && String(pusExam[k]).trim() !== '')
  ).length;

  const category = detectNatureCategory(pusExam.nature);

  const neutNum = parseFloat((pusExam.neutrophilsPct || '').replace(',', '.'));
  const lymphNum = parseFloat((pusExam.lymphocytesPct || '').replace(',', '.'));
  const isPnnDominant = !Number.isNaN(neutNum) && neutNum >= 70;
  const isLymphDominant = !Number.isNaN(lymphNum) && lymphNum >= 50;

  const isInflammatoryNoGerm =
    (pusExam.leukocytes === 'Nombreux' ||
      pusExam.leukocytes === 'Assez nombreux' ||
      (pusExam.gramEcb20 || '').toLowerCase().includes('inflammatoire')) &&
    (pusExam.gramEcb120 || '').toLowerCase().includes('absence de germes');

  const hasFungal =
    Boolean(
      pusExam.yeasts &&
        pusExam.yeasts !== 'Absence' &&
        pusExam.yeasts !== 'Négatif'
    ) ||
    Boolean(
      pusExam.mycelialFilaments &&
        pusExam.mycelialFilaments !== 'Absence' &&
        pusExam.mycelialFilaments !== 'Absents'
    );

  const renderSelect = (
    label: string,
    field: keyof PusExam,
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
        value={pusExam[field] || ''}
        onChange={(e) => onChange(field, e.target.value)}
        className={`p-1.5 rounded-lg border text-xs bg-white outline-none focus:ring-2 focus:ring-sky-400 transition-colors ${
          highlight
            ? 'border-amber-300 bg-amber-50 text-amber-900 font-semibold'
            : 'border-sky-200 text-slate-800'
        }`}
      >
        <option value="">—</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="bg-sky-50/80 p-5 rounded-xl border border-sky-200 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-sky-200">
        <div className="flex items-center gap-2 flex-wrap">
          <Activity className="w-5 h-5 text-sky-700" />
          <h3 className="font-bold text-sky-900">
            Fiche de Paillasse — Pus &amp; Liquides de Ponction
          </h3>
          {category.key && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${category.className}`}>
              {category.label}
            </span>
          )}
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-sky-800 border border-sky-300">
            {filledCount} / {TRACKED_FIELDS.length} renseignés
          </span>
        </div>
        <div className="flex items-center gap-2">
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
      {(isInflammatoryNoGerm || hasFungal || category.key === 'fluid' || category.key === 'deep' || isPnnDominant || isLymphDominant) && (
        <div className="space-y-1.5">
          {category.key === 'fluid' && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-blue-100 text-blue-900 border border-blue-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-blue-700" />
              <span>
                Site normalement stérile ({pusExam.nature}) : tout germe isolé est potentiellement pathogène.
                {/lcr|céphalo/i.test(pusExam.nature || '') && ' Urgence diagnostique (méningite bactérienne si prédominance de PNN).'}
              </span>
            </div>
          )}
          {category.key === 'deep' && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-indigo-50 text-indigo-900 border border-indigo-200 rounded-lg px-3 py-1.5">
              <Info className="w-4 h-4 shrink-0 text-indigo-600" />
              <span>Prélèvement profond / matériel : culture prolongée recommandée, rechercher anaérobies et interpréter strictement les commensaux.</span>
            </div>
          )}
          {isInflammatoryNoGerm && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>
                Frottis inflammatoire sans germe visible : évoquer une infection décapitée (antibiotiques), un germe anaérobie ou exigeant.
              </span>
            </div>
          )}
          {hasFungal && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>
                Présence de levures ou filaments mycéliens : penser à ajouter un milieu Sabouraud (avec Blastèse et Chromogène).
              </span>
            </div>
          )}
          {isPnnDominant && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-sky-100 text-sky-900 border border-sky-300 rounded-lg px-3 py-1.5">
              <Info className="w-4 h-4 shrink-0 text-sky-700" />
              <span>Prédominance de polynucléaires neutrophiles (≥ 70 %) : oriente vers une infection bactérienne aiguë.</span>
            </div>
          )}
          {isLymphDominant && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-sky-100 text-sky-900 border border-sky-300 rounded-lg px-3 py-1.5">
              <Info className="w-4 h-4 shrink-0 text-sky-700" />
              <span>Prédominance lymphocytaire (≥ 50 %) : évoquer une évolution chronique, une mycobactérie ou une origine non bactérienne.</span>
            </div>
          )}
        </div>
      )}

      {/* Nature du prélèvement (identifie pus superficiel / profond / liquide de ponction) */}
      <div className="bg-white p-4 rounded-xl border border-sky-200/90 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-sky-800">
            Nature du prélèvement
          </label>
          <span className="text-[10px] text-slate-500">
            Sélectionnez ou précisez (pus superficiel, pus profond, liquide de ponction…)
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <select
            value={NATURE_GROUPS.some(g => g.options.includes(pusExam.nature || '')) ? pusExam.nature : ''}
            onChange={(e) => {
              if (e.target.value) onChange('nature', e.target.value);
            }}
            className="p-2 rounded-lg border border-sky-300 bg-sky-50/50 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
          >
            <option value="">— Choisir la nature du prélèvement —</option>
            {NATURE_GROUPS.map(group => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </optgroup>
            ))}
          </select>

          <input
            type="text"
            placeholder="Ou préciser (ex : Pus profond fesse G + vis, Liquide pleural droit…)"
            value={pusExam.nature || ''}
            onChange={(e) => onChange('nature', e.target.value)}
            className="p-2 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>
      </div>

      {/* 1. EXAMEN MICROSCOPIQUE — ÉTAT FRAIS */}
      <div className="bg-white p-4 rounded-xl border border-sky-200/90 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-sky-800 flex items-center gap-1.5 border-b border-sky-100 pb-1.5">
          <Microscope className="w-3.5 h-3.5" /> Examen Microscopique — État Frais
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {renderSelect('Leucocytes', 'leukocytes', LEUKOCYTES_OPTIONS, false, pusExam.leukocytes === 'Nombreux')}

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-700">
              Polynucléaires neutrophiles <span className="text-[10px] font-normal text-slate-400">(fac. %)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                placeholder="ex : 85"
                value={pusExam.neutrophilsPct || ''}
                onChange={(e) => onChange('neutrophilsPct', e.target.value)}
                className="w-full p-1.5 pr-7 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">%</span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-700">
              Lymphocytes <span className="text-[10px] font-normal text-slate-400">(fac. %)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                placeholder="ex : 15"
                value={pusExam.lymphocytesPct || ''}
                onChange={(e) => onChange('lymphocytesPct', e.target.value)}
                className="w-full p-1.5 pr-7 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">%</span>
            </div>
          </div>

          {renderSelect('Hématies', 'redBloodCells', RBC_OPTIONS)}
          {renderSelect(
            'Levures',
            'yeasts',
            YEASTS_OPTIONS,
            false,
            Boolean(pusExam.yeasts && pusExam.yeasts !== 'Absence' && pusExam.yeasts !== 'Négatif')
          )}
          {renderSelect(
            'Filaments mycéliens',
            'mycelialFilaments',
            FILAMENTS_OPTIONS,
            true,
            Boolean(
              pusExam.mycelialFilaments &&
                pusExam.mycelialFilaments !== 'Absence' &&
                pusExam.mycelialFilaments !== 'Absents'
            )
          )}

          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700">Autres</label>
            <input
              type="text"
              list="pus-other-list"
              placeholder="ex : Absence / Assez nombreux/Chp / Nombreux intacts souvent en amas..."
              value={pusExam.otherElements || ''}
              onChange={(e) => onChange('otherElements', e.target.value)}
              className="p-1.5 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400"
            />
            <datalist id="pus-other-list">
              {OTHER_SUGGESTIONS.map(item => <option key={item} value={item} />)}
            </datalist>
          </div>
        </div>
      </div>

      {showMoreSections && (
        /* 2. COLORATION DE GRAM DIRECTE */
        <div className="bg-white p-4 rounded-xl border border-sky-200/90 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-sky-800 flex items-center gap-1.5 border-b border-sky-100 pb-1.5">
            <FlaskConical className="w-3.5 h-3.5" /> Coloration de Gram (Directe)
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Aspect du frottis */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Aspect du frottis <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) onChange('gramEcb20', e.target.value);
                  }}
                  className="text-[10px] font-medium px-2 py-0.5 rounded border border-sky-200 bg-sky-50 text-sky-900 outline-none cursor-pointer max-w-[180px]"
                >
                  <option value="">+ Choix rapide…</option>
                  {ECB20_PRESETS.map(p => (
                    <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="ex : Frottis assez inflammatoire présentant de nombreux polynucléaires..."
                value={pusExam.gramEcb20 || ''}
                onChange={(e) => onChange('gramEcb20', e.target.value)}
                className="w-full p-2 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400 resize-y"
              />
            </div>

            {/* Flore / germes observés */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Flore / germes observés
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) onChange('gramEcb120', e.target.value);
                  }}
                  className="text-[10px] font-medium px-2 py-0.5 rounded border border-sky-200 bg-sky-50 text-sky-900 outline-none cursor-pointer max-w-[180px]"
                >
                  <option value="">+ Choix rapide…</option>
                  {ECB120_PRESETS.map(p => (
                    <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="ex : Absence de germes visibles / Flore polymorphe / Cocci Gram+ en amas..."
                value={pusExam.gramEcb120 || ''}
                onChange={(e) => onChange('gramEcb120', e.target.value)}
                className="w-full p-2 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400 resize-y"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const PusConclusionSection: React.FC<PusExamPanelProps> = ({ pusExam, onChange }) => (
  <div className="bg-white p-5 rounded-xl border border-sky-200 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 pb-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-sky-800 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-sky-600" />
        Conclusion &amp; Antibiogramme (Pus &amp; Liquides de Ponction)
      </h4>
      <select
        value=""
        onChange={(e) => {
          if (e.target.value) onChange('conclusion', e.target.value);
        }}
        className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-sky-300 bg-sky-50 text-sky-900 outline-none cursor-pointer max-w-xs"
      >
        <option value="">+ Insérer une conclusion type…</option>
        {PUS_CONCLUSION_PRESETS.map((preset, i) => (
          <option key={i} value={preset}>
            {preset.length > 62 ? `${preset.slice(0, 62)}…` : preset}
          </option>
        ))}
      </select>
    </div>

    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-700">
            Identification du germe <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
          </label>
          <input
            type="text"
            placeholder="ex : Staphylococcus aureus / Pseudomonas aeruginosa / S. pneumoniae..."
            value={pusExam.identifiedGerm || ''}
            onChange={(e) => onChange('identifiedGerm', e.target.value)}
            className="p-2 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-700">
            Commentaire / Interprétation <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
          </label>
          <input
            type="text"
            list="pus-ecb200-list"
            placeholder="ex : Profil compatible avec une infection décapitée..."
            value={pusExam.ecb200 || ''}
            onChange={(e) => onChange('ecb200', e.target.value)}
            className="p-2 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400"
          />
          <datalist id="pus-ecb200-list">
            {PUS_CONCLUSION_PRESETS.map(item => <option key={item} value={item} />)}
          </datalist>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Conclusion <span className="text-[10px] font-normal text-slate-400">(modifiable)</span>
        </label>
        <textarea
          rows={2}
          placeholder="Choisir une conclusion type ci-dessus ou saisir une conclusion personnalisée..."
          value={pusExam.conclusion || ''}
          onChange={(e) => onChange('conclusion', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400 resize-y"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Remarques / Germe isolé / Antibiogramme
        </label>
        <textarea
          rows={2}
          placeholder="ex : S. aureus — Céfoxitine (S / MSSA), Gentamicine (S), Cotrimoxazole (S), Érythromycine (R)..."
          value={pusExam.antibiogramNotes || ''}
          onChange={(e) => onChange('antibiogramNotes', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-sky-200 text-xs outline-none focus:ring-2 focus:ring-sky-400 resize-y"
        />
      </div>
    </div>
  </div>
);

export default PusExamPanel;
