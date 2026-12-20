import React, { useState } from 'react';
import { ECBUExam } from '../types';
import { Droplets, ChevronDown, ChevronUp, AlertTriangle, FileText, FlaskConical, Eye, Microscope, Sparkles } from 'lucide-react';

interface EcbuExamPanelProps {
  ecbuExam: ECBUExam;
  onChange: (field: keyof ECBUExam, value: string) => void;
}

const COLLECTION_OPTIONS = ['Externe', 'Hors laboratoire', 'In Situ', 'Laboratoire'];
const ASPECT_OPTIONS = ['Clair', 'Hématique', 'Louche', 'Légèrement trouble', 'Trouble', 'Foncé'];
const COLOR_OPTIONS = ['Hématique', 'Jaune', 'Jaune blanchâtre', 'Jaune citrin', 'Jaune foncé', 'Jaune pâle'];
const SEDIMENT_OPTIONS = ['Absent', 'Faible', 'Peu abondant', 'Moyen', 'Important'];

const PH_OPTIONS = ['5', '5,5', '6', '6,5', '7', '7,5'];
const DIPSTICK_LEVELS = ['Négatif', 'Traces', 'Positif +', 'Positif ++', 'Positif +++'];
const NITRITES_OPTIONS = ['Négatif', 'Positif'];
const PARASITES_OPTIONS = ['Absence', 'Néant', 'Traces', 'Positif'];

const EPITHELIAL_OPTIONS = ['Absence', 'Rares', 'Quelques', 'Assez nombreuses', 'Nombreuses'];
const YEASTS_OPTIONS = ['Absence', 'Rares', 'Quelques bourgeonnantes', 'Présence', 'Nombreuses bourgeonnantes'];
const CRYSTALS_OPTIONS = [
  'Absence',
  "Quelques d'oxalate de calcium",
  "Nombreux d'oxalate de calcium",
  "Quelques d'acide urique",
  "Quelques d'acide urique amorphe",
  "Nombreux cristaux d'urate amorphe",
];
const CYLINDERS_OPTIONS = [
  'Absence',
  '01/10ch',
  'Cylindres cireux',
  'Cylindres hématiques',
  'Cylindres leucocytaires',
];
const TRICHOMONAS_OPTIONS = ['Absence', 'Présence'];
const OTHER_ELEMENTS_SUGGESTIONS = [
  'Absence',
  'Présence',
  "Présence de quelques amas des œufs d'Enterobius vermicularis",
];

const CONCLUSION_PRESETS = [
  "Culture demeurée stérile après 24h d'incubation. Absence de colonisation ou d'infection urinaire.",
  "Culture demeurée stérile après 24h d'incubation. Absence de signes bactériologiques d'infection urinaire.",
  'Bactériurie sans leucocyturie.',
  "A refaire dans les bonnes conditions d'asepsie. Veuillez respecter la phase pré-analytique.",
  "Culture polymorphe, contamination probable au cours du prélèvement. La prescription d'un 2ème ECBU est souhaitable.",
  "Examen cytobactériologique en faveur d'une infection urinaire à Escherichia coli pénicillinase haut niveau.",
];

const TRACKED_FIELDS: (keyof ECBUExam)[] = [
  'collectionPlace', 'aspect', 'color', 'sediment',
  'ph', 'albumin', 'glucose', 'ketones', 'proteins', 'nitrites', 'parasites',
  'leukocytes', 'redBloodCells', 'epithelialCells', 'yeasts', 'crystals', 'cylinders', 'trichomonas', 'otherElements',
];

const EcbuExamPanel: React.FC<EcbuExamPanelProps> = ({ ecbuExam, onChange }) => {
  const [showMoreSections, setShowMoreSections] = useState(true);

  const filledCount = TRACKED_FIELDS.filter(k => Boolean(ecbuExam[k] && String(ecbuExam[k]).trim() !== '')).length;

  const isNitritesPos = ecbuExam.nitrites === 'Positif';
  const isTrichomonasPos = ecbuExam.trichomonas === 'Présence';

  const renderSelect = (
    label: string,
    field: keyof ECBUExam,
    options: string[],
    optional = false,
    highlight = false,
  ) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
        <span>{label}</span>
        {optional && <span className="text-[10px] font-normal text-slate-400">(fac.)</span>}
      </label>
      <select
        value={ecbuExam[field] || ''}
        onChange={(e) => onChange(field, e.target.value)}
        className={`p-1.5 rounded-lg border text-xs bg-white outline-none focus:ring-2 focus:ring-yellow-400 transition-colors ${
          highlight ? 'border-rose-300 bg-rose-50 text-rose-900 font-semibold' : 'border-yellow-200 text-slate-800'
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
    <div className="bg-yellow-50/90 p-5 rounded-xl border border-yellow-200 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-yellow-200">
        <div className="flex items-center gap-2 flex-wrap">
          <Droplets className="w-5 h-5 text-yellow-700" />
          <h3 className="font-bold text-yellow-900">Fiche de Paillasse — ECBU</h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-yellow-800 border border-yellow-300">
            {filledCount} / {TRACKED_FIELDS.length} renseignés
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/assets/aistudio/Fiche_Paillasse_ECBU_674a572d.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-yellow-800 border border-yellow-300 hover:bg-yellow-100 transition-colors"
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
      {(isNitritesPos || isTrichomonasPos) && (
        <div className="space-y-1.5">
          {isNitritesPos && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>Nitrites positifs : fortement évocateur d'entérobactérie (bactérie nitrate réductase +).</span>
            </div>
          )}
          {isTrichomonasPos && (
            <div className="flex items-center gap-2 text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 rounded-lg px-3 py-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>Présence de <em>Trichomonas vaginalis</em> détectée à l'examen cytologique.</span>
            </div>
          )}
        </div>
      )}

      {/* Traitement (en tête de fiche PDF) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-white p-3 rounded-lg border border-yellow-200">
        <label className="text-xs font-bold uppercase tracking-wider text-yellow-800 whitespace-nowrap">
          Traitement en cours :
        </label>
        <input
          type="text"
          placeholder="ex : Aucun / Amoxicilline / Fosfomycine / Nitrofurantoïne..."
          value={ecbuExam.treatment || ''}
          onChange={(e) => onChange('treatment', e.target.value)}
          className="flex-1 p-1.5 rounded-lg border border-yellow-200 text-xs outline-none focus:ring-2 focus:ring-yellow-400"
        />
      </div>

      {/* 1. EXAMEN MACROSCOPIQUE */}
      <div className="bg-white p-4 rounded-xl border border-yellow-200/90 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-yellow-800 flex items-center gap-1.5 border-b border-yellow-100 pb-1.5">
          <Eye className="w-3.5 h-3.5" /> Examen Macroscopique
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {renderSelect('Recueil', 'collectionPlace', COLLECTION_OPTIONS)}
          {renderSelect('Aspect', 'aspect', ASPECT_OPTIONS)}
          {renderSelect('Couleur', 'color', COLOR_OPTIONS)}
          {renderSelect('Culot', 'sediment', SEDIMENT_OPTIONS, true)}
        </div>
      </div>

      {showMoreSections && (
        <>
          {/* 2. EXAMEN CHIMIQUE */}
          <div className="bg-white p-4 rounded-xl border border-yellow-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-yellow-800 flex items-center gap-1.5 border-b border-yellow-100 pb-1.5">
              <FlaskConical className="w-3.5 h-3.5" /> Examen Chimique (Bandelette urinaire)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {renderSelect('pH', 'ph', PH_OPTIONS)}
              {renderSelect('Albumine', 'albumin', DIPSTICK_LEVELS, true)}
              {renderSelect('Glucose', 'glucose', DIPSTICK_LEVELS)}
              {renderSelect('Corps cétoniques', 'ketones', DIPSTICK_LEVELS, true)}
              {renderSelect('Protéines', 'proteins', DIPSTICK_LEVELS)}
              {renderSelect('Nitrites', 'nitrites', NITRITES_OPTIONS, true, isNitritesPos)}
              {renderSelect('Éléments parasitaires', 'parasites', PARASITES_OPTIONS, true)}
            </div>
          </div>

          {/* 3. EXAMEN CYTOLOGIQUE */}
          <div className="bg-white p-4 rounded-xl border border-yellow-200/90 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-yellow-800 flex items-center gap-1.5 border-b border-yellow-100 pb-1.5">
              <Microscope className="w-3.5 h-3.5" /> Examen Cytologique
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between gap-1">
                  <span>Leucocytes <span className="text-[10px] font-normal text-slate-400">(fac.)</span></span>
                  <span className="text-[10px] font-normal text-slate-400">N: &lt;10 /mm³</span>
                </label>
                <input
                  type="text"
                  placeholder="ex : 10000 ou >10⁴"
                  value={ecbuExam.leukocytes}
                  onChange={(e) => onChange('leukocytes', e.target.value)}
                  className="p-1.5 rounded-lg border border-yellow-300 text-xs outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between gap-1">
                  <span>Hématies</span>
                  <span className="text-[10px] font-normal text-slate-400">N: &lt;1 / &lt;15 /mm³</span>
                </label>
                <input
                  type="text"
                  placeholder="ex : 5000"
                  value={ecbuExam.redBloodCells}
                  onChange={(e) => onChange('redBloodCells', e.target.value)}
                  className="p-1.5 rounded-lg border border-yellow-300 text-xs outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {renderSelect('Cellules épithéliales', 'epithelialCells', EPITHELIAL_OPTIONS)}
              {renderSelect('Levures', 'yeasts', YEASTS_OPTIONS)}
              {renderSelect('Cristaux', 'crystals', CRYSTALS_OPTIONS)}
              {renderSelect('Cylindres', 'cylinders', CYLINDERS_OPTIONS)}
              {renderSelect('Trichomonas vaginalis', 'trichomonas', TRICHOMONAS_OPTIONS, true, isTrichomonasPos)}

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">
                  Autres <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
                </label>
                <input
                  type="text"
                  list="ecbu-other-elements-list"
                  placeholder="ex : Absence / œufs d'Enterobius..."
                  value={ecbuExam.otherElements || ''}
                  onChange={(e) => onChange('otherElements', e.target.value)}
                  className="p-1.5 rounded-lg border border-yellow-200 text-xs outline-none focus:ring-2 focus:ring-yellow-400"
                />
                <datalist id="ecbu-other-elements-list">
                  {OTHER_ELEMENTS_SUGGESTIONS.map(item => <option key={item} value={item} />)}
                </datalist>
              </div>
            </div>
          </div>

        </>
      )}
    </div>
  );
};

export const EcbuConclusionSection: React.FC<EcbuExamPanelProps> = ({ ecbuExam, onChange }) => (
  <div className="bg-white p-5 rounded-xl border border-yellow-200 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-yellow-100 pb-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-yellow-800 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4" /> Conclusion &amp; Antibiogramme (ECBU)
      </h4>
      <select
        value=""
        onChange={(e) => {
          if (e.target.value) onChange('conclusion', e.target.value);
        }}
        className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-yellow-300 bg-yellow-50 text-yellow-900 outline-none cursor-pointer max-w-xs"
      >
        <option value="">+ Insérer une conclusion type…</option>
        {CONCLUSION_PRESETS.map((preset, i) => (
          <option key={i} value={preset}>{preset.length > 62 ? `${preset.slice(0, 62)}…` : preset}</option>
        ))}
      </select>
    </div>

    <div className="space-y-3">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Conclusion <span className="text-[10px] font-normal text-slate-400">(fac.)</span>
        </label>
        <textarea
          rows={2}
          placeholder="Saisir la conclusion ou choisir une conclusion type ci-dessus..."
          value={ecbuExam.conclusion || ''}
          onChange={(e) => onChange('conclusion', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-yellow-200 text-xs outline-none focus:ring-2 focus:ring-yellow-400 resize-y"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-700">
          Antibiogramme (préciser germe / ATB choisi) &amp; Remarques
        </label>
        <textarea
          rows={2}
          placeholder="ex : E. coli — Fosfomycine (S), Nitrofurantoïne (S), Amoxicilline (R), Cefixime (S)..."
          value={ecbuExam.antibiogramNotes || ''}
          onChange={(e) => onChange('antibiogramNotes', e.target.value)}
          className="w-full p-2.5 rounded-lg border border-yellow-200 text-xs outline-none focus:ring-2 focus:ring-yellow-400 resize-y"
        />
      </div>
    </div>
  </div>
);

export default EcbuExamPanel;
