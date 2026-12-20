import { SampleType, GramStatus, TestType, TestResultValue, Quantity, VaginalExam, ECBUExam, CoproExam, KopExam, PusExam, HemocultureExam, LcrExam, RhinopharyngeExam } from './types';

export const MEDIA_TYPES = [
  'Blood Agar',
  'Blood Agar + ANC',
  'Chocolate Agar',
  'MacConkey Agar',
  'EMB Agar',
  'CLED Agar',
  'Mannitol Salt Agar',
  'Sabouraud Dextrose Agar',
  'Hektoen Enteric Agar',
  'Salmonella-Shigella (SS) Agar',
  'Mueller-Hinton',
  'Gardnerella Agar'
];

export const SMELL_OPTIONS = [
  'Not Recorded',
  'None / Neutral',
  'Grape-like (Pseudomonas)',
  'Mauvaise chaussette (Staphylococcus)',
  'Putrid / Foul (Anaerobes)',
  'Sweet / Caramel (Strep milleri)',
  'Burnt Chocolate (Proteus)',
  'Earthy / Soil (Nocardia/Streptomyces)',
  'Ammonia',
  'Bleach (Eikenella)',
  'Popcorn (Neisseria)',
  'Fruity / Strawberry (Alcaligenes)'
];

export const QUANTITY_OPTIONS = [
  Quantity.ABSENT,
  Quantity.RARE,
  Quantity.FEW,
  Quantity.MANY,
  Quantity.VERY_MANY
];

export const FLORA_TYPE_OPTIONS = ['Type 1', 'Type 2', 'Type 3', 'Type 4'];

export const DEFAULT_VAGINAL_EXAM: VaginalExam = {
  epithelialCells: Quantity.ABSENT,
  leukocytes: Quantity.ABSENT,
  redBloodCells: Quantity.ABSENT,
  yeasts: Quantity.ABSENT,
  trichomonas: Quantity.ABSENT,
  mycelialFilaments: Quantity.ABSENT,
  floraType: 'Type 1',
  floraAuto: true,
  doderlein: Quantity.MANY,
  gardnerella: Quantity.ABSENT,
  cocciPos: Quantity.ABSENT,
  cocciNeg: Quantity.ABSENT,
  gncIntracellular: false,
  bgn: Quantity.ABSENT,
  bgp: Quantity.ABSENT,
  mycoplasma: {
    performed: false,
    mHominis: { result: 'Negative', titerHigh: false },
    uUrealyticum: { result: 'Negative', titerHigh: false },
    antibiogram: {
      tetracycline: 'NT',
      levofloxacine: 'NT',
      erythromycine: 'NT',
      josamycine: 'NT',
      doxycycline: 'NT',
      ciprofloxacine: 'NT',
      ofloxacine: 'NT',
      minocycline: 'NT',
      roxithromycine: 'NT',
      azithromycine: 'NT',
      clarithromycine: 'NT',
      sparfloxacine: 'NT',
    }
  },
  chlamydiaTrod: {
    performed: false,
    result: 'Negative',
  },
  conclusion: '',
};

export const PV_CONCLUSION_PRESETS: string[] = [
  "Absence de germes pathogènes",
  "Examen cytobactériologique en faveur d'une mycose vaginale à Candida albicans. Résultats à confronter aux données cliniques.",
  "Examen cytobactériologique en faveur d'une vaginite bactérienne à Escherichia coli.",
  "Examen cytobactériologique en faveur d'une vaginite à Trichomonas vaginalis.",
  "Examen cytobactériologique en faveur d'une vaginose bactérienne. Résultats à confronter aux données cliniques.",
  "Examen cytobactériologique en faveur d'une vaginose à Gardnerella vaginalis (présence de clue cells) associée à une mycose vaginale à Candida albicans. Résultats à confronter aux données cliniques.",
];

export const DEFAULT_ECBU_EXAM: ECBUExam = {
  treatment: '',
  collectionPlace: '',
  aspect: '',
  color: '',
  sediment: '',
  ph: '',
  albumin: '',
  glucose: '',
  ketones: '',
  proteins: '',
  nitrites: '',
  parasites: '',
  leukocytes: '',
  redBloodCells: '',
  epithelialCells: '',
  yeasts: '',
  crystals: '',
  cylinders: '',
  trichomonas: '',
  otherElements: '',
  cultureStatus: '',
  identifiedGerm: '',
  cfuCount: '',
  sabouraudCulture: '',
  conclusion: '',
  antibiogramNotes: '',
};

export const DEFAULT_COPRO_EXAM: CoproExam = {
  color: '',
  consistency: '',
  leukocytes: '',
  redBloodCells: '',
  yeasts: '',
  parasites: '',
  digestiveFlora: '',
  sabouraudCulture: '',
  salmonellaShigellaCulture: '',
  conclusion: '',
  antibiogramNotes: '',
};

export const DEFAULT_KOP_EXAM: KopExam = {
  receptionDate: '',
  sampleFresh: true,
  sampleFixative: false,
  sampleScotchTest: false,
  delaySeries: '',
  contextTropical: false,
  contextImmunodep: false,
  contextOutbreak: false,
  contextEosinophilia: false,
  prepNoBarium: false,
  prepLowFiber: false,
  antiparasiticTreatment: '',
  color: '',
  consistency: '',
  mucus: '',
  adultParasites: '',
  redBloodCells: '',
  leukocytes: '',
  epithelialCells: '',
  yeasts: '',
  bacterialFlora: '',
  parasiticElements: '',
  charcotLeyden: '',
  freshAmoebaVegetative: false,
  freshFlagellates: false,
  freshStrongyloidesLarvae: false,
  freshEggs: false,
  freshCysts: false,
  directNotes: '',
  readingTime: '',
  concSedimentation: false,
  concMIF: false,
  concBailenger: false,
  scotchTestDone: false,
  techniqueNotes: '',
  protoEhVegetative: false,
  protoEhCyst: false,
  protoGiardiaVegetative: false,
  protoGiardiaCyst: false,
  protoTrichomonas: false,
  protoOther: '',
  helStrongyloidesLarvae: false,
  helAscarisEggs: false,
  helAscarisAdult: false,
  helEnterobiusEggs: false,
  helEnterobiusAdult: false,
  helHookworm: false,
  helTrichuris: false,
  helTaenia: false,
  helTremSchistosoma: false,
  helTremFasciola: false,
  helTremDicrocoelium: false,
  helOther: '',
  noParasiteFound: false,
  conclusion: '',
  remarks: '',
};

export const DEFAULT_PUS_EXAM: PusExam = {
  nature: '',
  leukocytes: '',
  neutrophilsPct: '',
  lymphocytesPct: '',
  redBloodCells: '',
  yeasts: '',
  mycelialFilaments: '',
  otherElements: '',
  gramEcb20: '',
  gramEcb120: '',
  identifiedGerm: '',
  conclusion: '',
  ecb200: '',
  antibiogramNotes: '',
};

export const DEFAULT_HEMOCULTURE_EXAM: HemocultureExam = {
  aspect: '',
  turbidity: '',
  hemolysis: '',
  coagulum: '',
  leukocytes: '',
  germs: '',
  otherElements: '',
  gramHemoc140: '',
  gramHemoc150: '',
  result: '',
  hemoc170: '',
  conclusion: '',
  antibiogramNotes: '',
};

export const DEFAULT_LCR_EXAM: LcrExam = {
  aspect: '',
  leukocytes: '',
  neutrophilsPct: '',
  lymphocytesPct: '',
  monocytesPct: '',
  redBloodCells: '',
  glucose: '',
  glucoseInterpretation: '',
  proteins: '',
  chloride: '',
  gramAspect: '',
  gramLcr170: '',
  result: '',
  conclusion: '',
  antibiogramNotes: '',
};

export const DEFAULT_RHINOPHARYNGE_EXAM: RhinopharyngeExam = {
  nature: '',
  redBloodCells: '',
  leukocytes: '',
  epithelialCells: '',
  gramAspect: '',
  gramGerms: '',
  lancefield: '',
  conclusion: '',
  antibiogramNotes: '',
};

export const INITIAL_TESTS_GNB = [
  TestType.OXIDASE
];

export const INITIAL_TESTS_GPC = [
  TestType.CATALASE
];

export const MINI_GALLERIE = [
  TestType.KLIGLER,
  TestType.CITRATE,
  TestType.MANNITOL,
  TestType.UREA,
  TestType.INDOLE,
  TestType.TDA
];

export const TEST_OPTIONS = {
  [TestType.OXIDASE]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.CATALASE]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.COAGULASE]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.UREA]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.INDOLE]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.TDA]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.CITRATE]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.MANNITOL]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.KLIGLER]: [TestResultValue.ALK_ACID, TestResultValue.ACID_ACID, TestResultValue.ALK_ALK],
  
  // Staph / Strep Specifics
  [TestType.NOVOBIOCIN]: [TestResultValue.SENSITIVE, TestResultValue.RESISTANT],
  [TestType.OPTOCHIN]: [TestResultValue.SENSITIVE, TestResultValue.RESISTANT],
  [TestType.BACITRACIN]: [TestResultValue.SENSITIVE, TestResultValue.RESISTANT],
  [TestType.CAMP]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.BILE_ESCULIN]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.NACL_6_5]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],

  [TestType.GERM_TUBE]: [TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.YEAST_ID]: [
    TestResultValue.CANDIDA_ALBICANS,
    TestResultValue.CANDIDA_TROPICALIS,
    TestResultValue.CANDIDA_KRUSEI,
    TestResultValue.CANDIDA_GLABRATA,
    TestResultValue.CANDIDA_PARAPSILOSIS,
    TestResultValue.CANDIDA_OTHER,
  ],

  [TestType.VITEK]: [TestResultValue.PENDING, TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.API_20E]: [TestResultValue.PENDING, TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
  [TestType.API_STAPH]: [TestResultValue.PENDING, TestResultValue.POSITIVE, TestResultValue.NEGATIVE],
};

export const EXPECTED_BACTERIA: Record<SampleType, string[]> = {
  [SampleType.ECBU]: ['Escherichia coli', 'Enterococcus sp.', 'Proteus mirabilis', 'Klebsiella pneumoniae', 'Staphylococcus saprophyticus'],
  [SampleType.VAGINAL]: ['Lactobacillus sp. (Flore normale)', 'Gardnerella vaginalis', 'Candida albicans', 'Streptococcus agalactiae (GBS)', 'Trichomonas vaginalis'],
  [SampleType.PUS_FLUID]: ['Staphylococcus aureus', 'Streptococcus pyogenes', 'Pseudomonas aeruginosa', 'Escherichia coli', 'Bacteroides fragilis', 'Streptococcus pneumoniae', 'Neisseria meningitidis', 'Haemophilus influenzae'],
  [SampleType.BLOOD]: ['Staphylococcus aureus', 'Escherichia coli', 'Staphylococcus à coagulase négative', 'Klebsiella sp.', 'Candida sp.'],
  [SampleType.LCR]: ['Streptococcus pneumoniae', 'Neisseria meningitidis', 'Haemophilus influenzae', 'Listeria monocytogenes', 'Streptococcus agalactiae (GBS)', 'Escherichia coli K1'],
  [SampleType.THROAT]: ['Streptococcus pyogenes (SGA)', 'Streptococcus Groupe C/G', 'Haemophilus influenzae', 'Staphylococcus aureus', 'Candida albicans', 'Flore oropharyngée commensale'],
  [SampleType.STOOL]: ['Salmonella sp.', 'Shigella sp.', 'Campylobacter sp.', 'Yersinia enterocolitica', 'Escherichia coli (EHEC/ETEC)'],
  [SampleType.KOP]: ['Entamoeba histolytica', 'Giardia intestinalis', 'Trichomonas intestinalis', 'Ascaris lumbricoides', 'Enterobius vermicularis', 'Strongyloides stercoralis', 'Taenia sp.'],
  [SampleType.OTHER]: ['Dépend du site de prélèvement']
};

export const MOCK_SAMPLES = [
  {
    id: 'S-2024-001',
    patientId: 'P-8842',
    type: SampleType.ECBU,
    collectionDate: new Date().toISOString(),
    gramStatus: GramStatus.GNB,
    underAntibiotics: false,
    aiQuery: '',
    ecbuExam: { ...DEFAULT_ECBU_EXAM },
    plates: [],
    tests: [],
    status: 'Processing'
  }
];