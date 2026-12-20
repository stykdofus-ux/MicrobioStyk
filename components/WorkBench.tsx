import React, { useState, useMemo } from 'react';
import { Sample, GramStatus, TestType, TestResultValue, PlateObservation, TestEntry, SampleType, VaginalExam, ECBUExam, CoproExam, KopExam, PusExam, HemocultureExam, LcrExam, RhinopharyngeExam, SensitivityStatus, MycoplasmaAntibiogram } from '../types';
import { MEDIA_TYPES, TEST_OPTIONS, MINI_GALLERIE, SMELL_OPTIONS, QUANTITY_OPTIONS, FLORA_TYPE_OPTIONS, DEFAULT_VAGINAL_EXAM, DEFAULT_ECBU_EXAM, DEFAULT_COPRO_EXAM, DEFAULT_KOP_EXAM, DEFAULT_PUS_EXAM, DEFAULT_HEMOCULTURE_EXAM, DEFAULT_LCR_EXAM, DEFAULT_RHINOPHARYNGE_EXAM, EXPECTED_BACTERIA, PV_CONCLUSION_PRESETS } from '../constants';
import { analyzeBacteriologyCase, AVAILABLE_MODELS } from '../services/geminiService';
import { evaluateVaginalFlora, MYCOPLASMA_ANTIBIOTICS, DEFAULT_MYCOPLASMA_ANTIBIOGRAM } from '../utils/vaginalFlora';
import IclearMycoplasmaKit from './IclearMycoplasmaKit';
import EcbuExamPanel, { EcbuConclusionSection } from './EcbuExamPanel';
import CoproExamPanel, { CoproConclusionSection } from './CoproExamPanel';
import KopExamPanel, { KopConclusionSection } from './KopExamPanel';
import PusExamPanel, { PusConclusionSection } from './PusExamPanel';
import HemocultureExamPanel, { HemocultureConclusionSection } from './HemocultureExamPanel';
import LcrExamPanel, { LcrConclusionSection } from './LcrExamPanel';
import RhinopharyngeExamPanel, { RhinopharyngeConclusionSection } from './RhinopharyngeExamPanel';
import PlateBiochemBench from './PlateBiochemBench';
import InterpretationGuide from './InterpretationGuide';
import AnalysisMarkdownView from './AnalysisMarkdownView';
import { Plus, Trash2, Microscope, Wand2, ArrowRight, Loader2, Activity, CheckCircle2, Wind, Beaker, Info, X, BookOpen, Pill, Cpu, Zap, Sparkles, AlertTriangle, RefreshCw, ShieldCheck, RotateCcw } from 'lucide-react';

interface WorkBenchProps {
  sample: Sample;
  onUpdateSample: (updated: Sample) => void;
  onPatchSample?: (sampleId: string, patch: Partial<Sample>) => void;
}

const WorkBench: React.FC<WorkBenchProps> = ({ sample, onUpdateSample, onPatchSample }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'plates' | 'guide' | 'biochem' | 'id'>('plates');
  const [showTypeInfo, setShowTypeInfo] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.8-flash');
  const [showMycoAtbAnyway, setShowMycoAtbAnyway] = useState(false);

  // Local state for forms
  const [newPlateMedia, setNewPlateMedia] = useState(MEDIA_TYPES[0]);
  const [newPlateMorph, setNewPlateMorph] = useState('');
  const [newPlateGrowth, setNewPlateGrowth] = useState<PlateObservation['growth']>('Modérée');
  const [newPlateSmell, setNewPlateSmell] = useState(SMELL_OPTIONS[0]);

  const updateGram = (status: GramStatus) => {
    onUpdateSample({ ...sample, gramStatus: status });
  };

  const toggleAntibiotics = () => {
    onUpdateSample({ ...sample, underAntibiotics: !sample.underAntibiotics });
  };

  const updateSampleType = (newType: SampleType) => {
     let updated = { ...sample, type: newType };
     // Initialize specific exam data if missing (deep-clone nested objects)
     if (newType === SampleType.VAGINAL && !updated.vaginalExam) {
       updated.vaginalExam = {
         ...DEFAULT_VAGINAL_EXAM,
         mycoplasma: {
           performed: DEFAULT_VAGINAL_EXAM.mycoplasma.performed,
           mHominis: { ...DEFAULT_VAGINAL_EXAM.mycoplasma.mHominis },
           uUrealyticum: { ...DEFAULT_VAGINAL_EXAM.mycoplasma.uUrealyticum },
           antibiogram: { ...DEFAULT_MYCOPLASMA_ANTIBIOGRAM },
         },
         chlamydiaTrod: {
           performed: false,
           result: 'Negative',
         },
       };
     }
     if (newType === SampleType.ECBU && !updated.ecbuExam) {
       updated.ecbuExam = { ...DEFAULT_ECBU_EXAM };
     }
     if (newType === SampleType.STOOL && !updated.coproExam) {
       updated.coproExam = { ...DEFAULT_COPRO_EXAM };
     }
     if (newType === SampleType.KOP) {
       if (!updated.kopExam) {
         updated.kopExam = { ...DEFAULT_KOP_EXAM };
       }
       if (activeTab === 'biochem') {
         setActiveTab('plates');
       }
     }
     if (newType === SampleType.PUS_FLUID && !updated.pusExam) {
       updated.pusExam = { ...DEFAULT_PUS_EXAM };
     }
     if (newType === SampleType.BLOOD && !updated.hemocultureExam) {
       updated.hemocultureExam = { ...DEFAULT_HEMOCULTURE_EXAM };
     }
     if (newType === SampleType.LCR && !updated.lcrExam) {
       updated.lcrExam = { ...DEFAULT_LCR_EXAM };
     }
     if (newType === SampleType.THROAT && !updated.rhinopharyngeExam) {
       updated.rhinopharyngeExam = { ...DEFAULT_RHINOPHARYNGE_EXAM };
     }
     onUpdateSample(updated);
  };

  const FLORA_FIELDS: ReadonlyArray<keyof VaginalExam> = [
    'doderlein',
    'gardnerella',
    'cocciPos',
    'cocciNeg',
    'gncIntracellular',
    'bgn',
    'bgp',
  ];

  const updateVaginalExam = (field: keyof VaginalExam, value: any) => {
    if (!sample.vaginalExam) return;
    const nextExam: VaginalExam = {
      ...sample.vaginalExam,
      [field]: value,
    };
    if (field === 'floraType') {
      nextExam.floraAuto = false;
    } else if (FLORA_FIELDS.includes(field) && sample.vaginalExam.floraAuto !== false) {
      const analysis = evaluateVaginalFlora(nextExam);
      nextExam.floraType = analysis.floraType;
      nextExam.floraAuto = true;
    }
    onUpdateSample({
      ...sample,
      vaginalExam: nextExam,
    });
  };

  const resetFloraToAuto = () => {
    if (!sample.vaginalExam) return;
    const analysis = evaluateVaginalFlora(sample.vaginalExam);
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        floraType: analysis.floraType,
        floraAuto: true,
      },
    });
  };

  const floraAnalysis = useMemo(() => {
    if (sample.type !== SampleType.VAGINAL || !sample.vaginalExam) return null;
    return evaluateVaginalFlora(sample.vaginalExam);
  }, [sample.type, sample.vaginalExam]);

  const updateECBUExam = (field: keyof ECBUExam, value: string) => {
    if (!sample.ecbuExam) return;
    onUpdateSample({
      ...sample,
      ecbuExam: {
        ...sample.ecbuExam,
        [field]: value
      }
    });
  };

  const updateCoproExam = (field: keyof CoproExam, value: string) => {
    if (!sample.coproExam) return;
    onUpdateSample({
      ...sample,
      coproExam: {
        ...sample.coproExam,
        [field]: value
      }
    });
  };

  const updateKopExam = <K extends keyof KopExam>(field: K, value: KopExam[K]) => {
    if (!sample.kopExam) return;
    onUpdateSample({
      ...sample,
      kopExam: {
        ...sample.kopExam,
        [field]: value
      }
    });
  };

  const updatePusExam = (field: keyof PusExam, value: string) => {
    if (!sample.pusExam) return;
    onUpdateSample({
      ...sample,
      pusExam: {
        ...sample.pusExam,
        [field]: value
      }
    });
  };

  const updateHemocultureExam = (field: keyof HemocultureExam, value: string) => {
    if (!sample.hemocultureExam) return;
    onUpdateSample({
      ...sample,
      hemocultureExam: {
        ...sample.hemocultureExam,
        [field]: value
      }
    });
  };

  const updateLcrExam = (field: keyof LcrExam, value: string) => {
    if (!sample.lcrExam) return;
    onUpdateSample({
      ...sample,
      lcrExam: {
        ...sample.lcrExam,
        [field]: value
      }
    });
  };

  const updateRhinopharyngeExam = (field: keyof RhinopharyngeExam, value: string) => {
    if (!sample.rhinopharyngeExam) return;
    onUpdateSample({
      ...sample,
      rhinopharyngeExam: {
        ...sample.rhinopharyngeExam,
        [field]: value
      }
    });
  };

  const updateMycoplasma = (germ: 'mHominis' | 'uUrealyticum', field: 'result' | 'titerHigh', value: any) => {
    if (!sample.vaginalExam) return;
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        mycoplasma: {
          ...sample.vaginalExam.mycoplasma,
          [germ]: {
            ...sample.vaginalExam.mycoplasma[germ],
            [field]: value
          }
        }
      }
    });
  };

  const updateMycoplasmaAntibiogram = (key: keyof MycoplasmaAntibiogram, value: SensitivityStatus) => {
    if (!sample.vaginalExam) return;
    const currentAtb: MycoplasmaAntibiogram = {
      ...DEFAULT_MYCOPLASMA_ANTIBIOGRAM,
      ...(sample.vaginalExam.mycoplasma.antibiogram || {}),
    };
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        mycoplasma: {
          ...sample.vaginalExam.mycoplasma,
          antibiogram: {
            ...currentAtb,
            [key]: value,
          },
        },
      },
    });
  };

  const resetMycoplasmaAntibiogram = () => {
    if (!sample.vaginalExam) return;
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        mycoplasma: {
          ...sample.vaginalExam.mycoplasma,
          antibiogram: { ...DEFAULT_MYCOPLASMA_ANTIBIOGRAM },
        },
      },
    });
  };

  const applyMHominisNaturalResistance = () => {
    if (!sample.vaginalExam) return;
    const currentAtb: MycoplasmaAntibiogram = {
      ...DEFAULT_MYCOPLASMA_ANTIBIOGRAM,
      ...(sample.vaginalExam.mycoplasma.antibiogram || {}),
    };
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        mycoplasma: {
          ...sample.vaginalExam.mycoplasma,
          antibiogram: {
            ...currentAtb,
            erythromycine: 'R',
            roxithromycine: 'R',
            azithromycine: 'R',
            clarithromycine: 'R',
          },
        },
      },
    });
  };

  const toggleMycoplasmaPerformed = () => {
    if (!sample.vaginalExam) return;
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        mycoplasma: {
          ...sample.vaginalExam.mycoplasma,
          performed: !sample.vaginalExam.mycoplasma.performed
        }
      }
    });
  };

  const toggleChlamydiaTrodPerformed = () => {
    if (!sample.vaginalExam) return;
    const current = sample.vaginalExam.chlamydiaTrod || { performed: false, result: 'Negative' as const };
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        chlamydiaTrod: {
          ...current,
          performed: !current.performed,
        },
      },
    });
  };

  const updateChlamydiaTrodResult = (result: 'Negative' | 'Positive') => {
    if (!sample.vaginalExam) return;
    const current = sample.vaginalExam.chlamydiaTrod || { performed: true, result: 'Negative' as const };
    onUpdateSample({
      ...sample,
      vaginalExam: {
        ...sample.vaginalExam,
        chlamydiaTrod: {
          ...current,
          performed: true,
          result,
        },
      },
    });
  };


  const addPlateObservation = () => {
    const newPlate: PlateObservation = {
      id: Date.now().toString(),
      media: newPlateMedia,
      morphology: newPlateMorph || 'No description provided',
      growth: newPlateGrowth,
      smell: newPlateSmell,
      gramStatus: GramStatus.UNKNOWN,
      tests: [],
    };
    onUpdateSample({ ...sample, plates: [...sample.plates, newPlate] });
    setNewPlateMorph('');
    setNewPlateSmell(SMELL_OPTIONS[0]);
  };

  const removePlate = (id: string) => {
    onUpdateSample({ ...sample, plates: sample.plates.filter(p => p.id !== id) });
  };

  const updatePlateGram = (plateId: string, status: GramStatus) => {
    const updatedPlates = sample.plates.map((p) =>
      p.id === plateId ? { ...p, gramStatus: status } : p
    );
    const isFirstPlate = sample.plates[0]?.id === plateId;
    const nextGlobalGram =
      isFirstPlate || sample.gramStatus === GramStatus.UNKNOWN ? status : sample.gramStatus;
    onUpdateSample({ ...sample, plates: updatedPlates, gramStatus: nextGlobalGram });
  };

  const setPlateTestResult = (plateId: string, type: TestType, result: TestResultValue) => {
    const updatedPlates = sample.plates.map((p) => {
      if (p.id !== plateId) return p;
      const plateTests = p.tests ? [...p.tests] : [];
      const existing = plateTests.find(t => t.type === type);
      const nextTests = existing
        ? plateTests.map(t => (t.type === type ? { ...t, result } : t))
        : [...plateTests, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, type, result, timestamp: Date.now() }];
      return { ...p, tests: nextTests };
    });
    onUpdateSample({ ...sample, plates: updatedPlates });
  };

  const togglePlateTestDetail = (plateId: string, type: TestType, field: 'gas' | 'h2s' | 'motility') => {
    const updatedPlates = sample.plates.map((p) => {
      if (p.id !== plateId) return p;
      const plateTests = p.tests ? [...p.tests] : [];
      const existing = plateTests.find(t => t.type === type);
      if (!existing) {
        const firstOption = TEST_OPTIONS[type][0];
        const newTest: TestEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type,
          result: firstOption,
          timestamp: Date.now(),
          [field]: true,
        };
        return { ...p, tests: [...plateTests, newTest] };
      }
      return {
        ...p,
        tests: plateTests.map(t => (t.type === type ? { ...t, [field]: !t[field] } : t)),
      };
    });
    onUpdateSample({ ...sample, plates: updatedPlates });
  };

  const setTestResult = (type: TestType, result: TestResultValue) => {
    const existing = sample.tests.find(t => t.type === type);
    let newTests = [...sample.tests];
    
    if (existing) {
      newTests = newTests.map(t => t.type === type ? { ...t, result } : t);
    } else {
      newTests.push({
        id: Date.now().toString(),
        type,
        result,
        timestamp: Date.now()
      });
    }
    onUpdateSample({ ...sample, tests: newTests });
  };

  const toggleTestDetail = (type: TestType, field: 'gas' | 'h2s' | 'motility') => {
    const existing = sample.tests.find(t => t.type === type);
    if (!existing) {
      // Create if doesn't exist, default to first option + toggle
      const firstOption = TEST_OPTIONS[type][0];
      const newTest: TestEntry = {
        id: Date.now().toString(),
        type,
        result: firstOption,
        timestamp: Date.now(),
        [field]: true
      };
      onUpdateSample({ ...sample, tests: [...sample.tests, newTest] });
    } else {
      // Update existing
      const updatedTests = sample.tests.map(t => 
        t.type === type ? { ...t, [field]: !t[field] } : t
      );
      onUpdateSample({ ...sample, tests: updatedTests });
    }
  };

  const handleAIAnalysis = async () => {
    const targetSampleId = sample.id;
    const sampleSnapshot = sample;
    const querySnapshot = sample.aiQuery;
    setActiveTab('id'); // Switch immediately to show progress
    setIsAnalyzing(true);
    try {
      const result = await analyzeBacteriologyCase(sampleSnapshot, querySnapshot, selectedModel);
      const patch: Partial<Sample> = {
        aiAnalysis: result.analysis,
        aiModelUsed: result.modelUsed,
        aiFallbackUsed: result.fallbackUsed,
      };
      if (onPatchSample) {
        onPatchSample(targetSampleId, patch);
      } else {
        onUpdateSample({ ...sampleSnapshot, ...patch });
      }
    } catch (err) {
      console.error('Erreur analyse IA:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleVitekSetup = () => {
    if (sample.tests.some(t => t.type === TestType.VITEK)) return;

    const newTest: TestEntry = {
      id: Date.now().toString(),
      type: TestType.VITEK,
      result: TestResultValue.PENDING,
      timestamp: Date.now()
    };
    
    onUpdateSample({
      ...sample,
      status: 'Ready for ID',
      tests: [...sample.tests, newTest]
    });
  };

  const handleAPISetup = () => {
    const type = sample.gramStatus === GramStatus.GPC ? TestType.API_STAPH : TestType.API_20E;
    if (sample.tests.some(t => t.type === type)) return;

    const newTest: TestEntry = {
      id: Date.now().toString(),
      type: type,
      result: TestResultValue.PENDING,
      timestamp: Date.now()
    };

    onUpdateSample({
      ...sample,
      status: 'Ready for ID',
      tests: [...sample.tests, newTest]
    });
  };

  const hasVitek = sample.tests.some(t => t.type === TestType.VITEK);
  const hasAPI = sample.tests.some(t => t.type === TestType.API_20E || t.type === TestType.API_STAPH);

  const getSuggestedTestsFor = (gram: GramStatus, tests: TestEntry[], media?: string) => {
    const suggestions: TestType[] = [];
    const hasTest = (t: TestType) => tests.some(test => test.type === t);
    const isSabouraud = Boolean(media && media.toLowerCase().includes('sabouraud'));

    if (gram === GramStatus.YEAST || (isSabouraud && gram === GramStatus.UNKNOWN)) {
      if (!hasTest(TestType.GERM_TUBE)) suggestions.push(TestType.GERM_TUBE);
      if (!hasTest(TestType.YEAST_ID)) suggestions.push(TestType.YEAST_ID);
      return suggestions;
    }

    // Initial logic based on Gram Status
    if (gram === GramStatus.GNB) {
      if (!hasTest(TestType.OXIDASE)) suggestions.push(TestType.OXIDASE);
      else {
        // If Oxidase Negative -> Enterobacteriaceae logic
        const ox = tests.find(t => t.type === TestType.OXIDASE);
        if (ox?.result === TestResultValue.NEGATIVE) {
          MINI_GALLERIE.forEach(t => {
            if (!hasTest(t)) suggestions.push(t);
          });
        }
      }
    } else if (gram === GramStatus.GPC) {
      if (!hasTest(TestType.CATALASE)) suggestions.push(TestType.CATALASE);
      else {
        const cat = tests.find(t => t.type === TestType.CATALASE);
        
        if (cat?.result === TestResultValue.POSITIVE) {
           // Staphylococcus Pathway
           if (!hasTest(TestType.COAGULASE)) suggestions.push(TestType.COAGULASE);
           const coag = tests.find(t => t.type === TestType.COAGULASE);
           // If Coagulase Negative -> Check Novobiocin for S. sapro vs S. epidermidis
           if (coag?.result === TestResultValue.NEGATIVE && !hasTest(TestType.NOVOBIOCIN)) {
              suggestions.push(TestType.NOVOBIOCIN);
           }
        } else if (cat?.result === TestResultValue.NEGATIVE) {
           // Streptococcus Pathway
           if (!hasTest(TestType.OPTOCHIN)) suggestions.push(TestType.OPTOCHIN);
           if (!hasTest(TestType.BACITRACIN)) suggestions.push(TestType.BACITRACIN);
           if (!hasTest(TestType.CAMP)) suggestions.push(TestType.CAMP);
           if (!hasTest(TestType.BILE_ESCULIN)) suggestions.push(TestType.BILE_ESCULIN);
           if (!hasTest(TestType.NACL_6_5)) suggestions.push(TestType.NACL_6_5);
        }
      }
    } else if (gram === GramStatus.GPB) {
      if (!hasTest(TestType.CATALASE)) suggestions.push(TestType.CATALASE);
    } else if (gram === GramStatus.GNC) {
      if (!hasTest(TestType.OXIDASE)) suggestions.push(TestType.OXIDASE);
    }
    return suggestions;
  };

  const suggestedTests = getSuggestedTestsFor(sample.gramStatus, sample.tests);

  // Helper for rendering Quantity Selects
  const renderQuantitySelect = (label: string, field: keyof VaginalExam, isBold = false) => (
    <div className="flex flex-col gap-1">
      <label className={`text-xs ${isBold ? 'font-bold text-slate-800' : 'text-slate-600'}`}>{label}</label>
      <select 
        value={sample.vaginalExam?.[field] || ''} 
        onChange={(e) => updateVaginalExam(field, e.target.value)}
        className="p-1.5 rounded border border-slate-300 text-sm focus:ring-1 focus:ring-pink-500 outline-none"
      >
        {QUANTITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-200 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Microscope className="text-teal-600" />
            <span className="font-mono text-teal-700">{sample.id}</span>
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <div className="relative">
              <div className="flex items-center gap-2">
                <select 
                  value={sample.type}
                  onChange={(e) => updateSampleType(e.target.value as SampleType)}
                  className="bg-transparent text-sm font-semibold text-slate-600 border-none outline-none focus:ring-0 cursor-pointer hover:text-slate-900"
                >
                  {Object.values(SampleType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <button 
                  onClick={() => setShowTypeInfo(!showTypeInfo)}
                  className="text-slate-400 hover:text-teal-600 transition-colors"
                  title="Bactéries attendues / commensales"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>

              {showTypeInfo && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-200 shadow-xl rounded-xl p-4 z-[100] animate-in fade-in zoom-in duration-200">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Flore attendue / Pathogènes</h4>
                    <button onClick={() => setShowTypeInfo(false)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <ul className="space-y-1.5">
                    {EXPECTED_BACTERIA[sample.type].map((germ, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-teal-400 mt-1.5 flex-shrink-0" />
                        <span className="italic">{germ}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <span className="text-slate-300">|</span>
            <span className="text-sm text-slate-500">{sample.collectionDate.split('T')[0]}</span>
            <span className="text-slate-300">|</span>
            <button 
              onClick={toggleAntibiotics}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all border ${
                sample.underAntibiotics 
                  ? 'bg-amber-50 text-amber-600 border-amber-200 shadow-sm' 
                  : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              <Pill className="w-3 h-3" />
              {sample.underAntibiotics ? 'Antibiotiques' : 'Aucun'}
            </button>
          </div>
        </div>
        <div className="flex space-x-2 w-full sm:w-auto">
           <button 
             onClick={handleAIAnalysis}
             className="flex-1 sm:flex-none justify-center flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:shadow-lg hover:scale-105 transition-all text-sm font-medium disabled:opacity-70"
             disabled={isAnalyzing}
           >
             {isAnalyzing ? <Loader2 className="animate-spin w-4 h-4"/> : <Wand2 className="w-4 h-4" />}
             Analyse IA
           </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white sticky top-0 z-10 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('plates')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'plates' ? 'border-teal-500 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          1. {sample.type === SampleType.VAGINAL ? 'Examen Direct, Gram & Boîtes' : sample.type === SampleType.KOP ? 'Examen Macro & Direct' : 'Lecture & Gram'}
        </button>
        <button 
          onClick={() => setActiveTab('guide')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'guide' ? 'border-teal-500 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Guide d'Orientation
        </button>
        {sample.type !== SampleType.KOP && (
          <button 
            onClick={() => setActiveTab('biochem')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'biochem' ? 'border-teal-500 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            2. Tests Biochimiques{sample.plates.length > 0 ? ` (${sample.plates.length})` : ''}
          </button>
        )}
        <button 
          onClick={() => setActiveTab('id')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'id' ? 'border-teal-500 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          {sample.type === SampleType.KOP ? '2. Conclusion & Résumé' : '3. Identification & Résumé'}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
        
        {/* TAB 1: PLATES / EXAMS */}
        {activeTab === 'plates' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            
            {/* ECBU SPECIFIC EXAM */}
            {sample.type === SampleType.ECBU && sample.ecbuExam && (
              <EcbuExamPanel
                ecbuExam={sample.ecbuExam}
                onChange={updateECBUExam}
              />
            )}

            {/* COPROCULTURE SPECIFIC EXAM */}
            {sample.type === SampleType.STOOL && sample.coproExam && (
              <CoproExamPanel
                coproExam={sample.coproExam}
                onChange={updateCoproExam}
              />
            )}

            {/* PUS & LIQUIDES DE PONCTION SPECIFIC EXAM */}
            {sample.type === SampleType.PUS_FLUID && sample.pusExam && (
              <PusExamPanel
                pusExam={sample.pusExam}
                onChange={updatePusExam}
              />
            )}

            {/* HÉMOCULTURE SPECIFIC EXAM */}
            {sample.type === SampleType.BLOOD && sample.hemocultureExam && (
              <HemocultureExamPanel
                hemocultureExam={sample.hemocultureExam}
                onChange={updateHemocultureExam}
              />
            )}

            {/* LCR SPECIFIC EXAM */}
            {sample.type === SampleType.LCR && sample.lcrExam && (
              <LcrExamPanel
                lcrExam={sample.lcrExam}
                onChange={updateLcrExam}
              />
            )}

            {/* GORGE (RHINOPHARYNGÉ) SPECIFIC EXAM */}
            {sample.type === SampleType.THROAT && sample.rhinopharyngeExam && (
              <RhinopharyngeExamPanel
                rhinopharyngeExam={sample.rhinopharyngeExam}
                onChange={updateRhinopharyngeExam}
              />
            )}

            {/* KOP / EPS SPECIFIC EXAM */}
            {sample.type === SampleType.KOP && sample.kopExam && (
              <KopExamPanel
                kopExam={sample.kopExam}
                onChange={updateKopExam}
              />
            )}

            {/* VAGINAL SPECIFIC EXAM */}
            {sample.type === SampleType.VAGINAL && sample.vaginalExam && (
              <div className="bg-pink-50 p-5 rounded-xl border border-pink-100 shadow-sm animate-in fade-in slide-in-from-top-4">
                <h3 className="font-semibold text-pink-800 mb-4 flex items-center gap-2">
                  <Beaker className="w-5 h-5" /> Analyse du Prélèvement Vaginal
                </h3>
                
                {/* Direct Exam Section */}
                <div className="mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-pink-600 mb-3 border-b border-pink-200 pb-1">Examen Direct (Fresh)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {renderQuantitySelect('C. Épithéliales', 'epithelialCells')}
                    {renderQuantitySelect('Leucocytes', 'leukocytes')}
                    {renderQuantitySelect('Hématies', 'redBloodCells')}
                    {renderQuantitySelect('Levures', 'yeasts', true)}
                    {renderQuantitySelect('Filaments mycéliens', 'mycelialFilaments', true)}
                    {renderQuantitySelect('T. vaginalis', 'trichomonas', true)}
                  </div>
                </div>

                {/* Gram / Flora Section */}
                <div className="mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 border-b border-pink-200 pb-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-pink-600">Gram - Score & Flore</h4>
                    {sample.vaginalExam.floraAuto !== false ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        <Sparkles className="w-3 h-3" /> Sélection auto active
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={resetFloraToAuto}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                        title="Recalculer automatiquement la flore à partir du Gram"
                      >
                        <RotateCcw className="w-3 h-3" /> Manuel — Recalculer (Auto)
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4 items-stretch">
                    <div className="lg:col-span-4 flex flex-col gap-1 justify-center">
                      <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                        <span>Type de Flore</span>
                        {sample.vaginalExam.floraAuto === false && floraAnalysis && sample.vaginalExam.floraType !== floraAnalysis.floraType && (
                          <button
                            type="button"
                            onClick={resetFloraToAuto}
                            className="text-[10px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                          >
                            Suggestion : {floraAnalysis.floraType}
                          </button>
                        )}
                      </label>
                      <select
                        value={sample.vaginalExam.floraType}
                        onChange={(e) => updateVaginalExam('floraType', e.target.value)}
                        className="p-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none"
                      >
                        {FLORA_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                      <span className="text-[10px] text-slate-500">
                        Modifier le menu passe en mode manuel.
                      </span>
                    </div>

                    {floraAnalysis && (
                      <div className={`lg:col-span-8 p-3 rounded-xl border ${floraAnalysis.badgeClass} flex flex-col gap-1.5`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                            {floraAnalysis.floraType} — {floraAnalysis.label}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/70 border border-current/20">
                            Nugent estimé : {floraAnalysis.nugentEstimate}/8 ({floraAnalysis.nugentCategory})
                          </span>
                        </div>
                        <p className="text-[11px] leading-snug opacity-90">{floraAnalysis.reason}</p>
                        {floraAnalysis.alerts.length > 0 && (
                          <div className="mt-1 space-y-1">
                            {floraAnalysis.alerts.map((alert, idx) => (
                              <div key={idx} className="flex items-start gap-1.5 text-[11px] font-semibold bg-white/80 text-red-700 border border-red-200 rounded-lg px-2 py-1">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600" />
                                <span>{alert}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 bg-white p-3 rounded-lg border border-pink-100">
                    {renderQuantitySelect('Lactobacillus (Doderlein)', 'doderlein')}
                    {renderQuantitySelect('G. vaginalis / Clue Cells / Mobiluncus', 'gardnerella', true)}
                    {renderQuantitySelect('Autres: Cocci +', 'cocciPos')}

                    <div className="col-span-1">
                       {renderQuantitySelect('Autres: Cocci -', 'cocciNeg')}
                       <div className="mt-2 flex items-center gap-2">
                         <input
                           type="checkbox"
                           id="gncIntra"
                           checked={sample.vaginalExam.gncIntracellular}
                           onChange={(e) => updateVaginalExam('gncIntracellular', e.target.checked)}
                           className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500"
                         />
                         <label htmlFor="gncIntra" className="text-xs font-semibold text-red-600 flex items-center gap-1 cursor-pointer">
                           Intracellulaire? (Grains de café)
                         </label>
                       </div>
                    </div>

                    {renderQuantitySelect('Autres: BGN', 'bgn')}
                    {renderQuantitySelect('Autres: BGP', 'bgp')}
                  </div>
                </div>

                {/* Mycoplasma Section */}
                 <div>
                  <div className="flex items-center justify-between mb-3 border-b border-pink-200 pb-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-pink-600">Recherche Mycoplasmes</h4>
                     <label className="flex items-center gap-2 cursor-pointer">
                        <span className="text-xs text-slate-500">Kit utilisé?</span>
                        <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${sample.vaginalExam.mycoplasma.performed ? 'bg-pink-500' : 'bg-slate-300'}`} onClick={toggleMycoplasmaPerformed}>
                          <div className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform ${sample.vaginalExam.mycoplasma.performed ? 'translate-x-4' : 'translate-x-0'}`}></div>
                        </div>
                     </label>
                  </div>

                  {sample.vaginalExam.mycoplasma.performed && (() => {
                    const myco = sample.vaginalExam.mycoplasma;
                    const mHominisPos = myco.mHominis.result === 'Positive';
                    const uUrealyticumPos = myco.uUrealyticum.result === 'Positive';
                    const hasPositiveMyco = mHominisPos || uUrealyticumPos;
                    const currentAtb: MycoplasmaAntibiogram = {
                      ...DEFAULT_MYCOPLASMA_ANTIBIOGRAM,
                      ...(myco.antibiogram || {}),
                    };
                    const testedCount = MYCOPLASMA_ANTIBIOTICS.filter(a => currentAtb[a.key] !== 'NT').length;

                    return (
                      <div className="space-y-4">
                        <div className="bg-white p-3 rounded-lg border border-pink-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* M. Hominis */}
                          <div className="flex flex-col gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                            <span className="text-sm font-bold text-slate-700 italic">Mycoplasma hominis</span>
                            <div className="flex items-center gap-3 flex-wrap">
                              <select
                                value={myco.mHominis.result}
                                onChange={(e) => updateMycoplasma('mHominis', 'result', e.target.value)}
                                className="p-1.5 rounded border border-slate-300 bg-white text-xs w-28"
                              >
                                <option value="Negative">Négatif</option>
                                <option value="Positive">Positif</option>
                              </select>

                              {mHominisPos && (
                                <label className="flex items-center gap-1.5 cursor-pointer bg-red-50 px-2 py-1 rounded border border-red-100">
                                  <input
                                    type="checkbox"
                                    checked={myco.mHominis.titerHigh}
                                    onChange={(e) => updateMycoplasma('mHominis', 'titerHigh', e.target.checked)}
                                    className="text-red-600 rounded w-3.5 h-3.5"
                                  />
                                  <span className="text-xs font-bold text-red-700">≥ 10⁴ CFU/mL</span>
                                </label>
                              )}
                            </div>
                          </div>

                          {/* U. Urealyticum */}
                          <div className="flex flex-col gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                            <span className="text-sm font-bold text-slate-700 italic">Ureaplasma urealyticum</span>
                            <div className="flex items-center gap-3 flex-wrap">
                               <select
                                value={myco.uUrealyticum.result}
                                onChange={(e) => updateMycoplasma('uUrealyticum', 'result', e.target.value)}
                                className="p-1.5 rounded border border-slate-300 bg-white text-xs w-28"
                              >
                                <option value="Negative">Négatif</option>
                                <option value="Positive">Positif</option>
                              </select>

                              {uUrealyticumPos && (
                                 <label className="flex items-center gap-1.5 cursor-pointer bg-red-50 px-2 py-1 rounded border border-red-100">
                                  <input
                                    type="checkbox"
                                    checked={myco.uUrealyticum.titerHigh}
                                    onChange={(e) => updateMycoplasma('uUrealyticum', 'titerHigh', e.target.checked)}
                                    className="text-red-600 rounded w-3.5 h-3.5"
                                  />
                                  <span className="text-xs font-bold text-red-700">≥ 10⁴ CFU/mL</span>
                                </label>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* ICLEAR Mycoplasma ID/AST Test Kit Antibiogramme */}
                        {(hasPositiveMyco || showMycoAtbAnyway || testedCount > 0) ? (
                          <IclearMycoplasmaKit
                            mHominisPos={mHominisPos}
                            mHominisHigh={myco.mHominis.titerHigh}
                            uUrealyticumPos={uUrealyticumPos}
                            uUrealyticumHigh={myco.uUrealyticum.titerHigh}
                            antibiogram={currentAtb}
                            onToggleGerm={updateMycoplasma}
                            onUpdateAtb={updateMycoplasmaAntibiogram}
                            onApplyMHominisRN={applyMHominisNaturalResistance}
                            onReset={resetMycoplasmaAntibiogram}
                          />
                        ) : (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => setShowMycoAtbAnyway(true)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-700 bg-white border border-pink-200 px-3 py-1.5 rounded-lg hover:bg-pink-50 transition-colors cursor-pointer"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Ouvrir la galerie ICLEAR (antibiogramme)
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Test rapide (TROD) Chlamydia trachomatis */}
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-3 border-b border-pink-200 pb-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-pink-600">
                      Test rapide (TROD) — <span className="italic normal-case">Chlamydia trachomatis</span>
                    </h4>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <span className="text-xs text-slate-500">Test utilisé?</span>
                      <div
                        className={`w-8 h-4 rounded-full p-0.5 transition-colors ${
                          sample.vaginalExam.chlamydiaTrod?.performed ? 'bg-pink-500' : 'bg-slate-300'
                        }`}
                        onClick={toggleChlamydiaTrodPerformed}
                      >
                        <div
                          className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform ${
                            sample.vaginalExam.chlamydiaTrod?.performed ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </div>
                    </label>
                  </div>

                  {sample.vaginalExam.chlamydiaTrod?.performed && (
                    <div className="bg-white p-3.5 rounded-lg border border-pink-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold text-slate-700 italic">Chlamydia trachomatis (TROD)</span>
                        <span className="text-[11px] text-slate-500">
                          Détection antigénique rapide — confirmation par PCR recommandée si négatif avec symptômes.
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateChlamydiaTrodResult('Negative')}
                          className={`px-4 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            sample.vaginalExam.chlamydiaTrod.result === 'Negative'
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          Négatif
                        </button>
                        <button
                          type="button"
                          onClick={() => updateChlamydiaTrodResult('Positive')}
                          className={`px-4 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            sample.vaginalExam.chlamydiaTrod.result === 'Positive'
                              ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          Positif
                        </button>
                      </div>
                      {sample.vaginalExam.chlamydiaTrod.result === 'Positive' && (
                        <div className="w-full flex items-center gap-2 text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200 rounded-lg px-3 py-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                          <span>
                            Alerte IST : TROD <em>Chlamydia trachomatis</em> positif — envisager le bilan de co-infections (<em>N. gonorrhoeae</em>, <em>M. genitalium</em>, VIH, syphilis) et la prise en charge du/des partenaire(s).
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Plate List with Per-Medium Gram Stain Underneath Each Plate (not applicable to KOP) */}
            {sample.type !== SampleType.KOP && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-teal-100 text-teal-600 flex items-center justify-center font-bold text-xs">P</div>
                  Milieux de Culture Observés & Gram par Milieu
                </h3>
                {sample.plates.length > 0 && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                    {sample.plates.length} milieu{sample.plates.length > 1 ? 'x' : ''}
                  </span>
                )}
              </div>
              
              <div className="space-y-4 mb-6">
                {sample.plates.map((plate, idx) => {
                  const plateGram = plate.gramStatus || GramStatus.UNKNOWN;
                  const plateTestCount = (plate.tests || []).filter(t => t.result !== TestResultValue.PENDING).length;
                  return (
                    <div key={plate.id} className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                      <div className="flex items-start justify-between gap-3 p-3.5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                              Milieu #{idx + 1}
                            </span>
                            <span className="font-bold text-slate-800">{plate.media}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              plate.growth === 'Heavy' || plate.growth === 'Abondante' || /10[⁵⁶⁷]/.test(plate.growth)
                                ? 'bg-red-100 text-red-700'
                                : plate.growth === 'Pas de culture' || plate.growth === 'No Growth'
                                  ? 'bg-slate-200 text-slate-700'
                                  : /10[³⁴]/.test(plate.growth)
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-green-100 text-green-700'
                            }`}>{plate.growth}</span>
                            {plate.smell && plate.smell !== 'Not Recorded' && plate.smell !== 'None / Neutral' && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 flex items-center gap-1">
                                <Wind className="w-3 h-3"/> {plate.smell}
                              </span>
                            )}
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                              plateGram === GramStatus.UNKNOWN
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-purple-50 text-purple-800 border-purple-200'
                            }`}>
                              Gram : {plateGram === GramStatus.UNKNOWN ? 'À renseigner' : plateGram}
                            </span>
                            {plateTestCount > 0 && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                {plateTestCount} test{plateTestCount > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 mt-1.5">{plate.morphology}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removePlate(plate.id)}
                          className="text-slate-400 hover:text-red-500 p-1 transition-colors cursor-pointer shrink-0"
                          title="Supprimer ce milieu"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dedicated Coloration de Gram directly UNDER each culture medium */}
                      <div className="bg-white border-t border-slate-200 px-3.5 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded bg-purple-100 text-purple-700 inline-flex items-center justify-center font-bold text-[10px]">
                              G
                            </span>
                            Coloration de Gram — <span className="text-teal-700">{plate.media}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('biochem')}
                            className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 cursor-pointer"
                          >
                            Tests biochimiques <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {Object.values(GramStatus).map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => updatePlateGram(plate.id, status as GramStatus)}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all text-left cursor-pointer ${
                                plateGram === status
                                  ? 'bg-purple-50 border-purple-500 text-purple-800 ring-1 ring-purple-500 font-semibold'
                                  : 'bg-white border-slate-200 text-slate-600 hover:border-purple-300 hover:bg-purple-50/30'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {sample.plates.length === 0 && (
                  <p className="text-sm text-slate-400 italic">
                    Aucun milieu enregistré. Ajoutez vos milieux de culture ci-dessous pour saisir la coloration de Gram et les tests biochimiques propres à chacun.
                  </p>
                )}
              </div>

              {/* Add New Plate Form */}
              <div className="bg-teal-50/50 p-4 rounded-lg border border-teal-100">
                <h4 className="text-sm font-semibold text-teal-800 mb-3">Ajouter une Observation</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                  <select 
                    value={newPlateMedia}
                    onChange={(e) => setNewPlateMedia(e.target.value)}
                    className="p-2 rounded border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    {MEDIA_TYPES.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <select
                    value={newPlateGrowth}
                    onChange={(e) => setNewPlateGrowth(e.target.value)}
                    className="p-2 rounded border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                  >
                    <optgroup label="Croissance qualitative">
                      {['Pas de culture', 'Rare', 'Modérée', 'Abondante'].map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Dénombrement (UFC/mL)">
                      {['10² UFC/mL', '10³ UFC/mL', '10⁴ UFC/mL', '10⁵ UFC/mL', '10⁶ UFC/mL', '10⁷ UFC/mL'].map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </optgroup>
                  </select>
                  <select
                    value={newPlateSmell}
                    onChange={(e) => setNewPlateSmell(e.target.value)}
                    className="p-2 rounded border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                     {SMELL_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <textarea
                  placeholder="Décrire la morphologie des colonies (taille, couleur, hémolyse, odeur, fermentation lactose...) - Optionnel"
                  value={newPlateMorph}
                  onChange={(e) => setNewPlateMorph(e.target.value)}
                  className="w-full p-2 rounded border border-slate-300 text-sm mb-3 focus:ring-2 focus:ring-teal-500 outline-none h-20 resize-none"
                />
                <button 
                  onClick={addPlateObservation}
                  className="w-full bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                >
                  <Plus className="w-4 h-4" /> Ajouter la lecture
                </button>
              </div>
            </div>
            )}
            
            <div className="flex justify-end">
              <button 
                onClick={() => setActiveTab(sample.type === SampleType.KOP ? 'id' : 'biochem')}
                className="flex items-center gap-2 bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-slate-700"
              >
                {sample.type === SampleType.KOP ? 'Passer à la Conclusion' : 'Passer aux Tests'} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* TAB: GUIDE */}
        {activeTab === 'guide' && (
          <div className="max-w-5xl mx-auto h-full">
            <InterpretationGuide type={sample.type} />
          </div>
        )}

        {/* TAB 2: BIOCHEM */}
        {activeTab === 'biochem' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            {sample.plates.length > 0 ? (
              <>
                {/* Compact Summary Strip of All Culture Media */}
                <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
                    {sample.plates.length} milieu{sample.plates.length > 1 ? 'x' : ''} :
                  </span>
                  {sample.plates.map((plate, idx) => {
                    const g = plate.gramStatus || GramStatus.UNKNOWN;
                    const count = (plate.tests || []).filter(t => t.result !== TestResultValue.PENDING).length;
                    return (
                      <span
                        key={plate.id}
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700"
                      >
                        <strong className="text-teal-700">#{idx + 1} {plate.media}</strong>
                        <span className="text-slate-300">•</span>
                        <span className={g === GramStatus.UNKNOWN ? 'text-amber-700' : 'text-purple-700 font-semibold'}>
                          {g === GramStatus.UNKNOWN ? 'Gram ?' : g}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500">{count} test{count > 1 ? 's' : ''}</span>
                      </span>
                    );
                  })}
                </div>

                {/* One Independent Biochemical Test Bench per Culture Medium */}
                {sample.plates.map((plate, idx) => {
                  const plateGram = plate.gramStatus || GramStatus.UNKNOWN;
                  const plateTests = plate.tests || [];
                  const plateSuggestions = getSuggestedTestsFor(plateGram, plateTests, plate.media);
                  return (
                    <PlateBiochemBench
                      key={plate.id}
                      badgeLabel={`Milieu #${idx + 1}`}
                      title={plate.media}
                      growth={plate.growth}
                      smell={plate.smell}
                      morphology={plate.morphology}
                      gramStatus={plateGram}
                      onChangeGram={(status) => updatePlateGram(plate.id, status)}
                      tests={plateTests}
                      suggestedTests={plateSuggestions}
                      onSetTestResult={(type, result) => setPlateTestResult(plate.id, type, result)}
                      onToggleTestDetail={(type, field) => togglePlateTestDetail(plate.id, type, field)}
                      accent="teal"
                    />
                  );
                })}

                {/* Preserve legacy global tests if any exist */}
                {sample.tests.length > 0 && (
                  <PlateBiochemBench
                    badgeLabel="Global"
                    title="Tests globaux (non rattachés à un milieu)"
                    gramStatus={sample.gramStatus}
                    onChangeGram={updateGram}
                    tests={sample.tests}
                    suggestedTests={suggestedTests}
                    onSetTestResult={setTestResult}
                    onToggleTestDetail={toggleTestDetail}
                    accent="slate"
                  />
                )}
              </>
            ) : (
              <>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-sm text-amber-900">
                    <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>
                      Aucun milieu de culture n'est encore enregistré. Ajoutez vos milieux dans l'onglet <strong>1. Lecture &amp; Gram</strong> pour disposer d'une coloration de Gram et d'un banc biochimique dédiés à chaque boîte.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('plates')}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white text-amber-800 border border-amber-300 hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    Ajouter un milieu
                  </button>
                </div>

                <PlateBiochemBench
                  badgeLabel="Global"
                  title="Tests biochimiques globaux (fallback)"
                  gramStatus={sample.gramStatus}
                  onChangeGram={updateGram}
                  tests={sample.tests}
                  suggestedTests={suggestedTests}
                  onSetTestResult={setTestResult}
                  onToggleTestDetail={toggleTestDetail}
                  accent="slate"
                />
              </>
            )}

             <div className="flex justify-between items-center">
              <button 
                onClick={() => setActiveTab('plates')}
                className="text-slate-500 hover:text-slate-800 text-sm font-medium"
              >
                Retour
              </button>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1 text-xs">
                  <Cpu className="w-3.5 h-3.5 text-indigo-600 ml-1" />
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="bg-transparent text-xs text-slate-700 outline-none cursor-pointer pr-1"
                    title="Choisir le modèle d'IA (bascule automatique en cas de charge)"
                  >
                    {AVAILABLE_MODELS.map(m => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </div>
                <button 
                  onClick={() => {
                    setActiveTab('id');
                    handleAIAnalysis();
                  }}
                  className="flex items-center gap-2 bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 shadow-md transition-all text-sm font-medium"
                >
                   <Wand2 className="w-4 h-4" /> Analyser & Identifier
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: IDENTIFICATION */}
        {activeTab === 'id' && (
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* AI Custom Query Input & Model Switcher */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                 <div className="flex items-center gap-2">
                   <Cpu className="w-4 h-4 text-indigo-600" />
                   <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                     Modèle Gemini actif :
                   </span>
                 </div>
                 <div className="flex items-center gap-1.5 flex-wrap">
                   {AVAILABLE_MODELS.map((m) => (
                     <button
                       key={m.id}
                       type="button"
                       onClick={() => setSelectedModel(m.id)}
                       className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border cursor-pointer ${
                         selectedModel === m.id
                           ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs ring-2 ring-indigo-200'
                           : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-800'
                       }`}
                       title={m.desc}
                     >
                       {m.id === 'gemini-3.8-flash' && <Sparkles className="w-3 h-3 text-amber-300" />}
                       {m.id === 'gemini-3.1-flash-lite' && <Zap className="w-3 h-3 text-emerald-300" />}
                       {m.id === 'gemini-flash-latest' && <RefreshCw className="w-3 h-3 text-blue-300" />}
                       <span>{m.label}</span>
                     </button>
                   ))}
                 </div>
               </div>

               <div>
                 <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                   Données supplémentaires ou questions spécifiques (optionnel)
                 </label>
                 <textarea 
                  className="w-full h-20 p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                  placeholder="ex: 'Patient porteur d'une prothèse cardiaque', 'Est-ce une Listeria ?', 'Pourquoi la catalase est négative ?'"
                  value={sample.aiQuery || ''}
                  onChange={(e) => onUpdateSample({ ...sample, aiQuery: e.target.value })}
                 />
               </div>

               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                 <span className="text-[11px] text-slate-400 italic">
                   Bascule automatique de secours active si le modèle sélectionné est saturé.
                 </span>
                 <button 
                  onClick={handleAIAnalysis}
                  disabled={isAnalyzing}
                  className="flex items-center justify-center gap-2 bg-teal-600 text-white px-4 py-1.5 rounded-full text-xs font-bold hover:bg-teal-700 disabled:opacity-50 transition-all shadow-sm"
                 >
                   {isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                   {sample.aiAnalysis ? "Mettre à jour l'analyse" : 'Analyser maintenant'}
                 </button>
               </div>
            </div>

            {/* AI Result Card */}
            <div className="bg-white rounded-xl border border-indigo-100 shadow-lg overflow-hidden">
               <div className="bg-gradient-to-r from-indigo-50 to-white p-4 border-b border-indigo-100 flex flex-wrap justify-between items-center gap-2">
                 <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                   <Wand2 className="w-5 h-5 text-indigo-600" />
                   Interprétation de l'IA (Bactériologiste)
                 </h3>
                 <div className="flex items-center gap-2">
                   {sample.aiModelUsed ? (
                     <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-200">
                       <Cpu className="w-3 h-3 text-indigo-600" />
                       {AVAILABLE_MODELS.find(m => m.id === sample.aiModelUsed)?.label || sample.aiModelUsed}
                     </span>
                   ) : (
                     <span className="text-xs text-indigo-400">
                       {AVAILABLE_MODELS.find(m => m.id === selectedModel)?.label || 'Gemini 3.8 Flash'}
                     </span>
                   )}
                 </div>
               </div>

               {/* Auto Failover Banner if model was busy */}
               {sample.aiFallbackUsed && (
                 <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center gap-2">
                   <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                   <span>
                     <strong>Bascule de secours :</strong> Le modèle initialement demandé était occupé ou saturé. L'analyse a été complétée avec succès grâce à <strong>{AVAILABLE_MODELS.find(m => m.id === sample.aiModelUsed)?.label || sample.aiModelUsed}</strong>.
                   </span>
                 </div>
               )}

               <div className="p-6 text-slate-700">
                 {isAnalyzing ? (
                   <div className="text-center py-10 space-y-3">
                     <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
                     <p className="text-sm font-medium text-slate-700">
                       Analyse microbiologique en cours...
                     </p>
                     <p className="text-xs text-slate-400">
                       Bascule automatique vers un modèle rapide si le modèle choisi tarde à répondre.
                     </p>
                   </div>
                 ) : sample.aiAnalysis ? (
                   <AnalysisMarkdownView content={sample.aiAnalysis} />
                 ) : (
                   <div className="text-center py-8 text-slate-400">
                     Aucune analyse générée. Cliquez sur "Analyser" pour obtenir un avis expert.
                   </div>
                 )}
               </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {/* VITEK CARD */}
               <div className={`p-4 rounded-xl border transition-all ${
                 hasVitek 
                   ? 'bg-green-100 border-green-300' 
                   : 'bg-green-50 border-green-200 hover:shadow-md'
               }`}>
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-green-800 mb-2">Prêt pour VITEK ?</h4>
                    {hasVitek && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                  </div>
                  <p className="text-xs text-green-700 mb-3">Si l'orientation concorde, préparez la suspension.</p>
                  <button 
                    onClick={handleVitekSetup}
                    disabled={hasVitek}
                    className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                      hasVitek 
                        ? 'bg-green-200 text-green-800 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {hasVitek ? 'ID VITEK enregistrée' : 'Marquer prêt pour ID VITEK'}
                  </button>
               </div>
               
               {/* API GALLERY CARD */}
               <div className={`p-4 rounded-xl border transition-all ${
                 hasAPI 
                   ? 'bg-yellow-100 border-yellow-300' 
                   : 'bg-yellow-50 border-yellow-200 hover:shadow-md'
               }`}>
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-yellow-800 mb-2">Galerie API nécessaire ?</h4>
                    {hasAPI && <CheckCircle2 className="w-5 h-5 text-yellow-600" />}
                  </div>
                  <p className="text-xs text-yellow-700 mb-3">
                    {sample.gramStatus === GramStatus.GPC ? 'API Staph' : 'API 20E (Entero)'} selon l'orientation.
                  </p>
                  <button 
                    onClick={handleAPISetup}
                    disabled={hasAPI}
                    className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                      hasAPI 
                        ? 'bg-yellow-200 text-yellow-800 cursor-not-allowed'
                        : 'bg-yellow-500 text-white hover:bg-yellow-600'
                    }`}
                  >
                    {hasAPI ? 'Galerie API enregistrée' : 'Enregistrer Galerie API'}
                  </button>
               </div>
            </div>

            {sample.type === SampleType.ECBU && sample.ecbuExam && (
              <EcbuConclusionSection
                ecbuExam={sample.ecbuExam}
                onChange={updateECBUExam}
              />
            )}

            {sample.type === SampleType.VAGINAL && sample.vaginalExam && (
              <div className="bg-white rounded-xl border border-pink-200 p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 border-b border-pink-100 pb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-pink-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-pink-600" /> Conclusion (PV)
                  </h4>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) updateVaginalExam('conclusion', e.target.value);
                    }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-pink-300 bg-pink-50 text-pink-900 outline-none cursor-pointer max-w-xs"
                  >
                    <option value="">+ Choisir une conclusion…</option>
                    {PV_CONCLUSION_PRESETS.map((preset, i) => (
                      <option key={i} value={preset}>
                        {preset.length > 62 ? `${preset.slice(0, 62)}…` : preset}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Conclusion <span className="text-[10px] font-normal text-slate-400">(modifiable)</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Choisir une conclusion type ci-dessus ou saisir une conclusion personnalisée..."
                    value={sample.vaginalExam.conclusion || ''}
                    onChange={(e) => updateVaginalExam('conclusion', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-pink-200 text-xs outline-none focus:ring-2 focus:ring-pink-400 resize-y"
                  />
                </div>
              </div>
            )}

            {sample.type === SampleType.STOOL && sample.coproExam && (
              <CoproConclusionSection
                coproExam={sample.coproExam}
                onChange={updateCoproExam}
              />
            )}

            {sample.type === SampleType.KOP && sample.kopExam && (
              <KopConclusionSection
                kopExam={sample.kopExam}
                onChange={updateKopExam}
              />
            )}

            {sample.type === SampleType.PUS_FLUID && sample.pusExam && (
              <PusConclusionSection
                pusExam={sample.pusExam}
                onChange={updatePusExam}
              />
            )}

            {sample.type === SampleType.BLOOD && sample.hemocultureExam && (
              <HemocultureConclusionSection
                hemocultureExam={sample.hemocultureExam}
                onChange={updateHemocultureExam}
              />
            )}

            {sample.type === SampleType.LCR && sample.lcrExam && (
              <LcrConclusionSection
                lcrExam={sample.lcrExam}
                onChange={updateLcrExam}
              />
            )}

            {sample.type === SampleType.THROAT && sample.rhinopharyngeExam && (
              <RhinopharyngeConclusionSection
                rhinopharyngeExam={sample.rhinopharyngeExam}
                onChange={updateRhinopharyngeExam}
              />
            )}

             <div className="flex justify-start">
              <button 
                onClick={() => setActiveTab(sample.type === SampleType.KOP ? 'plates' : 'biochem')}
                className="text-slate-500 hover:text-slate-800 text-sm font-medium"
              >
                {sample.type === SampleType.KOP ? "Retour à l'examen KOP" : 'Retour aux Tests'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default WorkBench;