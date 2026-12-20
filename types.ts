export enum SampleType {
  ECBU = 'ECBU',
  VAGINAL = 'Prélèvement Vaginal',
  PUS_FLUID = 'Pus & Liquides de Ponction',
  BLOOD = 'Hémoculture',
  LCR = 'LCR (Liquide Céphalo-Rachidien)',
  THROAT = 'Gorge (Rhinopharyngé)',
  STOOL = 'Coproculture',
  KOP = 'KOP (Parasitologie des selles)',
  OTHER = 'Autre'
}

export enum GramStatus {
  UNKNOWN = 'Unknown',
  GPC = 'Gram Positive Cocci',
  GNB = 'Gram Negative Bacilli',
  GPB = 'Gram Positive Bacilli',
  GNC = 'Gram Negative Cocci',
  YEAST = 'Yeast'
}

export enum Quantity {
  ABSENT = 'Absent',
  RARE = 'Rare',
  FEW = 'Assez nombreux',
  MANY = 'Nombreux',
  VERY_MANY = 'Très nombreux'
}

export type SensitivityStatus = 'NT' | 'S' | 'I' | 'R';

export interface MycoplasmaAntibiogram {
  tetracycline: SensitivityStatus;    // TET
  levofloxacine: SensitivityStatus;   // LEV
  erythromycine: SensitivityStatus;   // ERY
  josamycine: SensitivityStatus;      // JOS
  doxycycline: SensitivityStatus;     // DOX
  ciprofloxacine: SensitivityStatus;  // CIP
  ofloxacine: SensitivityStatus;      // OFL
  minocycline: SensitivityStatus;     // MIN
  roxithromycine: SensitivityStatus;  // ROX
  azithromycine: SensitivityStatus;   // AZI
  clarithromycine: SensitivityStatus; // CLA
  sparfloxacine: SensitivityStatus;   // SPA
}

export interface MycoplasmaResult {
  result: 'Positive' | 'Negative';
  titerHigh: boolean; // true if >= 10^4 CFU/ml
}

export interface VaginalExam {
  // Direct Microscope
  epithelialCells: Quantity;
  leukocytes: Quantity;
  redBloodCells: Quantity;
  yeasts: Quantity;
  trichomonas: Quantity;
  mycelialFilaments?: Quantity;
  
  // Gram / Flora
  floraType: 'Type 1' | 'Type 2' | 'Type 3' | 'Type 4';
  floraAuto?: boolean;
  doderlein: Quantity;
  gardnerella: Quantity; // "G. vaginalis (mobiluncus, clue cells)"
  
  // Other Bacteria
  cocciPos: Quantity;
  cocciNeg: Quantity;
  gncIntracellular: boolean; // "Grain de café" intracellular check
  bgn: Quantity;
  bgp: Quantity;

  // Mycoplasma
  mycoplasma: {
    performed: boolean;
    mHominis: MycoplasmaResult;
    uUrealyticum: MycoplasmaResult;
    antibiogram?: MycoplasmaAntibiogram;
  };

  // Test rapide (TROD) Chlamydia trachomatis
  chlamydiaTrod?: {
    performed: boolean;
    result: 'Negative' | 'Positive';
  };

  // Conclusion (PV)
  conclusion?: string;
}

export interface ECBUExam {
  // Traitement
  treatment?: string;

  // Examen macroscopique
  collectionPlace?: string; // Externe / Hors laboratoire / In Situ / Laboratoire
  aspect?: string;          // Clair / Hématique / Louche / Légèrement trouble / Trouble / Foncé
  color?: string;           // Hématique / Jaune / Jaune blanchâtre / Jaune citrin / Jaune foncé / Jaune pâle
  sediment?: string;        // Culot : Absent / Faible / Important / Moyen / Peu abondant

  // Examen chimique (Bandelette urinaire)
  ph?: string;              // 5 / 5,5 / 6 / 6,5 / 7 / 7,5
  albumin?: string;         // Négatif / Traces / Positif + / Positif ++ / Positif +++
  glucose?: string;         // Négatif / Traces / Positif + / Positif ++ / Positif +++
  ketones?: string;         // Négatif / Traces / Positif + / Positif ++ / Positif +++
  proteins?: string;        // Négatif / Traces / Positif + / Positif ++ / Positif +++
  nitrites?: string;        // Négatif / Positif
  parasites?: string;       // Absence / Néant / Positif / Traces

  // Examen cytologique
  leukocytes: string;       // élément /mm³ (<10)
  redBloodCells: string;    // élément /mm³ (<1 / <15)
  epithelialCells?: string; // Absence / Rares / Quelques / Assez nombreuses / Nombreuses
  yeasts?: string;          // Absence / Rares / Quelques bourgeonnantes / Présence / Nombreuses bourgeonnantes
  crystals?: string;        // Cristaux
  cylinders?: string;       // Cylindres
  trichomonas?: string;     // Absence / Présence
  otherElements?: string;   // Autres (ex. œufs d'Enterobius vermicularis)

  // Culture & Conclusion
  cultureStatus?: string;    // En cours / Négative / Stérile / Positive / Polymorphe...
  identifiedGerm?: string;   // Identification du germe
  cfuCount?: string;         // Dénombrement (10³ à 10⁷ UFC/mL)
  sabouraudCulture?: string; // En cours / Négative / Stérile / Candida albicans / Candida non albicans
  conclusion?: string;       // Conclusion ECBU
  antibiogramNotes?: string; // Antibiogramme (préciser germe / ATB choisi) & remarques
}

export interface CoproExam {
  // Examen macroscopique
  color?: string;                    // Brunâtre / Marron / Marron clair / Marron foncé / Sanglant / Verdâtre
  consistency?: string;              // Diarrhéique / Glairo-sanglante / Hématique / Molle / Moulée / Purulente

  // Examen microscopique
  leukocytes?: string;               // Absence / Nombreux / Nombreux altérés / Quelques / Rares
  redBloodCells?: string;            // Absence / Assez nombreuses / Nombreuses / Nombreuses altérées / Présence / Quelques
  yeasts?: string;                   // Absence / Nombreuses / Néant / Présence / Quelques / Rares
  parasites?: string;                // Absence / Présence
  digestiveFlora?: string;           // Déséquilibrée / Équilibrée

  // Culture
  sabouraudCulture?: string;         // Candida albicans / Levures non Candida albicans / Négative / Présence de levures / Stérile
  salmonellaShigellaCulture?: string;// Absence de germes entéropathogènes (ou précision si colonies suspectes)

  // Remarques / Germe isolé / Antibiogramme
  conclusion?: string;
  antibiogramNotes?: string;
}

export interface KopExam {
  // Pré-analytique & Renseignements (EPS)
  receptionDate?: string;
  sampleFresh?: boolean;
  sampleFixative?: boolean;
  sampleScotchTest?: boolean;
  delaySeries?: string;              // < 3 h / 1er / 2e / 3e / Contrôle post-TT (15j)
  contextTropical?: boolean;
  contextImmunodep?: boolean;
  contextOutbreak?: boolean;
  contextEosinophilia?: boolean;
  prepNoBarium?: boolean;
  prepLowFiber?: boolean;
  antiparasiticTreatment?: string;   // Non / Oui + précision

  // Examen macroscopique (Mucus déplacé ici, sans éléments non fécaux)
  color?: string;                    // Brunâtre / Jaune chamois / Marron clair / Marron foncé / Rougeâtre
  consistency?: string;              // Diarrhéique / Glairo-sanglante / Liquide / Molle / Moulée / Mousseuse / Pâteuse / Semi-diarrhéique
  mucus?: string;                    // Absence / Néant / Présence
  adultParasites?: string;           // Absence / Néant / Présence / Kystes de Giardia intestinalis / Vers adultes / Anneau(x) Taenia

  // Examen direct (microscopique)
  redBloodCells?: string;            // Absence / Assez nombreuses / Nombreuses / Présence / Quelques / Rares
  leukocytes?: string;               // Absence / Nombreux / Nombreux altérés / Quelques / Rares
  epithelialCells?: string;          // Absence / Présence
  yeasts?: string;                   // Absence / Nombreuses / Néant / Présence à l'examen direct / Quelques / Rares
  bacterialFlora?: string;           // Absence / Néant / Présence
  parasiticElements?: string;        // Absence / Néant / Positif / Traces
  charcotLeyden?: string;            // Absence / Présence
  freshAmoebaVegetative?: boolean;
  freshFlagellates?: boolean;
  freshStrongyloidesLarvae?: boolean;
  freshEggs?: boolean;
  freshCysts?: boolean;
  directNotes?: string;
  readingTime?: string;

  // Concentrations & Techniques complémentaires
  concSedimentation?: boolean;
  concMIF?: boolean;
  concBailenger?: boolean;
  scotchTestDone?: boolean;
  techniqueNotes?: string;

  // Éléments trouvés — Protozooses
  protoEhVegetative?: boolean;
  protoEhCyst?: boolean;
  protoGiardiaVegetative?: boolean;
  protoGiardiaCyst?: boolean;
  protoTrichomonas?: boolean;
  protoOther?: string;

  // Éléments trouvés — Helminthoses
  helStrongyloidesLarvae?: boolean;
  helAscarisEggs?: boolean;
  helAscarisAdult?: boolean;
  helEnterobiusEggs?: boolean;
  helEnterobiusAdult?: boolean;
  helHookworm?: boolean;
  helTrichuris?: boolean;
  helTaenia?: boolean;
  helTremSchistosoma?: boolean;
  helTremFasciola?: boolean;
  helTremDicrocoelium?: boolean;
  helOther?: string;
  noParasiteFound?: boolean;

  // Conclusion & Remarques
  conclusion?: string;
  remarks?: string;
}

export interface PusExam {
  // Nature du prélèvement
  nature?: string;              // Écoulement mamelonnaire / Liquide de ponction / Pus / Pus "Pustule" / Pus profond / Prélèvement profond + Vis

  // Examen microscopique — État frais
  leukocytes?: string;          // Absence / Peu nombreux / Rares / Quelques / Assez nombreux / Nombreux
  neutrophilsPct?: string;      // Polynucléaires neutrophiles (%) (fac.)
  lymphocytesPct?: string;      // Lymphocytes (%) (fac.)
  redBloodCells?: string;       // Absence / Peu nombreuses / Rares / Quelques / Assez nombreuses / Nombreuses
  yeasts?: string;              // Absence / Négatif / Assez nombreuses/Chp / ... / Nombreuses/Chp souvent bourgeonnantes
  mycelialFilaments?: string;   // Absence / Absents / Assez nombreux/Chp / ... / Nombreux intacts souvent en amas (fac.)
  otherElements?: string;       // Autres

  // Coloration de Gram directe
  gramEcb20?: string;           // ECB[20] (fac.) — aspect inflammatoire / frottis
  gramEcb120?: string;          // ECB[120] — absence de germes / flore polymorphe / cocci Gram+ en amas

  // Identification, Conclusion & Antibiogramme (onglet 3)
  identifiedGerm?: string;      // Identification du germe (fac.)
  conclusion?: string;          // Conclusion
  ecb200?: string;              // ECB[200] (fac.)
  antibiogramNotes?: string;    // Remarques / Germe isolé / Antibiogramme
}

export interface HemocultureExam {
  // Examen macroscopique
  aspect?: string;              // Limpide / Trouble
  turbidity?: string;           // Absence / Normale / Présence
  hemolysis?: string;           // Absence / Présence
  coagulum?: string;            // Absence / Présence

  // Examen microscopique — État frais
  leukocytes?: string;          // Absence / Néant / Présence
  germs?: string;               // Absence / Néant / Présence
  otherElements?: string;       // Autres (fac.)

  // Coloration de Gram directe
  gramHemoc140?: string;        // HEMOC[140] — aspect du frottis
  gramHemoc150?: string;        // HEMOC[150] — germes observés

  // Résultat, Conclusion & Antibiogramme (onglet 3)
  result?: string;              // ex : Culture NÉGATIVE après 7 jours d'incubation à 37 °C
  hemoc170?: string;            // HEMOC[170]
  conclusion?: string;          // Conclusion (fac.)
  antibiogramNotes?: string;    // Remarques / Germe isolé / Antibiogramme
}

export interface LcrExam {
  // Examen macroscopique
  aspect?: string;              // Clair / Clair "Eau de roche" / Louche / Trouble

  // Cytologie
  leukocytes?: string;          // /mm³
  neutrophilsPct?: string;      // Polynucléaires (%)
  lymphocytesPct?: string;      // Lymphocytes (%)
  monocytesPct?: string;        // Monocytes (%)
  redBloodCells?: string;       // Hématies (/mm³)

  // Chimie
  glucose?: string;             // g/L
  glucoseInterpretation?: string; // Ligne Interprétations
  proteins?: string;            // g/L
  chloride?: string;            // mmol/L

  // Bactériologie — Coloration de Gram directe
  gramAspect?: string;          // Coloration de Gram (aspect du frottis)
  gramLcr170?: string;          // LCR[170] (germes observés)

  // Conclusion & Antibiogramme (onglet 3)
  result?: string;              // En cours.. / Stérile après 48 h d'incubation à 37 °C
  conclusion?: string;
  antibiogramNotes?: string;    // Remarques / Germe isolé / Antibiogramme
}

export interface RhinopharyngeExam {
  // Nature du prélèvement
  nature?: string;              // Bouche / Face interne des joues / Gorge / Langue / Nez

  // État frais
  redBloodCells?: string;       // Absence / Rares / Quelques / Nombreuses
  leukocytes?: string;          // Absence / Rares / Quelques / Nombreux
  epithelialCells?: string;     // Absence / Rares / Quelques / Nombreuses

  // Coloration de Gram directe
  gramAspect?: string;          // Frottis assez inflammatoire... / Frottis non inflammatoire
  gramGerms?: string;           // Absence de germes visibles / Cocci Gram+ en chaînettes

  // Sérogroupage, Conclusion & Antibiogramme (onglet 3)
  lancefield?: string;          // Sérogroupage de Lancefield (fac.) — Groupe A / Groupe B / ...
  conclusion?: string;
  antibiogramNotes?: string;    // Remarques / Germe isolé / Antibiogramme
}

export enum TestType {
  CATALASE = 'Catalase',
  COAGULASE = 'Coagulase',
  OXIDASE = 'Oxidase',
  KLIGLER = 'Kligler (Glu/Lac/Gas/H2S)',
  MANNITOL = 'Mannitol Motility',
  UREA = 'Urea',
  INDOLE = 'Indole',
  TDA = 'TDA',
  CITRATE = 'Citrate (Simmons)',
  // Staph Specific
  NOVOBIOCIN = 'Novobiocin',
  // Strep Specific
  OPTOCHIN = 'Optochin',
  BACITRACIN = 'Bacitracin',
  CAMP = 'CAMP Test',
  BILE_ESCULIN = 'Bile Esculin',
  NACL_6_5 = 'NaCl 6.5%',
  
  GERM_TUBE = 'Test de Filamentation (Blastèse)',
  YEAST_ID = 'Identification Levure (Chromogène/Auxano)',

  VITEK = 'Vitek Automaton',
  API_20E = 'API 20E',
  API_STAPH = 'API Staph'
}

export enum TestResultValue {
  PENDING = 'Pending',
  POSITIVE = 'Positive (+)',
  NEGATIVE = 'Negative (-)',
  SENSITIVE = 'Sensitive',
  RESISTANT = 'Resistant',
  INDETERMINATE = 'Indeterminate',
  // Specific for Kligler
  ALK_ACID = 'K/A (Red/Yellow)',
  ACID_ACID = 'A/A (Yellow/Yellow)',
  ALK_ALK = 'K/K (Red/Red)',
  // Specific for Chromogenic Yeast Identification (Milieu chromogène Candida)
  CANDIDA_ALBICANS = 'Vert (C. albicans)',
  CANDIDA_TROPICALIS = 'Bleu métallique (C. tropicalis)',
  CANDIDA_KRUSEI = 'Rose sec / plat (C. krusei)',
  CANDIDA_GLABRATA = 'Mauve / Violet (C. glabrata)',
  CANDIDA_PARAPSILOSIS = 'Blanc / Crème (C. parapsilosis)',
  CANDIDA_OTHER = 'Autre couleur / espèce',
}

export interface TestEntry {
  id: string;
  type: TestType;
  result: TestResultValue;
  notes?: string;
  timestamp: number;
  gas?: boolean;
  h2s?: boolean;
  motility?: boolean;
}

export interface PlateObservation {
  id: string;
  media: string; // e.g. "Blood Agar", "MacConkey"
  morphology: string; // e.g. "S-type, creamy, beta-hemolysis"
  growth: string; // e.g. 'Pas de culture', 'Rare', 'Modérée', 'Abondante', '10⁵ UFC/mL', etc.
  smell?: string; // e.g. "Grape-like", "Putrid"
  imageUrl?: string;
  gramStatus?: GramStatus; // Coloration de Gram propre à ce milieu de culture
  tests?: TestEntry[];     // Tests biochimiques propres à ce milieu de culture
}

export interface Sample {
  id: string;
  patientId: string;
  type: SampleType;
  collectionDate: string;
  gramStatus: GramStatus;
  underAntibiotics?: boolean;
  vaginalExam?: VaginalExam;
  ecbuExam?: ECBUExam;
  coproExam?: CoproExam;
  kopExam?: KopExam;
  pusExam?: PusExam;
  hemocultureExam?: HemocultureExam;
  lcrExam?: LcrExam;
  rhinopharyngeExam?: RhinopharyngeExam;
  plates: PlateObservation[];
  tests: TestEntry[];
  aiAnalysis?: string;
  aiQuery?: string;
  aiModelUsed?: string;
  aiFallbackUsed?: boolean;
  status: 'Processing' | 'Ready for ID' | 'Completed';
}

export interface GermKnowledge {
  name: string;
  family: string;
  gram: string;
  catalase: string;
  oxidase: string;
  coagulase: string;
  mannitol: string;
  motility: string;
  citrate: string;
  urea: string;
  indole: string;
  tda: string;
  kligler: string; // Text description e.g. "A/A Gas+ H2S-"
  notes: string;
}