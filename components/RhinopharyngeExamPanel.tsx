import React, { useState } from 'react';
import { RhinopharyngeExam } from '../types';
import {
  Wind,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Microscope,
  FlaskConical,
  Sparkles,
} from 'lucide-react';

interface RhinopharyngeExamPanelProps {
  rhinopharyngeExam: RhinopharyngeExam;
  onChange: (field: keyof RhinopharyngeExam, value: string) => void;
}

const NATURE_OPTIONS = [
  'Bouche',
  'Face interne des joues',
  'Gorge',
  'Langue',
  'Nez',
];

const RBC_EPITHELIAL_OPTIONS = ['Absence', 'Rares', 'Quelques', 'Nombreuses'];
const LEUKOCYTES_OPTIONS = ['Absence', 'Rares', 'Quelques', 'Nombreux'];

const GRAM_ASPECT_PRESETS = [
  'Frottis assez inflammatoire présentant de nombreux polynucléaires',
  'Frottis non inflammatoire',
];

const GRAM_GERMS_PRESETS = [
  'Absence de germes visibles',
  'Présence de cocci Gram positif groupés en chaînettes',
  'Flore oropharyngée polymorphe',
];

const LANCEFIELD_OPTIONS = [
  'Non réalisé / Négatif',
  'Streptocoque β-hémolytique du groupe "A"',
  'Streptocoque β-hémolytique du groupe "B"',
  'Streptocoque β-hémolytique du groupe "C"',
  'Streptocoque β-hémolytique du groupe "G"',
];

const CONCLUSION_PRESETS = [
  'Absence de colonies β-hémolytiques — stérile après 48 h d’incubation à 37 °C.',
  'Présence de colonies β-hémolytiques — Streptocoque β-hémolytique du groupe "A" (S. pyogenes).',
  'Présence de colonies β-hémolytiques — Streptocoque β-hémolytique du groupe "B".',
  'Flore oropharyngée commensale normale.',
];

const TRACKED_FIELDS: (keyof RhinopharyngeExam)[] = [
  'nature',
  'redBloodCells',
  'leukocytes',
  'epithelialCells',
  'gramAspect',
  'gramGerms',
];

const RhinopharyngeExamPanel: React.FC<RhinopharyngeExamPanelProps> = ({
  rhinopharyngeExam,
  onChange,
}) => {
  const [showMoreSections, setShowMoreSections] = useState(true);

  const filledCount = TRACKED_FIELDS.filter(
    k => Boolean(rhinopharyngeExam[k] && String(rhinopharyngeExam[k]).trim() !== '')
  ).length;

  const hasChains = /chaînette|chainette/i.test(rhinopharyngeExam.gramGerms || '');
  const isGroupA = /groupe\s*["']?a["']?/i.test(rhinopharyngeExam.lancefield || '');

  const renderSelect = (
    label: string,
    field: keyof RhinopharyngeExam,
    options: string[],
    highlight = false
  ) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-700">{label}</label>
      <select
        value={rhinopharyngeExam[field] || ''}
        onChange={(e) => onChange(field, e.target.value)}
        className={`p-1.5 rounded-lg border text-xs bg-white outline-none focus:ring-2 focus:ring-violet-400 transition-colors ${
          highlight
            ? 'border-amber-300 bg-amber-50 text-amber-900 font-semibold'
            : 'border-violet-200 text-slate-800'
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
    <div className="bg-violet-50/80 p-5 rounded-xl border border-violet-200 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-violet-200">
        <div className="flex items-center gap-2 flex-wrap">
          <Wind className="w-5 h-5 text-violet-700" />
          <h3 className="font-bold text-violet-950">
            Fiche de Paillasse — Gorge (Prélèvement Rhinopharyngé)
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-violet-800 border border-violet-300">
            {filledCount} / {TRACKED_FIELDS.length} renseignés
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowMoreSections(prev => !prev)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {showMoreSections ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {showMoreSections ? 'Réduire' : 'Tout afficher'}
        </button>
      </div>

      {/* Real-time clinical alerts */}
      {(hasChains || isGroupA) && (
        <div className="space-y-1.5">
          {isGroupA && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>
                Streptocoque β-hémolytique du groupe A (<em>S. pyogenes</em>) identifié : risque de complications post-streptococciques — adapter l&apos;antibiothérapie (tester Bacitracine / macrolides si allergie).
              </span>
            </div>
          )}
          {hasChains && !isGroupA && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>
                Cocci Gram positif en chaînettes : rechercher des colonies β-hémolytiques sur gélose au sang et réaliser le sérogroupage de Lancefield (onglet 3).
              </span>
            </div>
          )}
        </div>
      )}

      {/* Nature du prélèvement */}
      <div className="bg-white p-4 rounded-xl border border-violet-200/90 space-y-2.5">
        <label className="text-xs font-bold uppercase tracking-wider text-violet-800 block">
          Nature du prélèvement
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <select
            value={NATURE_OPTIONS.includes(rhinopharyngeExam.nature || '') ? rhinopharyngeExam.nature : ''}
            onChange={(e) => {
              if (e.target.value) onChange('nature', e.target.value);
            }}
            className="p-2 rounded-lg border border-violet-300 bg-violet-50/50 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
          >
            <option value="">— Choisir la localisation —</option>
            {NATURE_OPTIONS.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Ou préciser (ex : Gorge / amygdale droite, Nez…)"
            value={rhinopharyngeExam.nature || ''}
            onChange={(e) => onChange('nature', e.target.value)}
            className="p-2 rounded-lg border border-violet-200 text-xs outline-none focus:ring-2 focus:ring-violet-400"
          />
        </div>
      </div>

      {/* 1. ÉTAT FRAIS */}
      <div className="bg-white p-4 rounded-xl border border-violet-200/90 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-violet-800 flex items-center gap-1.5 border-b border-violet-100 pb-1.5">
          <Microscope className="w-3.5 h-3.5" /> Bactériologie — État Frais
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {renderSelect('Hématies', 'redBloodCells', RBC_EPITHELIAL_OPTIONS)}
          {renderSelect('Leucocytes', 'leukocytes', LEUKOCYTES_OPTIONS, rhinopharyngeExam.leukocytes === 'Nombreux')}
          {renderSelect('Cellules épithéliales', 'epithelialCells', RBC_EPITHELIAL_OPTIONS)}
        </div>
      </div>

      {showMoreSections && (
        /* 2. COLORATION DE GRAM DIRECTE */
        <div className="bg-white p-4 rounded-xl border border-violet-200/90 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-violet-800 flex items-center gap-1.5 border-b border-violet-100 pb-1.5">
            <FlaskConical className="w-3.5 h-3.5" /> Coloration de Gram (Directe)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">Aspect du frottis</label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) onChange('gramAspect', e.target.value);
                  }}
                  className="text-[10px] font-medium px-2 py-0.5 rounded border border-violet-200 bg-violet-50 text-violet-900 outline-none cursor-pointer max-w-[180px]"
                >
                  <option value="">+ Choix rapide…</option>
                  {GRAM_ASPECT_PRESETS.map(p => (
                    <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="ex : Frottis assez inflammatoire présentant de nombreux polynucléaires..."
                value={rhinopharyngeExam.gramAspect || ''}
                onChange={(e) => onChange('gramAspect', e.target.value)}
                className="w-full p-2 rounded-lg border border-violet-200 text-xs outline-none focus:ring-2 focus:ring-violet-400 resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">Germes observés</label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) onChange('gramGerms', e.target.value);
                  }}
                  className="text-[10px] font-medium px-2 py-0.5 rounded border border-violet-200 bg-violet-50 text-violet-900 outline-none cursor-pointer max-w-[180px]"
                >
                  <option value="">+ Choix rapide…</option>
                  {GRAM_GERMS_PRESETS.map(p => (
                    <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="ex : Absence de germes visibles / Cocci Gram positif groupés en chaînettes..."
                value={rhinopharyngeExam.gramGerms || ''}
                onChange={(e) => onChange('gramGerms', e.target.value)}
                className="w-full p-2 rounded-lg border border-violet-200 text-xs outline-none focus:ring-2 focus:ring-violet-400 resize-y"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const RhinopharyngeConclusionSection: React.FC<RhinopharyngeExamPanelProps> = ({
  rhinopharyngeExam,
  onChange,
}) => (
  <div className="bg-white p-5 rounded-xl border border-violet-200 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 pb-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-violet-800 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-violet-600" />
        Sérogroupage, Conclusion &amp; Antibiogramme (Gorge / Rhinopharyngé)
      </h4>
      <select
        value=""
        onChange={(e) => {
          if (e.target.value) onChange('conclusion', e.target.value);
        }}
        className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-violet-300 bg-violet-50 text-violet-900 outline-none cursor-pointer max-w-xs"
      >
        <option value="">+ Insérer une conclusion type…</option>
        {CONCLUSION_PRESETS.map((preset, i) => (
          <option key={i} value={preset}>
            {preset.length > 62 ? `${preset.slice(0, 62)}…` : preset}
          </option>
        ))}
      </select>
    </div>

    <div className="space-y-3">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Sérogroupage de Lancefield <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
        </label>
        <select
          value={rhinopharyngeExam.lancefield || ''}
          onChange={(e) => onChange('lancefield', e.target.value)}
          className="p-2 rounded-lg border border-violet-200 bg-white text-xs outline-none focus:ring-2 focus:ring-violet-400"
        >
          <option value="">—</option>
          {LANCEFIELD_OPTIONS.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Conclusion <span className="text-[10px] font-normal text-slate-400">(modifiable)</span>
        </label>
        <textarea
          rows={2}
          placeholder="Saisir la conclusion ou choisir une conclusion type ci-dessus..."
          value={rhinopharyngeExam.conclusion || ''}
          onChange={(e) => onChange('conclusion', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-violet-200 text-xs outline-none focus:ring-2 focus:ring-violet-400 resize-y"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Remarques / Germe isolé / Antibiogramme
        </label>
        <textarea
          rows={2}
          placeholder="ex : S. pyogenes (groupe A) — Pénicilline G (S), Amoxicilline (S), Érythromycine (S)..."
          value={rhinopharyngeExam.antibiogramNotes || ''}
          onChange={(e) => onChange('antibiogramNotes', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-violet-200 text-xs outline-none focus:ring-2 focus:ring-violet-400 resize-y"
        />
      </div>
    </div>
  </div>
);

export default RhinopharyngeExamPanel;
