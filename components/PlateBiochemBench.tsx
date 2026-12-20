import React, { useState, useRef, useEffect } from 'react';
import { GramStatus, TestEntry, TestResultValue, TestType } from '../types';
import { TEST_OPTIONS } from '../constants';
import TestTube from './TestTube';
import { Activity, Plus, Wind, FlaskConical } from 'lucide-react';

interface PlateBiochemBenchProps {
  title: string;
  badgeLabel?: string;
  growth?: string;
  smell?: string;
  morphology?: string;
  gramStatus: GramStatus;
  onChangeGram?: (status: GramStatus) => void;
  tests: TestEntry[];
  suggestedTests: TestType[];
  onSetTestResult: (type: TestType, result: TestResultValue) => void;
  onToggleTestDetail: (type: TestType, field: 'gas' | 'h2s' | 'motility') => void;
  accent?: 'teal' | 'slate';
}

const PlateBiochemBench: React.FC<PlateBiochemBenchProps> = ({
  title,
  badgeLabel,
  growth,
  smell,
  morphology,
  gramStatus,
  onChangeGram,
  tests,
  suggestedTests,
  onSetTestResult,
  onToggleTestDetail,
  accent = 'teal',
}) => {
  const [addOpen, setAddOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!addOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAddOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [addOpen]);

  const filledCount = tests.filter(t => t.result !== TestResultValue.PENDING).length;
  const displayedTests = Array.from(new Set([...suggestedTests, ...tests.map(t => t.type)]));
  const borderAccent = accent === 'teal' ? 'border-teal-200' : 'border-slate-200';
  const headerBg = accent === 'teal' ? 'bg-gradient-to-r from-teal-50/80 via-white to-purple-50/40' : 'bg-slate-50';

  return (
    <div className={`bg-white rounded-xl border ${borderAccent} shadow-sm overflow-visible`}>
      {/* Medium Header */}
      <div className={`${headerBg} px-5 py-3.5 border-b border-slate-200 rounded-t-xl flex flex-wrap items-center justify-between gap-3`}>
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {badgeLabel && (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                accent === 'teal'
                  ? 'bg-teal-100 text-teal-800 border-teal-200'
                  : 'bg-slate-200 text-slate-700 border-slate-300'
              }`}>
                {badgeLabel}
              </span>
            )}
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <FlaskConical className={`w-4 h-4 ${accent === 'teal' ? 'text-teal-600' : 'text-slate-500'}`} />
              {title}
            </h3>
            {growth && (
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                growth === 'Heavy' || growth === 'Abondante' || /10[⁵⁶⁷]/.test(growth)
                  ? 'bg-red-100 text-red-700'
                  : growth === 'No Growth' || growth === 'Pas de culture'
                    ? 'bg-slate-100 text-slate-600'
                    : /10[³⁴]/.test(growth)
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-700'
              }`}>
                {growth}
              </span>
            )}
            {smell && smell !== 'Not Recorded' && smell !== 'None / Neutral' && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 flex items-center gap-1">
                <Wind className="w-3 h-3" /> {smell}
              </span>
            )}
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
              {filledCount} test{filledCount > 1 ? 's' : ''} renseigné{filledCount > 1 ? 's' : ''}
            </span>
          </div>
          {morphology && (
            <p className="text-xs text-slate-500 truncate max-w-2xl">{morphology}</p>
          )}
        </div>

        {/* Inline Gram Selector synced with Tab 1 */}
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-[10px] shrink-0">
            G
          </span>
          {onChangeGram ? (
            <select
              value={gramStatus}
              onChange={(e) => onChangeGram(e.target.value as GramStatus)}
              className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border outline-none cursor-pointer transition-colors ${
                gramStatus === GramStatus.UNKNOWN
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-purple-50 text-purple-800 border-purple-300'
              }`}
              title="Coloration de Gram propre à ce milieu de culture"
            >
              {Object.values(GramStatus).map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200">
              {gramStatus}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Suggested Workflow for this medium */}
        <div className="bg-blue-50/80 p-3.5 rounded-xl border border-blue-100">
          <h4 className="font-semibold text-blue-800 text-xs mb-1.5 flex items-center gap-1.5 uppercase tracking-wide">
            <Activity className="w-4 h-4" /> Suite Recommandée — {title}
          </h4>
          <p className="text-xs text-blue-700 mb-2.5">
            Basé sur la coloration de <strong>{gramStatus}</strong> pour ce milieu :
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedTests.length > 0 ? suggestedTests.map(t => (
              <span key={t} className="px-2.5 py-1 bg-white text-blue-700 text-xs font-bold border border-blue-200 rounded-full shadow-xs">
                {t}
              </span>
            )) : (
              <span className="text-xs italic text-blue-600">
                {gramStatus === GramStatus.UNKNOWN
                  ? "Renseignez d'abord la coloration de Gram pour ce milieu de culture."
                  : "Aucun test supplémentaire n'est strictement recommandé par le système pour ce Gram."}
              </span>
            )}
          </div>
        </div>

        {/* Tubes Rack */}
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-4 border-b border-slate-100 pb-1.5">
            Tests de Paillasse (cliquer sur un tube pour changer le résultat)
          </p>
          <div className="flex flex-wrap gap-7 justify-center items-end min-h-[130px]">
            {displayedTests.map(testType => {
              const existingTest = tests.find(t => t.type === testType);
              const currentResult = existingTest ? existingTest.result : TestResultValue.PENDING;
              const gas = existingTest?.gas || false;
              const h2s = existingTest?.h2s || false;
              const motility = existingTest?.motility || false;

              return (
                <div key={testType} className="flex flex-col items-center gap-2">
                  <TestTube
                    type={testType}
                    result={currentResult}
                    gas={gas}
                    h2s={h2s}
                    motility={motility}
                    onClick={() => {
                      const options = TEST_OPTIONS[testType] || [];
                      const currIdx = options.indexOf(currentResult);
                      const nextResult = currIdx === -1 ? options[0] : options[(currIdx + 1) % options.length];
                      onSetTestResult(testType, nextResult);
                    }}
                  />

                  <select
                    className={`text-[10px] ${testType === TestType.YEAST_ID ? 'w-44' : testType === TestType.GERM_TUBE ? 'w-28' : 'w-24'} p-1 border border-slate-200 rounded bg-slate-50 outline-none focus:ring-1 focus:ring-teal-500`}
                    value={currentResult}
                    onChange={(e) => onSetTestResult(testType, e.target.value as TestResultValue)}
                  >
                    <option value={TestResultValue.PENDING}>En attente</option>
                    {TEST_OPTIONS[testType]?.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>

                  {testType === TestType.GERM_TUBE && (
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-center leading-tight">
                      Test de Blastèse (37°C)
                    </span>
                  )}

                  {testType === TestType.YEAST_ID && (
                    <span className="text-[10px] font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full text-center leading-tight">
                      Milieu chromogène (espèce)
                    </span>
                  )}

                  {testType === TestType.KLIGLER && (
                    <div className="flex gap-1 mt-0.5">
                      <button
                        type="button"
                        onClick={() => onToggleTestDetail(testType, 'gas')}
                        title="Cliquer pour basculer : décoché = Gas négatif (-) transmis à l'IA"
                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                          gas ? 'bg-slate-700 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {gas ? 'Gas (+)' : 'Gas (-)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleTestDetail(testType, 'h2s')}
                        title="Cliquer pour basculer : décoché = H₂S négatif (-) transmis à l'IA"
                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                          h2s ? 'bg-black text-white border-black' : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {h2s ? 'H₂S (+)' : 'H₂S (-)'}
                      </button>
                    </div>
                  )}

                  {testType === TestType.MANNITOL && (
                    <div className="flex gap-1 mt-0.5">
                      <button
                        type="button"
                        onClick={() => onToggleTestDetail(testType, 'motility')}
                        title="Cliquer pour basculer : décoché = Mobilité négative (-) transmise à l'IA"
                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                          motility ? 'bg-teal-600 text-white border-teal-700' : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {motility ? 'Mobilité (+)' : 'Mobilité (-)'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Click-based Add Test Menu */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAddOpen(prev => !prev)}
                className="h-24 w-16 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 hover:border-teal-400 hover:text-teal-600 transition-colors cursor-pointer"
                title="Ajouter un test biochimique pour ce milieu"
              >
                <Plus className="w-6 h-6" />
                <span className="text-xs mt-1">Ajouter</span>
              </button>
              {addOpen && (
                <div className="absolute bottom-full mb-2 right-0 sm:left-0 sm:right-auto w-56 max-h-64 overflow-y-auto bg-white shadow-xl rounded-xl border border-slate-200 p-1.5 z-50">
                  {Object.values(TestType).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        onSetTestResult(t as TestType, TestResultValue.PENDING);
                        setAddOpen(false);
                      }}
                      className="block w-full text-left text-xs px-2.5 py-1.5 hover:bg-teal-50 hover:text-teal-800 rounded-lg cursor-pointer transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlateBiochemBench;
