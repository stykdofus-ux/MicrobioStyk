import React, { useState } from 'react';
import { HemocultureExam } from '../types';
import {
  Droplet,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Eye,
  Microscope,
  FlaskConical,
  Sparkles,
} from 'lucide-react';

interface HemocultureExamPanelProps {
  hemocultureExam: HemocultureExam;
  onChange: (field: keyof HemocultureExam, value: string) => void;
}

const ASPECT_OPTIONS = ['Limpide', 'Trouble'];
const TURBIDITY_OPTIONS = ['Absence', 'Normale', 'Présence'];
const PRESENCE_OPTIONS = ['Absence', 'Présence'];
const FRESH_OPTIONS = ['Absence', 'Néant', 'Présence'];

const HEMOC140_PRESETS = [
  'Frottis non inflammatoire',
  'Frottis assez inflammatoire',
  'Frottis inflammatoire à prédominance de polynucléaires',
];

const HEMOC150_PRESETS = [
  'Absence de germes visibles',
  'Cocci Gram positif groupés en amas',
  'Cocci Gram positif en chaînettes / diplocoques',
  'Bacilles Gram négatif',
  'Levures bourgeonnantes',
];

const RESULT_PRESETS = [
  "Culture NÉGATIVE après 7 jours d'incubation à 37 °C",
  'Culture POSITIVE — subculture et antibiogramme en cours',
  'Culture en cours d’incubation à 37 °C',
];

const HEMOC170_PRESETS = [
  'Résultat à corréler aux données cliniques et thérapeutiques',
  'Contamination probable à confronter à une deuxième paire d’hémocultures',
  'Bactériémie confirmée — avis clinique urgent recommandé',
];

const TRACKED_FIELDS: (keyof HemocultureExam)[] = [
  'aspect',
  'turbidity',
  'hemolysis',
  'coagulum',
  'leukocytes',
  'germs',
  'otherElements',
  'gramHemoc140',
  'gramHemoc150',
];

const HemocultureExamPanel: React.FC<HemocultureExamPanelProps> = ({ hemocultureExam, onChange }) => {
  const [showMoreSections, setShowMoreSections] = useState(true);

  const filledCount = TRACKED_FIELDS.filter(
    k => Boolean(hemocultureExam[k] && String(hemocultureExam[k]).trim() !== '')
  ).length;

  const isMacroPositive =
    hemocultureExam.aspect === 'Trouble' ||
    hemocultureExam.turbidity === 'Présence' ||
    hemocultureExam.hemolysis === 'Présence' ||
    hemocultureExam.coagulum === 'Présence';

  const isGermsPresent = hemocultureExam.germs === 'Présence';

  const renderSelect = (
    label: string,
    field: keyof HemocultureExam,
    options: string[],
    highlight = false
  ) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-700">{label}</label>
      <select
        value={hemocultureExam[field] || ''}
        onChange={(e) => onChange(field, e.target.value)}
        className={`p-1.5 rounded-lg border text-xs bg-white outline-none focus:ring-2 focus:ring-red-400 transition-colors ${
          highlight
            ? 'border-rose-400 bg-rose-50 text-rose-900 font-semibold'
            : 'border-red-200 text-slate-800'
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
    <div className="bg-red-50/70 p-5 rounded-xl border border-red-200 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-red-200">
        <div className="flex items-center gap-2 flex-wrap">
          <Droplet className="w-5 h-5 text-red-600" />
          <h3 className="font-bold text-red-900">
            Fiche de Paillasse — Hémoculture (Aérobie–Anaérobie)
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-red-800 border border-red-300">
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
      {(isMacroPositive || isGermsPresent) && (
        <div className="space-y-1.5">
          {isGermsPresent && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>
                Urgence bactériologie : présence de germes à l&apos;état frais — réaliser une coloration de Gram immédiate, ensemencer en subculture et alerter le clinicien.
              </span>
            </div>
          )}
          {isMacroPositive && !isGermsPresent && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>
                Signes macroscopiques de positivité (flacon trouble, turbidité, hémolyse ou coagulum) : effectuer un examen direct, un Gram et un repiquage sur milieux enrichis.
              </span>
            </div>
          )}
        </div>
      )}

      {/* 1. EXAMEN MACROSCOPIQUE */}
      <div className="bg-white p-4 rounded-xl border border-red-200/90 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-1.5 border-b border-red-100 pb-1.5">
          <Eye className="w-3.5 h-3.5" /> Examen Macroscopique
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {renderSelect('Aspect', 'aspect', ASPECT_OPTIONS, hemocultureExam.aspect === 'Trouble')}
          {renderSelect('Turbidité', 'turbidity', TURBIDITY_OPTIONS, hemocultureExam.turbidity === 'Présence')}
          {renderSelect('Hémolyse', 'hemolysis', PRESENCE_OPTIONS, hemocultureExam.hemolysis === 'Présence')}
          {renderSelect('Coagulum', 'coagulum', PRESENCE_OPTIONS, hemocultureExam.coagulum === 'Présence')}
        </div>
      </div>

      {showMoreSections && (
        <>
          {/* 2. EXAMEN MICROSCOPIQUE — ÉTAT FRAIS */}
          <div className="bg-white p-4 rounded-xl border border-red-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-1.5 border-b border-red-100 pb-1.5">
              <Microscope className="w-3.5 h-3.5" /> Examen Microscopique — État Frais
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {renderSelect('Leucocytes', 'leukocytes', FRESH_OPTIONS, hemocultureExam.leukocytes === 'Présence')}
              {renderSelect('Germes', 'germs', FRESH_OPTIONS, isGermsPresent)}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">
                  Autres <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
                </label>
                <input
                  type="text"
                  list="hemoc-other-list"
                  placeholder="Absence / Néant / Présence…"
                  value={hemocultureExam.otherElements || ''}
                  onChange={(e) => onChange('otherElements', e.target.value)}
                  className="p-1.5 rounded-lg border border-red-200 text-xs outline-none focus:ring-2 focus:ring-red-400"
                />
                <datalist id="hemoc-other-list">
                  {FRESH_OPTIONS.map(opt => <option key={opt} value={opt} />)}
                </datalist>
              </div>
            </div>
          </div>

          {/* 3. COLORATION DE GRAM DIRECTE */}
          <div className="bg-white p-4 rounded-xl border border-red-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-1.5 border-b border-red-100 pb-1.5">
              <FlaskConical className="w-3.5 h-3.5" /> Coloration de Gram (Directe)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Aspect du frottis
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) onChange('gramHemoc140', e.target.value);
                    }}
                    className="text-[10px] font-medium px-2 py-0.5 rounded border border-red-200 bg-red-50 text-red-900 outline-none cursor-pointer max-w-[180px]"
                  >
                    <option value="">+ Choix rapide…</option>
                    {HEMOC140_PRESETS.map(p => (
                      <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="ex : Frottis non inflammatoire..."
                  value={hemocultureExam.gramHemoc140 || ''}
                  onChange={(e) => onChange('gramHemoc140', e.target.value)}
                  className="w-full p-2 rounded-lg border border-red-200 text-xs outline-none focus:ring-2 focus:ring-red-400 resize-y"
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
                      if (e.target.value) onChange('gramHemoc150', e.target.value);
                    }}
                    className="text-[10px] font-medium px-2 py-0.5 rounded border border-red-200 bg-red-50 text-red-900 outline-none cursor-pointer max-w-[180px]"
                  >
                    <option value="">+ Choix rapide…</option>
                    {HEMOC150_PRESETS.map(p => (
                      <option key={p} value={p}>{p.length > 42 ? `${p.slice(0, 42)}…` : p}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="ex : Absence de germes visibles / Cocci Gram+ en amas..."
                  value={hemocultureExam.gramHemoc150 || ''}
                  onChange={(e) => onChange('gramHemoc150', e.target.value)}
                  className="w-full p-2 rounded-lg border border-red-200 text-xs outline-none focus:ring-2 focus:ring-red-400 resize-y"
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const HemocultureConclusionSection: React.FC<HemocultureExamPanelProps> = ({ hemocultureExam, onChange }) => (
  <div className="bg-white p-5 rounded-xl border border-red-200 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-100 pb-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-red-600" />
        Conclusion &amp; Antibiogramme (Hémoculture)
      </h4>
      <select
        value=""
        onChange={(e) => {
          if (e.target.value) onChange('result', e.target.value);
        }}
        className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-red-300 bg-red-50 text-red-900 outline-none cursor-pointer max-w-xs"
      >
        <option value="">+ Insérer un résultat type…</option>
        {RESULT_PRESETS.map((preset, i) => (
          <option key={i} value={preset}>
            {preset.length > 62 ? `${preset.slice(0, 62)}…` : preset}
          </option>
        ))}
      </select>
    </div>

    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-700">Résultat</label>
          <input
            type="text"
            list="hemoc-result-list"
            placeholder="ex : Culture NÉGATIVE après 7 jours d'incubation à 37 °C"
            value={hemocultureExam.result || ''}
            onChange={(e) => onChange('result', e.target.value)}
            className="p-2 rounded-lg border border-red-200 text-xs outline-none focus:ring-2 focus:ring-red-400"
          />
          <datalist id="hemoc-result-list">
            {RESULT_PRESETS.map(item => <option key={item} value={item} />)}
          </datalist>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-700">
            Commentaire / Interprétation <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
          </label>
          <input
            type="text"
            list="hemoc-170-list"
            placeholder="ex : Résultat à corréler aux données cliniques et thérapeutiques"
            value={hemocultureExam.hemoc170 || ''}
            onChange={(e) => onChange('hemoc170', e.target.value)}
            className="p-2 rounded-lg border border-red-200 text-xs outline-none focus:ring-2 focus:ring-red-400"
          />
          <datalist id="hemoc-170-list">
            {HEMOC170_PRESETS.map(item => <option key={item} value={item} />)}
          </datalist>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Conclusion <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
        </label>
        <textarea
          rows={2}
          placeholder="Saisir la conclusion clinique..."
          value={hemocultureExam.conclusion || ''}
          onChange={(e) => onChange('conclusion', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-red-200 text-xs outline-none focus:ring-2 focus:ring-red-400 resize-y"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Remarques / Germe isolé / Antibiogramme
        </label>
        <textarea
          rows={2}
          placeholder="ex : Staphylococcus aureus (2/2 flacons) — Céfoxitine (S / MSSA), Gentamicine (S), Vancomycine (S)..."
          value={hemocultureExam.antibiogramNotes || ''}
          onChange={(e) => onChange('antibiogramNotes', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-red-200 text-xs outline-none focus:ring-2 focus:ring-red-400 resize-y"
        />
      </div>
    </div>
  </div>
);

export default HemocultureExamPanel;
