import React, { useState } from 'react';
import { MycoplasmaAntibiogram, SensitivityStatus } from '../types';
import { MYCOPLASMA_ANTIBIOTICS, DEFAULT_MYCOPLASMA_ANTIBIOGRAM, SENSITIVITY_OPTIONS } from '../utils/vaginalFlora';
import { AlertTriangle, RotateCcw, ShieldCheck, Image as ImageIcon, EyeOff } from 'lucide-react';

interface IclearMycoplasmaKitProps {
  mHominisPos: boolean;
  mHominisHigh: boolean;
  uUrealyticumPos: boolean;
  uUrealyticumHigh: boolean;
  antibiogram?: MycoplasmaAntibiogram;
  onToggleGerm: (germ: 'mHominis' | 'uUrealyticum', field: 'result' | 'titerHigh', value: any) => void;
  onUpdateAtb: (key: keyof MycoplasmaAntibiogram, value: SensitivityStatus) => void;
  onApplyMHominisRN: () => void;
  onReset: () => void;
}

const CYCLE_ORDER: SensitivityStatus[] = ['NT', 'S', 'I', 'R'];

const WellCircle: React.FC<{ color: 'yellow' | 'red' | 'empty'; title?: string; size?: 'sm' | 'md' }> = ({
  color,
  title,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-7 h-7';
  const colorClasses =
    color === 'yellow'
      ? 'bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-500 border-amber-500/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.75),0_1px_2px_rgba(180,83,9,0.3)]'
      : color === 'red'
        ? 'bg-gradient-to-br from-rose-400 via-red-600 to-red-700 border-red-700/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.35),0_1px_2px_rgba(153,27,27,0.4)]'
        : 'bg-slate-100 border-slate-300 border-dashed shadow-inner';

  return (
    <span
      title={title}
      className={`${dim} rounded-full border-2 inline-flex items-center justify-center shrink-0 transition-all duration-150 ${colorClasses}`}
    >
      {color !== 'empty' && (
        <span className={`${size === 'sm' ? 'w-1 h-1' : 'w-2 h-2'} rounded-full bg-white/45 -translate-x-0.5 -translate-y-0.5`} />
      )}
    </span>
  );
};

const getBtnStyle = (value: SensitivityStatus, active: boolean) => {
  if (!active) return 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50';
  switch (value) {
    case 'S': return 'bg-amber-400 text-amber-950 border-amber-500 shadow-xs';
    case 'I': return 'bg-orange-500 text-white border-orange-600 shadow-xs';
    case 'R': return 'bg-red-600 text-white border-red-700 shadow-xs';
    default: return 'bg-slate-600 text-white border-slate-700';
  }
};

const getWellPair = (status: SensitivityStatus): ['yellow' | 'red' | 'empty', 'yellow' | 'red' | 'empty'] => {
  switch (status) {
    case 'S': return ['yellow', 'yellow'];
    case 'I': return ['yellow', 'red'];
    case 'R': return ['red', 'red'];
    default: return ['empty', 'empty'];
  }
};

const IclearMycoplasmaKit: React.FC<IclearMycoplasmaKitProps> = ({
  mHominisPos,
  mHominisHigh,
  uUrealyticumPos,
  uUrealyticumHigh,
  antibiogram,
  onToggleGerm,
  onUpdateAtb,
  onApplyMHominisRN,
  onReset,
}) => {
  const [showRefImage, setShowRefImage] = useState(false);

  const currentAtb: MycoplasmaAntibiogram = {
    ...DEFAULT_MYCOPLASMA_ANTIBIOGRAM,
    ...(antibiogram || {}),
  };

  const testedCount = MYCOPLASMA_ANTIBIOTICS.filter(a => currentAtb[a.key] !== 'NT').length;
  const families: ReadonlyArray<'Cyclines' | 'Macrolides' | 'Fluoroquinolones'> = [
    'Cyclines',
    'Macrolides',
    'Fluoroquinolones',
  ];

  const handleCycle = (key: keyof MycoplasmaAntibiogram) => {
    const curr = currentAtb[key] || 'NT';
    const next = CYCLE_ORDER[(CYCLE_ORDER.indexOf(curr) + 1) % CYCLE_ORDER.length];
    onUpdateAtb(key, next);
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-pink-200 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2 flex-wrap">
          <ShieldCheck className="w-4 h-4 text-pink-600" />
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            ICLEAR — Mycoplasma ID/AST Test Kit
          </h5>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            {testedCount} / {MYCOPLASMA_ANTIBIOTICS.length} renseignés
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowRefImage(prev => !prev)}
            className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors cursor-pointer"
          >
            {showRefImage ? <EyeOff className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
            {showRefImage ? 'Masquer photo' : 'Photo du kit'}
          </button>
          {mHominisPos && (
            <button
              type="button"
              onClick={onApplyMHominisRN}
              className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
              title="Marquer ERY, ROX, AZI, CLA en Résistant (résistance naturelle M. hominis)"
            >
              Appliquer RN M. hominis (R)
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            disabled={testedCount === 0}
            className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Réinitialiser
          </button>
        </div>
      </div>

      {/* Optional Reference Photo */}
      {showRefImage && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 overflow-hidden">
          <img
            src="/assets/aistudio/image_6f5541d2.png"
            alt="Galerie ICLEAR Mycoplasma ID/AST Test Kit"
            className="w-full max-h-44 object-contain rounded"
          />
          <p className="text-[10px] text-slate-500 text-center mt-1">
            Référence visuelle de la galerie ICLEAR (C-, C+, Uu/Mh, Uu≥10⁴/Mh≥10⁴ + 12 antibiotiques)
          </p>
        </div>
      )}

      {/* Natural resistance reminder for M. hominis */}
      {mHominisPos && (
        <div className="flex items-start gap-2 text-[11px] bg-amber-50 text-amber-900 border border-amber-200 rounded-lg px-3 py-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            <strong>Résistance naturelle (RN) de <em>M. hominis</em> :</strong> naturellement résistant aux macrolides C14/C15 (<strong>ERY</strong>, <strong>ROX</strong>, <strong>AZI</strong>, <strong>CLA</strong>). La <strong>Josamycine (JOS, C16)</strong> et les cyclines (<strong>TET</strong>, <strong>DOX</strong>, <strong>MIN</strong>) restent généralement actives.
          </span>
        </div>
      )}

      {/* Realistic Interactive ICLEAR Strip */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
          <span className="font-semibold text-slate-700">
            Galerie interactive — cliquez sur une colonne pour basculer (NT → S → I → R)
          </span>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1"><WellCircle color="yellow" size="sm" /> <strong>S</strong> (Jaune)</span>
            <span className="inline-flex items-center gap-1"><WellCircle color="yellow" size="sm" /><WellCircle color="red" size="sm" /> <strong>I</strong></span>
            <span className="inline-flex items-center gap-1"><WellCircle color="red" size="sm" /> <strong>R</strong> (Rouge)</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex items-stretch gap-1.5 bg-gradient-to-b from-slate-100 to-slate-200/80 border-2 border-slate-300 rounded-2xl p-3 min-w-full shadow-inner">
            {/* Control Wells C- / C+ */}
            <div className="flex flex-col items-center justify-between gap-1 px-1.5">
              <div className="flex flex-col items-center gap-0.5">
                <WellCircle color="yellow" title="Témoin négatif (C-)" />
                <span className="text-[10px] font-bold text-blue-700">C-</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] font-bold text-blue-700">C+</span>
                <WellCircle color="red" title="Témoin positif (C+)" />
              </div>
            </div>

            {/* Blue Separator */}
            <div className="w-0.5 bg-blue-400/70 rounded-full my-1" />

            {/* ID Wells: Uu / Mh */}
            <div className="flex flex-col items-center justify-between gap-1 px-1">
              <button
                type="button"
                onClick={() => onToggleGerm('uUrealyticum', 'result', uUrealyticumPos ? 'Negative' : 'Positive')}
                className="flex flex-col items-center gap-0.5 rounded-lg hover:bg-white/60 transition-colors cursor-pointer"
                title="Cliquer pour basculer U. urealyticum (Positif/Négatif)"
              >
                <WellCircle color={uUrealyticumPos ? 'red' : 'yellow'} title={uUrealyticumPos ? 'Uu Positif (Rouge)' : 'Uu Négatif (Jaune)'} />
                <span className="text-[10px] font-bold text-blue-700">Uu</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleGerm('mHominis', 'result', mHominisPos ? 'Negative' : 'Positive')}
                className="flex flex-col items-center gap-0.5 rounded-lg hover:bg-white/60 transition-colors cursor-pointer"
                title="Cliquer pour basculer M. hominis (Positif/Négatif)"
              >
                <span className="text-[10px] font-bold text-blue-700">Mh</span>
                <WellCircle color={mHominisPos ? 'red' : 'yellow'} title={mHominisPos ? 'Mh Positif (Rouge)' : 'Mh Négatif (Jaune)'} />
              </button>
            </div>

            {/* Titer Wells: Uu≥10⁴ / Mh≥10⁴ */}
            <div className="flex flex-col items-center justify-between gap-1 px-1">
              <button
                type="button"
                onClick={() => onToggleGerm('uUrealyticum', 'titerHigh', !uUrealyticumHigh)}
                disabled={!uUrealyticumPos}
                className="flex flex-col items-center gap-0.5 rounded-lg hover:bg-white/60 disabled:opacity-70 transition-colors cursor-pointer"
                title="U. urealyticum ≥ 10⁴ CFU/mL"
              >
                <WellCircle color={uUrealyticumPos && uUrealyticumHigh ? 'red' : 'yellow'} />
                <span className="text-[9px] font-bold text-blue-700 whitespace-nowrap">Uu≥10⁴</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleGerm('mHominis', 'titerHigh', !mHominisHigh)}
                disabled={!mHominisPos}
                className="flex flex-col items-center gap-0.5 rounded-lg hover:bg-white/60 disabled:opacity-70 transition-colors cursor-pointer"
                title="M. hominis ≥ 10⁴ CFU/mL"
              >
                <span className="text-[9px] font-bold text-blue-700 whitespace-nowrap">Mh≥10⁴</span>
                <WellCircle color={mHominisPos && mHominisHigh ? 'red' : 'yellow'} />
              </button>
            </div>

            {/* Blue Separator */}
            <div className="w-0.5 bg-blue-400/70 rounded-full my-1" />

            {/* 12 Antibiotic Columns in exact ICLEAR order */}
            <div className="flex flex-1 justify-between gap-1">
              {MYCOPLASMA_ANTIBIOTICS.map(med => {
                const status = currentAtb[med.key];
                const [topColor, botColor] = getWellPair(status);
                const showRn = Boolean(med.naturalResistanceMHominis && mHominisPos);
                const statusBadgeColor =
                  status === 'S'
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : status === 'I'
                      ? 'bg-orange-100 text-orange-900 border-orange-300'
                      : status === 'R'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : 'bg-white/70 text-slate-400 border-slate-300';

                return (
                  <button
                    key={med.key}
                    type="button"
                    onClick={() => handleCycle(med.key)}
                    title={`${med.label} (${med.shortCode}) — ${status === 'NT' ? 'Non testé' : status === 'S' ? 'Sensible (Jaune/Jaune)' : status === 'I' ? 'Intermédiaire (Jaune/Rouge)' : 'Résistant (Rouge/Rouge)'}. Cliquer pour changer.`}
                    className={`flex flex-col items-center justify-between gap-1 px-1 py-1 rounded-xl border transition-all cursor-pointer min-w-[42px] ${
                      status !== 'NT' ? 'bg-white/80 border-slate-300 shadow-xs' : 'bg-transparent border-transparent hover:bg-white/50 hover:border-slate-300'
                    }`}
                  >
                    <WellCircle color={topColor} />
                    <span className="text-[10px] font-extrabold text-blue-700 leading-none tracking-tight flex items-center gap-0.5">
                      {med.shortCode}
                      {showRn && <span className="w-1.5 h-1.5 rounded-full bg-rose-600" title="Résistance naturelle M. hominis" />}
                    </span>
                    <WellCircle color={botColor} />
                    <span className={`text-[9px] font-bold px-1 py-0.2 rounded border leading-tight ${statusBadgeColor}`}>
                      {status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Family Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {families.map(family => {
          const meds = MYCOPLASMA_ANTIBIOTICS.filter(a => a.family === family);
          return (
            <div key={family} className="bg-slate-50/70 rounded-lg border border-slate-200 p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1 flex items-center justify-between">
                <span>{family}</span>
                <span className="text-[9px] font-mono text-slate-400">{meds.length} ATB</span>
              </div>
              <div className="space-y-2">
                {meds.map(med => {
                  const val = currentAtb[med.key];
                  const showRnBadge = Boolean(med.naturalResistanceMHominis && mHominisPos);
                  return (
                    <div key={med.key} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          {med.label}
                          <span className="text-[9px] font-mono font-bold text-blue-700">({med.shortCode})</span>
                        </span>
                        {showRnBadge && (
                          <span
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200"
                            title="Résistance naturelle chez Mycoplasma hominis"
                          >
                            RN
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {SENSITIVITY_OPTIONS.map(opt => (
                          <button
                            key={opt.value}
                            type="button"
                            title={opt.title}
                            onClick={() => onUpdateAtb(med.key, opt.value)}
                            className={`py-1 text-[10px] font-bold rounded border transition-all cursor-pointer ${getBtnStyle(opt.value, val === opt.value)}`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default IclearMycoplasmaKit;
