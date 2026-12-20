import React, { useState } from 'react';
import { CoproExam } from '../types';
import { ClipboardList, ChevronDown, ChevronUp, AlertTriangle, FileText, Eye, Microscope, Sparkles } from 'lucide-react';

interface CoproExamPanelProps {
  coproExam: CoproExam;
  onChange: (field: keyof CoproExam, value: string) => void;
}

const COLOR_OPTIONS = [
  'Brunâtre',
  'Marron',
  'Marron clair',
  'Marron foncé',
  'Sanglant',
  'Verdâtre',
];

const CONSISTENCY_OPTIONS = [
  'Diarrhéique',
  'Glairo-sanglante',
  'Hématique',
  'Molle',
  'Moulée',
  'Purulente',
];

const LEUKOCYTES_OPTIONS = [
  'Absence',
  'Nombreux',
  'Nombreux altérés',
  'Quelques',
  'Rares',
];

const RED_BLOOD_CELLS_OPTIONS = [
  'Absence',
  'Assez nombreuses',
  'Nombreuses',
  'Nombreuses altérées',
  'Présence',
  'Quelques',
];

const YEASTS_OPTIONS = [
  'Absence',
  'Nombreuses',
  'Néant',
  'Présence',
  'Quelques',
  'Rares',
];

const PARASITES_OPTIONS = ['Absence', 'Présence'];

const DIGESTIVE_FLORA_OPTIONS = ['Déséquilibrée', 'Équilibrée'];

const COPRO_CONCLUSION_PRESETS = [
  'Absence de germes entéropathogènes (Salmonella, Shigella).',
  'Coproculture négative : flore digestive équilibrée, absence de germes entéropathogènes.',
  'Coproculture en cours d’identification sur milieu sélectif (colonies suspectes).',
  'Aspect inflammatoire / invasif : présence de leucocytes et d’hématies — recherche de germes entéro-invasifs recommandée.',
  'Déséquilibre de la flore digestive associé à une prolifération levurienne (Candida albicans).',
  'Présence de parasites à l’examen direct — compléter par un examen parasitologique des selles (EPS).',
];

const TRACKED_FIELDS: (keyof CoproExam)[] = [
  'color',
  'consistency',
  'leukocytes',
  'redBloodCells',
  'yeasts',
  'parasites',
  'digestiveFlora',
];

const CoproExamPanel: React.FC<CoproExamPanelProps> = ({ coproExam, onChange }) => {
  const [showMoreSections, setShowMoreSections] = useState(true);

  const filledCount = TRACKED_FIELDS.filter(
    k => Boolean(coproExam[k] && String(coproExam[k]).trim() !== '')
  ).length;

  const isInvasiveAlert =
    coproExam.color === 'Sanglant' ||
    coproExam.consistency === 'Glairo-sanglante' ||
    coproExam.consistency === 'Hématique' ||
    coproExam.consistency === 'Purulente';

  const isParasitesPos = coproExam.parasites === 'Présence';
  const isFloraUnbalanced = coproExam.digestiveFlora === 'Déséquilibrée';
  const isHighLeukocytes =
    coproExam.leukocytes === 'Nombreux' || coproExam.leukocytes === 'Nombreux altérés';

  const renderSelect = (
    label: string,
    field: keyof CoproExam,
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
        value={coproExam[field] || ''}
        onChange={(e) => onChange(field, e.target.value)}
        className={`p-1.5 rounded-lg border text-xs bg-white outline-none focus:ring-2 focus:ring-amber-400 transition-colors ${
          highlight
            ? 'border-rose-300 bg-rose-50 text-rose-900 font-semibold'
            : 'border-amber-200 text-slate-800'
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
    <div className="bg-amber-50/80 p-5 rounded-xl border border-amber-200 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-amber-200">
        <div className="flex items-center gap-2 flex-wrap">
          <ClipboardList className="w-5 h-5 text-amber-700" />
          <h3 className="font-bold text-amber-900">Fiche de Paillasse — Coproculture</h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-amber-800 border border-amber-300">
            {filledCount} / {TRACKED_FIELDS.length} renseignés
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/assets/aistudio/Fiche_Paillasse_Copro_02ddfacb.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-amber-800 border border-amber-300 hover:bg-amber-100 transition-colors"
            title="Ouvrir la fiche de paillasse PDF d'origine"
          >
            <FileText className="w-3.5 h-3.5" /> Fiche PDF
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
      {(isInvasiveAlert || isHighLeukocytes || isParasitesPos || isFloraUnbalanced) && (
        <div className="space-y-1.5">
          {(isInvasiveAlert || isHighLeukocytes) && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>
                Profil inflammatoire / invasif : évoquer en priorité des germes entéro-invasifs
                (<em>Shigella</em>, <em>Salmonella</em>, <em>Campylobacter</em>, <em>E. coli</em> invasif/EHEC).
              </span>
            </div>
          )}
          {isParasitesPos && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>Présence de parasites détectée à l'examen microscopique — préciser par EPS ciblé.</span>
            </div>
          )}
          {isFloraUnbalanced && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>Flore digestive déséquilibrée : évaluer un effet antibiotique récent ou une pullulation levurienne.</span>
            </div>
          )}
        </div>
      )}

      {/* 1. EXAMEN MACROSCOPIQUE */}
      <div className="bg-white p-4 rounded-xl border border-amber-200/90 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 border-b border-amber-100 pb-1.5">
          <Eye className="w-3.5 h-3.5" /> Examen Macroscopique
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {renderSelect('Couleur', 'color', COLOR_OPTIONS, false, coproExam.color === 'Sanglant')}
          {renderSelect(
            'Consistance',
            'consistency',
            CONSISTENCY_OPTIONS,
            false,
            coproExam.consistency === 'Glairo-sanglante' ||
              coproExam.consistency === 'Hématique' ||
              coproExam.consistency === 'Purulente'
          )}
        </div>
      </div>

      {showMoreSections && (
        <>
          {/* 2. EXAMEN MICROSCOPIQUE */}
          <div className="bg-white p-4 rounded-xl border border-amber-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 border-b border-amber-100 pb-1.5">
              <Microscope className="w-3.5 h-3.5" /> Examen Microscopique
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {renderSelect('Leucocytes', 'leukocytes', LEUKOCYTES_OPTIONS, false, isHighLeukocytes)}
              {renderSelect('Hématies', 'redBloodCells', RED_BLOOD_CELLS_OPTIONS)}
              {renderSelect('Levures', 'yeasts', YEASTS_OPTIONS)}
              {renderSelect('Parasites', 'parasites', PARASITES_OPTIONS, false, isParasitesPos)}
              {renderSelect('Flore digestive', 'digestiveFlora', DIGESTIVE_FLORA_OPTIONS, false, isFloraUnbalanced)}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const CoproConclusionSection: React.FC<CoproExamPanelProps> = ({ coproExam, onChange }) => (
  <div className="bg-white p-5 rounded-xl border border-amber-200 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 pb-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-amber-600" /> Remarques, Germe isolé &amp; Antibiogramme (Coproculture)
      </h4>
      <select
        value=""
        onChange={(e) => {
          if (e.target.value) onChange('conclusion', e.target.value);
        }}
        className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 outline-none cursor-pointer max-w-xs"
      >
        <option value="">+ Insérer une remarque type…</option>
        {COPRO_CONCLUSION_PRESETS.map((preset, i) => (
          <option key={i} value={preset}>
            {preset.length > 62 ? `${preset.slice(0, 62)}…` : preset}
          </option>
        ))}
      </select>
    </div>

    <div className="space-y-3">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Conclusion / Remarques <span className="text-[10px] font-normal text-slate-400">(modifiable)</span>
        </label>
        <textarea
          rows={2}
          placeholder="Saisir la conclusion ou choisir une remarque type ci-dessus..."
          value={coproExam.conclusion || ''}
          onChange={(e) => onChange('conclusion', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-amber-200 text-xs outline-none focus:ring-2 focus:ring-amber-400 resize-y"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Germe isolé / Antibiogramme
        </label>
        <textarea
          rows={2}
          placeholder="ex : Salmonella sp. — Amoxicilline (R), Ceftriaxone (S), Ciprofloxacine (S), Cotrimoxazole (S)..."
          value={coproExam.antibiogramNotes || ''}
          onChange={(e) => onChange('antibiogramNotes', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-amber-200 text-xs outline-none focus:ring-2 focus:ring-amber-400 resize-y"
        />
      </div>
    </div>
  </div>
);

export default CoproExamPanel;
