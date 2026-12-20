import React, { useState } from 'react';
import { LcrExam } from '../types';
import {
  Brain,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Eye,
  Microscope,
  FlaskConical,
  Sparkles,
  Activity,
} from 'lucide-react';

interface LcrExamPanelProps {
  lcrExam: LcrExam;
  onChange: (field: keyof LcrExam, value: string) => void;
}

const ASPECT_OPTIONS = ['Clair', 'Clair "Eau de roche"', 'Louche', 'Trouble'];

const GRAM_ASPECT_PRESETS = [
  'Frottis légèrement inflammatoire',
  'Frottis non inflammatoire',
  'Frottis inflammatoire à prédominance de polynucléaires',
  'Frottis inflammatoire à prédominance lymphocytaire',
];

const LCR170_PRESETS = [
  'Absence de germes visibles',
  'Diplocoques Gram positif (S. pneumoniae suspecté)',
  'Diplocoques Gram négatif (N. meningitidis suspecté)',
  'Coccobacilles Gram négatif (H. influenzae suspecté)',
  'Bacilles Gram positif (L. monocytogenes suspecté)',
];

const RESULT_PRESETS = [
  "Stérile après 48 h d'incubation à 37 °C",
  'En cours…',
  'Culture positive — identification et antibiogramme en cours',
];

const CONCLUSION_PRESETS = [
  "LCR d'aspect normal, cytologie et chimie normales, culture stérile après 48 h d'incubation à 37 °C.",
  'Profil cytologique et biochimique en faveur d’une méningite bactérienne aiguë.',
  'Profil en faveur d’une méningite lymphocytaire (virale, tuberculeuse ou listérienne à discuter).',
  'À corréler aux données cliniques, biologiques (glycémie) et thérapeutiques.',
];

const TRACKED_FIELDS: (keyof LcrExam)[] = [
  'aspect',
  'leukocytes',
  'neutrophilsPct',
  'lymphocytesPct',
  'monocytesPct',
  'redBloodCells',
  'glucose',
  'proteins',
  'chloride',
  'gramAspect',
  'gramLcr170',
];

const parseNum = (v?: string): number => {
  if (!v) return NaN;
  return parseFloat(v.replace(/\s+/g, '').replace(',', '.'));
};

const LcrExamPanel: React.FC<LcrExamPanelProps> = ({ lcrExam, onChange }) => {
  const [showMoreSections, setShowMoreSections] = useState(true);

  const filledCount = TRACKED_FIELDS.filter(
    k => Boolean(lcrExam[k] && String(lcrExam[k]).trim() !== '')
  ).length;

  const isTurbid = lcrExam.aspect === 'Louche' || lcrExam.aspect === 'Trouble';
  const leukNum = parseNum(lcrExam.leukocytes);
  const pnnNum = parseNum(lcrExam.neutrophilsPct);
  const lymphNum = parseNum(lcrExam.lymphocytesPct);
  const gluNum = parseNum(lcrExam.glucose);
  const protNum = parseNum(lcrExam.proteins);
  const clNum = parseNum(lcrExam.chloride);

  const isPleocytosis = !Number.isNaN(leukNum) && leukNum >= 10;
  const isPnnAlert = isPleocytosis && !Number.isNaN(pnnNum) && pnnNum >= 50;
  const isLymphAlert = isPleocytosis && !Number.isNaN(lymphNum) && lymphNum >= 50;
  const isHypoglyco = !Number.isNaN(gluNum) && gluNum < 0.4;
  const isHyperprot = !Number.isNaN(protNum) && protNum > 0.45;
  const isHypochl = !Number.isNaN(clNum) && clNum < 115;

  return (
    <div className="bg-indigo-50/80 p-5 rounded-xl border border-indigo-200 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200">
        <div className="flex items-center gap-2 flex-wrap">
          <Brain className="w-5 h-5 text-indigo-700" />
          <h3 className="font-bold text-indigo-950">
            Fiche de Paillasse — LCR (Liquide Céphalo-Rachidien)
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-indigo-800 border border-indigo-300">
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
      {(isTurbid || isPnnAlert || isLymphAlert || isHypoglyco || isHyperprot || isHypochl) && (
        <div className="space-y-1.5">
          {(isTurbid || isPnnAlert) && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>
                URGENCE LCR : {isTurbid ? `aspect ${lcrExam.aspect?.toLowerCase()}` : ''}
                {isTurbid && isPnnAlert ? ' et ' : ''}
                {isPnnAlert ? `pléiocytose à prédominance PNN (${lcrExam.leukocytes}/mm³, ${lcrExam.neutrophilsPct} %)` : ''}
                {' — forte suspicion de méningite bactérienne aiguë.'}
              </span>
            </div>
          )}
          {isLymphAlert && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>
                Pléiocytose lymphocytaire ({lcrExam.leukocytes}/mm³, {lcrExam.lymphocytesPct} %) : évoquer une méningite virale, tuberculeuse (si hypoglycorachie/hypochlorurorachie) ou listérienne.
              </span>
            </div>
          )}
          {(isHypoglyco || isHyperprot || isHypochl) && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-indigo-100 text-indigo-950 border border-indigo-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-indigo-700" />
              <span>
                Anomalies chimiques :{' '}
                {[
                  isHypoglyco ? `hypoglycorachie (${lcrExam.glucose} g/L)` : '',
                  isHyperprot ? `hyperprotéinorachie (${lcrExam.proteins} g/L)` : '',
                  isHypochl ? `hypochlorurorachie (${lcrExam.chloride} mmol/L)` : '',
                ]
                  .filter(Boolean)
                  .join(' • ')}.
              </span>
            </div>
          )}
        </div>
      )}

      {/* 1. EXAMEN MACROSCOPIQUE */}
      <div className="bg-white p-4 rounded-xl border border-indigo-200/90 space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5 border-b border-indigo-100 pb-1.5">
          <Eye className="w-3.5 h-3.5" /> Aspect Macroscopique
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {ASPECT_OPTIONS.map(opt => {
            const active = lcrExam.aspect === opt;
            const alertStyle = opt === 'Louche' || opt === 'Trouble';
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onChange('aspect', opt)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-left ${
                  active
                    ? alertStyle
                      ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                      : 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. CYTOLOGIE */}
      <div className="bg-white p-4 rounded-xl border border-indigo-200/90 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5 border-b border-indigo-100 pb-1.5">
          <Microscope className="w-3.5 h-3.5" /> Cytologie
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Leucocytes', field: 'leukocytes' as const, unit: '/mm³', ph: 'ex : 120' },
            { label: 'Polynucléaires', field: 'neutrophilsPct' as const, unit: '%', ph: 'ex : 80' },
            { label: 'Lymphocytes', field: 'lymphocytesPct' as const, unit: '%', ph: 'ex : 15' },
            { label: 'Monocytes', field: 'monocytesPct' as const, unit: '%', ph: 'ex : 5' },
            { label: 'Hématies', field: 'redBloodCells' as const, unit: '/mm³', ph: 'ex : 2' },
          ].map(item => (
            <div key={item.field} className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-700">{item.label}</label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={item.ph}
                  value={lcrExam[item.field] || ''}
                  onChange={(e) => onChange(item.field, e.target.value)}
                  className="w-full p-1.5 pr-11 rounded-lg border border-indigo-200 text-xs outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                  {item.unit}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showMoreSections && (
        <>
          {/* 3. CHIMIE */}
          <div className="bg-white p-4 rounded-xl border border-indigo-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5 border-b border-indigo-100 pb-1.5">
              <Activity className="w-3.5 h-3.5" /> Chimie du LCR
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Glucose (glycorachie)</label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="ex : 0,60"
                    value={lcrExam.glucose || ''}
                    onChange={(e) => onChange('glucose', e.target.value)}
                    className={`w-full p-1.5 pr-8 rounded-lg border text-xs outline-none focus:ring-2 focus:ring-indigo-400 ${
                      isHypoglyco ? 'border-rose-300 bg-rose-50 font-semibold' : 'border-indigo-200'
                    }`}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">g/L</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Protéines (protéinorachie)</label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="ex : 0,35"
                    value={lcrExam.proteins || ''}
                    onChange={(e) => onChange('proteins', e.target.value)}
                    className={`w-full p-1.5 pr-8 rounded-lg border text-xs outline-none focus:ring-2 focus:ring-indigo-400 ${
                      isHyperprot ? 'border-rose-300 bg-rose-50 font-semibold' : 'border-indigo-200'
                    }`}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">g/L</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Chlorure (chlorurorachie)</label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="ex : 122"
                    value={lcrExam.chloride || ''}
                    onChange={(e) => onChange('chloride', e.target.value)}
                    className={`w-full p-1.5 pr-14 rounded-lg border text-xs outline-none focus:ring-2 focus:ring-indigo-400 ${
                      isHypochl ? 'border-rose-300 bg-rose-50 font-semibold' : 'border-indigo-200'
                    }`}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">mmol/L</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Ligne Interprétations</label>
                <input
                  type="text"
                  placeholder="ex : Hypoglycorachie (rapport < 0,5)…"
                  value={lcrExam.glucoseInterpretation || ''}
                  onChange={(e) => onChange('glucoseInterpretation', e.target.value)}
                  className="p-1.5 rounded-lg border border-indigo-200 text-xs outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>
          </div>

          {/* 4. COLORATION DE GRAM DIRECTE */}
          <div className="bg-white p-4 rounded-xl border border-indigo-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5 border-b border-indigo-100 pb-1.5">
              <FlaskConical className="w-3.5 h-3.5" /> Bactériologie — Coloration de Gram (Directe)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700">Coloration de Gram</label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) onChange('gramAspect', e.target.value);
                    }}
                    className="text-[10px] font-medium px-2 py-0.5 rounded border border-indigo-200 bg-indigo-50 text-indigo-900 outline-none cursor-pointer max-w-[180px]"
                  >
                    <option value="">+ Choix rapide…</option>
                    {GRAM_ASPECT_PRESETS.map(p => (
                      <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="ex : Frottis légèrement inflammatoire / Frottis non inflammatoire..."
                  value={lcrExam.gramAspect || ''}
                  onChange={(e) => onChange('gramAspect', e.target.value)}
                  className="w-full p-2 rounded-lg border border-indigo-200 text-xs outline-none focus:ring-2 focus:ring-indigo-400 resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Germes observés
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) onChange('gramLcr170', e.target.value);
                    }}
                    className="text-[10px] font-medium px-2 py-0.5 rounded border border-indigo-200 bg-indigo-50 text-indigo-900 outline-none cursor-pointer max-w-[180px]"
                  >
                    <option value="">+ Choix rapide…</option>
                    {LCR170_PRESETS.map(p => (
                      <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="ex : Absence de germes visibles / Diplocoques Gram+ ou Gram-..."
                  value={lcrExam.gramLcr170 || ''}
                  onChange={(e) => onChange('gramLcr170', e.target.value)}
                  className="w-full p-2 rounded-lg border border-indigo-200 text-xs outline-none focus:ring-2 focus:ring-indigo-400 resize-y"
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const LcrConclusionSection: React.FC<LcrExamPanelProps> = ({ lcrExam, onChange }) => (
  <div className="bg-white p-5 rounded-xl border border-indigo-200 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-indigo-600" /> Conclusion &amp; Antibiogramme (LCR)
      </h4>
      <select
        value=""
        onChange={(e) => {
          if (e.target.value) onChange('conclusion', e.target.value);
        }}
        className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-indigo-300 bg-indigo-50 text-indigo-900 outline-none cursor-pointer max-w-xs"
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
        <label className="text-xs font-semibold text-slate-700">Résultat culture</label>
        <input
          type="text"
          list="lcr-result-list"
          placeholder="ex : Stérile après 48 h d'incubation à 37 °C / En cours…"
          value={lcrExam.result || ''}
          onChange={(e) => onChange('result', e.target.value)}
          className="p-2 rounded-lg border border-indigo-200 text-xs outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <datalist id="lcr-result-list">
          {RESULT_PRESETS.map(item => <option key={item} value={item} />)}
        </datalist>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Conclusion <span className="text-[10px] font-normal text-slate-400">(modifiable)</span>
        </label>
        <textarea
          rows={2}
          placeholder="Saisir la conclusion ou choisir une conclusion type ci-dessus..."
          value={lcrExam.conclusion || ''}
          onChange={(e) => onChange('conclusion', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-indigo-200 text-xs outline-none focus:ring-2 focus:ring-indigo-400 resize-y"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Remarques / Germe isolé / Antibiogramme
        </label>
        <textarea
          rows={2}
          placeholder="ex : Neisseria meningitidis — Ceftriaxone (S), Pénicilline G (S), Rifampicine (S)..."
          value={lcrExam.antibiogramNotes || ''}
          onChange={(e) => onChange('antibiogramNotes', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-indigo-200 text-xs outline-none focus:ring-2 focus:ring-indigo-400 resize-y"
        />
      </div>
    </div>
  </div>
);

export default LcrExamPanel;
