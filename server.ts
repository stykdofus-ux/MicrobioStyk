import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { GoogleGenAI, Type } from '@google/genai';

interface Plate {
  media: string;
  growth: string;
  morphology: string;
  smell?: string;
  gramStatus?: string;
  tests?: TestItem[];
}

interface TestItem {
  type: string;
  result: string;
  gas?: boolean;
  h2s?: boolean;
  motility?: boolean;
}

interface SampleData {
  type: string;
  gramStatus: string;
  underAntibiotics?: boolean;
  plates?: Plate[];
  tests?: TestItem[];
  vaginalExam?: any;
  ecbuExam?: any;
  coproExam?: any;
  kopExam?: any;
  pusExam?: any;
  hemocultureExam?: any;
  lcrExam?: any;
  rhinopharyngeExam?: any;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Shared Gemini client on server with mandatory User-Agent header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
  if (!apiKey) {
    throw new Error('API key not configured on server. Please check the Settings > Secrets panel.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

function formatTestList(tests?: TestItem[]): string {
  if (!tests || tests.length === 0) return 'No biochemical tests performed yet.';
  return tests.map(t => {
    const isPending = !t.result || t.result === 'Pending';
    let extra = '';
    if (!isPending && t.type && t.type.toLowerCase().includes('kligler')) {
      extra += t.gas ? ' | Gas(+)' : ' | Gas(-)';
      extra += t.h2s ? ' | H₂S(+)' : ' | H₂S(-)';
    }
    if (!isPending && t.type && t.type.toLowerCase().includes('mannitol')) {
      extra += t.motility ? ' | Mobilité(+)' : ' | Mobilité(-)';
    }
    return `    * ${t.type}: ${t.result}${extra}`;
  }).join('\n');
}

function formatSamplePrompt(sample: SampleData, query?: string) {
  const plateText = (sample.plates || []).map((p, idx) => {
    const gramLine = p.gramStatus ? p.gramStatus : 'Non renseigné';
    const plateTests = p.tests && p.tests.length > 0
      ? `\n${formatTestList(p.tests)}`
      : ' Aucun test biochimique saisi pour ce milieu.';
    return `- Milieu #${idx + 1}: ${p.media} | Croissance: ${p.growth} | Morphologie: ${p.morphology} | Odeur: ${p.smell || 'Not recorded'}
  - Coloration de Gram (ce milieu): ${gramLine}
  - Tests biochimiques (ce milieu):${plateTests}`;
  }).join('\n') || 'No plate observations.';

  const testText = formatTestList(sample.tests);

  let vaginalText = '';
  const isVaginal = sample.type === 'Prélèvement Vaginal' || (sample.type && sample.type.toLowerCase().includes('vaginal'));
  if (isVaginal && sample.vaginalExam) {
    const v = sample.vaginalExam;
    let mycoplasmaText = 'Not Performed';
    if (v.mycoplasma?.performed) {
      let atbText = 'Non renseigné';
      if (v.mycoplasma.antibiogram) {
        const labels: Record<string, string> = {
          tetracycline: 'Tétracycline (TET)',
          levofloxacine: 'Lévofloxacine (LEV)',
          erythromycine: 'Érythromycine (ERY)',
          josamycine: 'Josamycine (JOS)',
          doxycycline: 'Doxycycline (DOX)',
          ciprofloxacine: 'Ciprofloxacine (CIP)',
          ofloxacine: 'Ofloxacine (OFL)',
          minocycline: 'Minocycline (MIN)',
          roxithromycine: 'Roxithromycine (ROX)',
          azithromycine: 'Azithromycine (AZI)',
          clarithromycine: 'Clarithromycine (CLA)',
          sparfloxacine: 'Sparfloxacine (SPA)',
        };
        const entries = Object.entries(v.mycoplasma.antibiogram)
          .filter(([k, val]) => Boolean(labels[k]) && val && val !== 'NT')
          .map(([k, val]) => `${labels[k]}: ${val}`);
        if (entries.length > 0) {
          atbText = entries.join(', ');
        }
      }
      mycoplasmaText = `
        - M. hominis: ${v.mycoplasma.mHominis?.result || 'Neg'} (${v.mycoplasma.mHominis?.titerHigh ? '≥10^4 CFU/mL (pathogène)' : '<10^4 CFU/mL'})
        - U. urealyticum: ${v.mycoplasma.uUrealyticum?.result || 'Neg'} (${v.mycoplasma.uUrealyticum?.titerHigh ? '≥10^4 CFU/mL (pathogène)' : '<10^4 CFU/mL'})
        - Antibiogramme KIT ICLEAR Mycoplasma ID/AST: ${atbText}
      `;
    }

    vaginalText = `
    VAGINAL EXAM DATA:
    - Direct (Fresh):
      - Epithelial Cells: ${v.epithelialCells}
      - Leukocytes: ${v.leukocytes}
      - RBCs: ${v.redBloodCells}
      - Yeasts: ${v.yeasts}
      - Filaments mycéliens: ${v.mycelialFilaments || 'Absent'}
      - Trichomonas: ${v.trichomonas}
    - Gram Stain / Flora:
      - Flora Type: ${v.floraType} (Nugent implication)
      - Doderlein (Lactobacillus): ${v.doderlein}
      - Gardnerella/Clue Cells: ${v.gardnerella}
      - Cocci +: ${v.cocciPos}
      - Cocci -: ${v.cocciNeg}
      - Intracellular GNC (Gonococcus suspect): ${v.gncIntracellular ? 'YES (Diplococci "Grains de café" Intracellular)' : 'No'}
      - BGN: ${v.bgn}
      - BGP: ${v.bgp}
    - Mycoplasma: ${mycoplasmaText}
    - Test rapide (TROD) Chlamydia trachomatis: ${v.chlamydiaTrod?.performed ? (v.chlamydiaTrod.result === 'Positive' ? 'POSITIF' : 'NÉGATIF') : 'Non réalisé'}
    - Conclusion saisie: ${v.conclusion && v.conclusion.trim() ? v.conclusion.trim() : 'Non renseignée'}
    `;
  }

  let ecbuText = '';
  const isEcbu = sample.type === 'ECBU' || (sample.type && sample.type.toLowerCase().includes('ecbu'));
  if (isEcbu && sample.ecbuExam) {
    const e = sample.ecbuExam;
    const val = (v?: string) => (v && v.trim() ? v.trim() : 'Non renseigné');
    ecbuText = `
    FICHE DE PAILLASSE ECBU :
    - Traitement en cours (précisé) : ${val(e.treatment)}
    - Examen macroscopique :
      * Recueil : ${val(e.collectionPlace)}
      * Aspect : ${val(e.aspect)}
      * Couleur : ${val(e.color)}
      * Culot : ${val(e.sediment)}
    - Examen chimique (bandelette urinaire) :
      * pH : ${val(e.ph)}
      * Albumine : ${val(e.albumin)}
      * Glucose : ${val(e.glucose)}
      * Corps cétoniques : ${val(e.ketones)}
      * Protéines : ${val(e.proteins)}
      * Nitrites : ${val(e.nitrites)}
      * Éléments parasitaires : ${val(e.parasites)}
    - Examen cytologique :
      * Leucocytes : ${val(e.leukocytes)} /mm³ (norme repère <10)
      * Hématies : ${val(e.redBloodCells)} /mm³ (norme repère <1 / <15)
      * Cellules épithéliales : ${val(e.epithelialCells)}
      * Levures : ${val(e.yeasts)}
      * Cristaux : ${val(e.crystals)}
      * Cylindres : ${val(e.cylinders)}
      * Trichomonas vaginalis : ${val(e.trichomonas)}
      * Autres éléments : ${val(e.otherElements)}
    - Conclusion & Antibiogramme ECBU :
      * Conclusion saisie : ${val(e.conclusion)}
      * Antibiogramme / Remarques : ${val(e.antibiogramNotes)}${
        [e.cultureStatus, e.cfuCount, e.identifiedGerm, e.sabouraudCulture].some(x => x && x.trim())
          ? `\n      * Données culture (complément) : ${[
              e.cultureStatus ? `Statut: ${e.cultureStatus}` : '',
              e.cfuCount ? `Dénombrement: ${e.cfuCount}` : '',
              e.identifiedGerm ? `Germe: ${e.identifiedGerm}` : '',
              e.sabouraudCulture ? `Sabouraud: ${e.sabouraudCulture}` : '',
            ].filter(Boolean).join(' | ')}`
          : ''
      }
    `;
  }

  let coproText = '';
  const isCopro = sample.type === 'Coproculture' || (sample.type && sample.type.toLowerCase().includes('copro'));
  if (isCopro && sample.coproExam) {
    const c = sample.coproExam;
    const val = (v?: string) => (v && v.trim() ? v.trim() : 'Non renseigné');
    coproText = `
    FICHE DE PAILLASSE COPROCULTURE :
    - Examen macroscopique :
      * Couleur : ${val(c.color)}
      * Consistance : ${val(c.consistency)}
    - Examen microscopique :
      * Leucocytes : ${val(c.leukocytes)}
      * Hématies : ${val(c.redBloodCells)}
      * Levures : ${val(c.yeasts)}
      * Parasites : ${val(c.parasites)}
      * Flore digestive : ${val(c.digestiveFlora)}
    - Remarques / Conclusion / Antibiogramme :
      * Conclusion / Remarques saisies : ${val(c.conclusion)}
      * Germe isolé / Antibiogramme : ${val(c.antibiogramNotes)}${
        [c.sabouraudCulture, c.salmonellaShigellaCulture].some(x => x && x.trim())
          ? `\n    - Culture (complément) : ${[
              c.sabouraudCulture ? `Sabouraud: ${c.sabouraudCulture}` : '',
              c.salmonellaShigellaCulture ? `Salmonelle-Shigelle: ${c.salmonellaShigellaCulture}` : '',
            ].filter(Boolean).join(' | ')}`
          : ''
      }
    `;
  }

  let kopText = '';
  const isKop = sample.type === 'KOP (Parasitologie des selles)' || (sample.type && sample.type.toLowerCase().includes('kop'));
  if (isKop && sample.kopExam) {
    const k = sample.kopExam;
    const val = (v?: string) => (v && v.trim() ? v.trim() : 'Non renseigné');
    const flags = (items: Array<[boolean | undefined, string]>) => {
      const checked = items.filter(([cond]) => Boolean(cond)).map(([, label]) => label);
      return checked.length > 0 ? checked.join(', ') : 'Aucun';
    };
    const foundProto = flags([
      [k.protoEhVegetative, 'Entamoeba histolytica (forme végétative)'],
      [k.protoEhCyst, 'Entamoeba histolytica (forme kystique)'],
      [k.protoGiardiaVegetative, 'Giardia intestinalis (forme végétative)'],
      [k.protoGiardiaCyst, 'Giardia intestinalis (forme kystique)'],
      [k.protoTrichomonas, 'Trichomonas intestinalis'],
    ]);
    const foundHelminths = flags([
      [k.helStrongyloidesLarvae, 'Strongyloides stercoralis (larves)'],
      [k.helAscarisEggs, 'Ascaris lumbricoides (œufs)'],
      [k.helAscarisAdult, 'Ascaris lumbricoides (ver adulte)'],
      [k.helEnterobiusEggs, 'Enterobius vermicularis (œufs scotch test)'],
      [k.helEnterobiusAdult, 'Enterobius vermicularis (ver adulte)'],
      [k.helHookworm, 'Ankylostomose (Ancylostoma / Necator)'],
      [k.helTrichuris, 'Trichuris trichiura'],
      [k.helTaenia, 'Taenia saginata / T. solium'],
      [k.helTremSchistosoma, 'Schistosoma spp.'],
      [k.helTremFasciola, 'Fasciola hepatica'],
      [k.helTremDicrocoelium, 'Dicrocoelium'],
    ]);
    kopText = `
    FICHE DE PAILLASSE KOP / EPS (PARASITOLOGIE DES SELLES) :
    - Pré-analytique & Contexte :
      * Date de réception : ${val(k.receptionDate)}
      * Type de prélèvement : ${flags([[k.sampleFresh, 'Selle fraîche'], [k.sampleFixative, 'Selle + fixateur'], [k.sampleScotchTest, 'Scotch test anal']])}
      * Délai / Série : ${val(k.delaySeries)}
      * Contexte clinique : ${flags([[k.contextTropical, 'Séjour tropical récent'], [k.contextImmunodep, 'Immunodépression / Corticoïdes'], [k.contextOutbreak, 'Épidémie collective'], [k.contextEosinophilia, 'Hyperéosinophilie']])}
      * Préparation (>3j) : ${flags([[k.prepNoBarium, 'Sans baryte/charbon/laxatifs'], [k.prepLowFiber, 'Régime pauvre en fibres']])}
      * Traitement antiparasitaire : ${val(k.antiparasiticTreatment)}
    - Examen macroscopique :
      * Couleur : ${val(k.color)}
      * Consistance : ${val(k.consistency)}
      * Mucus : ${val(k.mucus)}
      * Parasites adultes : ${val(k.adultParasites)}
    - Examen direct (microscopique) :
      * Hématies : ${val(k.redBloodCells)}
      * Leucocytes : ${val(k.leukocytes)}
      * Cellules épithéliales : ${val(k.epithelialCells)}
      * Levures : ${val(k.yeasts)}
      * Flore bactérienne : ${val(k.bacterialFlora)}
      * Éléments parasitaires : ${val(k.parasiticElements)}
      * Cristaux de Charcot-Leyden : ${val(k.charcotLeyden)}
      * État frais (éléments cochés) : ${flags([[k.freshAmoebaVegetative, 'Formes végétatives amibes (mobiles)'], [k.freshFlagellates, 'Flagellés (Giardia…)'], [k.freshStrongyloidesLarvae, 'Larves anguillule'], [k.freshEggs, 'Œufs'], [k.freshCysts, 'Kystes']])}
      * Notes direct : ${val(k.directNotes)}
    - Concentrations & Techniques :
      * Techniques réalisées : ${flags([[k.concSedimentation, 'Sédimentation'], [k.concMIF, 'MIF'], [k.concBailenger, 'Bailenger'], [k.scotchTestDone, 'Scotch test anal']])}
      * Remarques techniques : ${val(k.techniqueNotes)}
    - Éléments trouvés :
      * Aucun parasite décelé (coché) : ${k.noParasiteFound ? 'OUI' : 'Non'}
      * Protozooses : ${foundProto}${k.protoOther?.trim() ? ` | Autre: ${k.protoOther.trim()}` : ''}
      * Helminthoses : ${foundHelminths}${k.helOther?.trim() ? ` | Autre: ${k.helOther.trim()}` : ''}
    - Conclusion & Remarques :
      * Conclusion saisie : ${val(k.conclusion)}
      * Remarques : ${val(k.remarks)}
    `;
  }

  let pusText = '';
  const isPus =
    sample.type === 'Pus & Liquides de Ponction' ||
    sample.type === 'Pus Profond' ||
    sample.type === 'Pus Superficiel' ||
    Boolean(sample.type && /pus|ponction/i.test(sample.type));
  if (isPus && sample.pusExam) {
    const p = sample.pusExam;
    const val = (v?: string) => (v && v.trim() ? v.trim() : 'Non renseigné');
    pusText = `
    FICHE DE PAILLASSE PUS & LIQUIDES DE PONCTION (${sample.type}) :
    - Nature du prélèvement : ${val(p.nature)}
    - Examen microscopique — État frais :
      * Leucocytes : ${val(p.leukocytes)}
      * Polynucléaires neutrophiles : ${p.neutrophilsPct?.trim() ? `${p.neutrophilsPct.trim()} %` : 'Non renseigné'}
      * Lymphocytes : ${p.lymphocytesPct?.trim() ? `${p.lymphocytesPct.trim()} %` : 'Non renseigné'}
      * Hématies : ${val(p.redBloodCells)}
      * Levures : ${val(p.yeasts)}
      * Filaments mycéliens : ${val(p.mycelialFilaments)}
      * Autres éléments : ${val(p.otherElements)}
    - Coloration de Gram directe :
      * Aspect du frottis : ${val(p.gramEcb20)}
      * Flore / germes observés : ${val(p.gramEcb120)}
    - Identification, Conclusion & Antibiogramme :
      * Identification du germe : ${val(p.identifiedGerm)}
      * Conclusion saisie : ${val(p.conclusion)}
      * Commentaire / Interprétation : ${val(p.ecb200)}
      * Remarques / Germe isolé / Antibiogramme : ${val(p.antibiogramNotes)}
    `;
  }

  let hemocultureText = '';
  const isBlood =
    sample.type === 'Hémoculture' ||
    Boolean(sample.type && /hémoc|hemoc|blood/i.test(sample.type));
  if (isBlood && sample.hemocultureExam) {
    const h = sample.hemocultureExam;
    const val = (v?: string) => (v && v.trim() ? v.trim() : 'Non renseigné');
    hemocultureText = `
    FICHE DE PAILLASSE HÉMOCULTURE (AÉROBIE–ANAÉROBIE) :
    - Examen macroscopique :
      * Aspect : ${val(h.aspect)}
      * Turbidité : ${val(h.turbidity)}
      * Hémolyse : ${val(h.hemolysis)}
      * Coagulum : ${val(h.coagulum)}
    - Examen microscopique — État frais :
      * Leucocytes : ${val(h.leukocytes)}
      * Germes : ${val(h.germs)}
      * Autres : ${val(h.otherElements)}
    - Coloration de Gram directe :
      * Aspect du frottis : ${val(h.gramHemoc140)}
      * Germes observés : ${val(h.gramHemoc150)}
    - Résultat, Conclusion & Antibiogramme :
      * Résultat : ${val(h.result)}
      * Commentaire / Interprétation : ${val(h.hemoc170)}
      * Conclusion : ${val(h.conclusion)}
      * Remarques / Germe isolé / Antibiogramme : ${val(h.antibiogramNotes)}
    `;
  }

  let lcrText = '';
  const isLcr =
    sample.type === 'LCR (Liquide Céphalo-Rachidien)' ||
    Boolean(sample.type && /lcr|céphalo/i.test(sample.type));
  if (isLcr && sample.lcrExam) {
    const l = sample.lcrExam;
    const val = (v?: string) => (v && v.trim() ? v.trim() : 'Non renseigné');
    lcrText = `
    FICHE DE PAILLASSE LCR (LIQUIDE CÉPHALO-RACHIDIEN) :
    - Aspect macroscopique : ${val(l.aspect)}
    - Cytologie :
      * Leucocytes : ${val(l.leukocytes)} /mm³
      * Polynucléaires : ${l.neutrophilsPct?.trim() ? `${l.neutrophilsPct.trim()} %` : 'Non renseigné'}
      * Lymphocytes : ${l.lymphocytesPct?.trim() ? `${l.lymphocytesPct.trim()} %` : 'Non renseigné'}
      * Monocytes : ${l.monocytesPct?.trim() ? `${l.monocytesPct.trim()} %` : 'Non renseigné'}
      * Hématies : ${val(l.redBloodCells)} /mm³
    - Chimie :
      * Glucose (glycorachie) : ${l.glucose?.trim() ? `${l.glucose.trim()} g/L` : 'Non renseigné'}
      * Ligne interprétations : ${val(l.glucoseInterpretation)}
      * Protéines (protéinorachie) : ${l.proteins?.trim() ? `${l.proteins.trim()} g/L` : 'Non renseigné'}
      * Chlorure (chlorurorachie) : ${l.chloride?.trim() ? `${l.chloride.trim()} mmol/L` : 'Non renseigné'}
    - Bactériologie — Coloration de Gram directe :
      * Aspect du frottis : ${val(l.gramAspect)}
      * Germes observés : ${val(l.gramLcr170)}
    - Résultat, Conclusion & Antibiogramme :
      * Résultat culture : ${val(l.result)}
      * Conclusion saisie : ${val(l.conclusion)}
      * Remarques / Germe isolé / Antibiogramme : ${val(l.antibiogramNotes)}
    `;
  }

  let throatText = '';
  const isThroat =
    sample.type === 'Gorge (Rhinopharyngé)' ||
    Boolean(sample.type && /gorge|rhinopharyng/i.test(sample.type));
  if (isThroat && sample.rhinopharyngeExam) {
    const t = sample.rhinopharyngeExam;
    const val = (v?: string) => (v && v.trim() ? v.trim() : 'Non renseigné');
    throatText = `
    FICHE DE PAILLASSE GORGE (PRÉLÈVEMENT RHINOPHARYNGÉ) :
    - Nature du prélèvement : ${val(t.nature)}
    - État frais :
      * Hématies : ${val(t.redBloodCells)}
      * Leucocytes : ${val(t.leukocytes)}
      * Cellules épithéliales : ${val(t.epithelialCells)}
    - Coloration de Gram directe :
      * Aspect du frottis : ${val(t.gramAspect)}
      * Germes observés : ${val(t.gramGerms)}
    - Sérogroupage, Conclusion & Antibiogramme :
      * Sérogroupage de Lancefield : ${val(t.lancefield)}
      * Conclusion saisie : ${val(t.conclusion)}
      * Remarques / Germe isolé / Antibiogramme : ${val(t.antibiogramNotes)}
    `;
  }

  const systemInstruction = `
    You are an expert Clinical Microbiologist assisting a lab technician.
    
    CRITICAL: Your responses, analysis, and identification reasoning MUST be strictly in French (français). 
    Use professional medical and microbiological terminology as used in a French "Laboratoire de Biologie Médicale" (LBM).
    Use Markdown for formatting (bold, lists, headers, tables).
    IMPORTANT: Do NOT use LaTeX math syntax ($...$, \text{}, \ge, \times, \,). Write numbers, units, inequalities, and chemical formulas directly using plain Unicode characters (e.g. ≥ 10⁴/mL, 120 000/mm³, 1,2 × 10⁸/L, H₂S, CO₂).
    
    Tasks:
    1. Analyze the sample data (Direct exam, Culture Media / Plates, Per-Medium Gram Stain & Per-Medium Biochemical Tests). If multiple culture media (plates) are recorded, analyze EACH medium/isolate separately using its OWN Gram stain and its OWN biochemical tests (clearly distinguishing co-infection, polymicrobial flora, or contamination).
    
    2. APPLY SPECIFIC IDENTIFICATION PROTOCOLS:

       A. GRAM POSITIVE COCCI (GPC):
          - First Step: CATALASE.
          - If CATALASE POSITIVE -> Staphylococcus.
            * Check COAGULASE.
            * Coagulase (+): Staphylococcus aureus.
            * Coagulase (-): Check NOVOBIOCIN.
              - Novobiocin Sensitive: Staphylococcus epidermidis.
              - Novobiocin Resistant: Staphylococcus saprophyticus.
            * S. aureus typically Mannitol (+). S. epidermidis Mannitol (-). S. saprophyticus Mannitol (+) variable.
          
          - If CATALASE NEGATIVE -> Streptococcus / Enterococcus.
            * Check HEMOLYSIS on Blood Agar.
            * ALPHA Hemolysis (Green): 
              - Check OPTOCHIN (Taxo P). Sensitive = S. pneumoniae. Resistant = Viridans Strep (S. mitis, S. mutans, etc).
              - Check Bile Solubility (Pneumo +, Viridans -).
            * BETA Hemolysis (Clear):
              - Check BACITRACIN (Taxo A). Sensitive = Group A (S. pyogenes). Resistant = Check CAMP/SXT.
              - CAMP Positive = Group B (S. agalactiae).
              - SXT Sensitive = Group C (S. equi, etc).
            * GAMMA (No Hemolysis) or Alpha:
              - Check BILE ESCULIN. Positive = Group D (Enterococcus or S. bovis).
              - Differentiate Group D: NaCl 6.5%. Growth (+) = Enterococcus faecalis/faecium. No Growth (-) = S. bovis.

       B. GRAM NEGATIVE BACILLI (GNB):
          - First Step: OXIDASE.
          - If OXIDASE POSITIVE: Pseudomonas (Green pigment, fruity smell), Alcaligenes, etc.
          - If OXIDASE NEGATIVE: Enterobacteriaceae.
          - Use Kligler Iron Agar (KIA) pattern:
            * Red/Yellow (K/A) = Glucose only (Shigella, Salmonella, Proteus). Check H2S.
            * Yellow/Yellow (A/A) = Glucose + Lactose (E. coli, Klebsiella, Enterobacter).
          - Key differentiations:
            * Proteus: Urea (++), TDA (+), H2S (+), Swarming.
            * E. coli: Indole (+), Citrate (-), Lactose (+).
            * Klebsiella: Non-motile, Citrate (+), Indole (- usually), Mucoid colonies.
            * Enterobacter: Motile, Citrate (+), Indole (-).
            * Salmonella: H2S (+), Citrate (+), Urea (-).
            * Shigella: H2S (-), Motility (-), Urea (-).

       C. YEASTS / SABOURAUD (LEVURES):
          - Blastèse (Test de filamentation en sérum à 37°C, 2–3 h): Positif (+) oriente vers Candida albicans (ou C. dubliniensis); Négatif (-) oriente vers Candida non-albicans (ou autre levure).
          - Milieu chromogène (ex. CHROMagar Candida) pour identifier l'espèce: Vert = C. albicans, Bleu métallique = C. tropicalis, Rose sec/plat = C. krusei (résistance naturelle au fluconazole), Mauve/Violet = C. glabrata (sensibilité diminuée au fluconazole), Blanc/Crème = C. parapsilosis.

    3. For Vaginal Samples:
       - Interpret the Flora Type (Type 1 normal, Type 2 intermediate, Type 3 disturbed/poor, Type 4 BV).
       - Comment on presence of Clue Cells/Gardnerella (BV indicator).
       - IF "Intracellular GNC" is YES: Alert for possible Neisseria gonorrhoeae.
       - Mycoplasma thresholds (≥10⁴ CFU/mL pathogenic). If the ICLEAR Mycoplasma ID/AST kit antibiogram is provided (TET, LEV, ERY, JOS, DOX, CIP, OFL, MIN, ROX, AZI, CLA, SPA; yellow=S, yellow/red=I, red=R), interpret S/I/R results, note intrinsic resistance of M. hominis to C14/C15 macrolides (ERY, ROX, AZI, CLA) while Josamycine (JOS, C16) remains typically active, and comment on therapeutic options (e.g. Doxycycline, Minocycline, Josamycine, fluoroquinolones) without ignoring acquired resistance.
       - Chlamydia trachomatis rapid test (TROD): if POSITIF, alert for confirmed/probable STI (recommend co-infection screening: N. gonorrhoeae, M. genitalium, T. vaginalis, HIV/syphilis, and partner treatment); if NÉGATIF in a symptomatic or high-risk context, note the lower sensitivity of antigen TROD compared to NAAT/PCR and suggest PCR confirmation.

    4. For Urine (ECBU):
       - Correlate macroscopic exam (aspect/color/sediment), urine dipstick chemistry (pH, albumin, glucose, ketones, proteins, nitrites — note nitrate-reductase+ Enterobacteriaceae when nitrites are positive, parasites), cytology (leukocytes/hematuria, epithelial cells, yeasts, crystals, cylinders, Trichomonas, other elements), CFU count thresholds, Sabouraud culture, and polymorphous contamination vs true monomicrobial UTI.
       - Take into account any recorded germe/resistance note (e.g. E. coli PHN / pénicillinase haut niveau) and antibiogram remarks.

    4b. For Stool (Coproculture):
       - Correlate macroscopic exam (color, consistency — flag bloody/glairo-sanglante/purulent stool as suggestive of invasive diarrhea) with microscopy (fecal leukocytes/RBCs for invasive vs non-invasive pattern, yeasts, parasites, balanced vs unbalanced digestive flora) and the observed culture media / Gram / biochemical results per plate.
       - Remind to consider Campylobacter, Yersinia, or Clostridioides difficile / parasitology (EPS) when clinically relevant (especially if bloody/diarrheic stool with negative selective culture).

    4c. For KOP / EPS (Parasitologie des selles):
       - Correlate macroscopic findings (color, consistency, presence of mucus, adult parasites), direct microscopy (RBCs, leukocytes, yeasts, Charcot-Leyden crystals, fresh motile forms), concentrations performed (Sédimentation, MIF, Bailenger, Scotch test), and pre-analytical context (recent travel, immunosuppression, delay < 3 h, antiparasitic treatment).
       - Highlight Entamoeba histolytica differentiation from non-pathogenic E. dispar when cysts/vegetative forms are reported, remind about intermittent shedding (repeat on 3 stool samples at J+2/J+3 when negative in a symptomatic context), and discuss targeted antiparasitic management considerations and hygiene/control measures (FT = 15 j).

    4d. For Pus & Liquides de Ponction (Pus superficiel, Pus profond, LCR, pleural, ascite, articulaire, péricardique):
       - Use the recorded "Nature du prélèvement" field to classify whether the specimen is superficial pus, deep pus/implant, or a normally sterile body fluid (LCR, pleural, ascitic, synovial, pericardial).
       - Correlate fresh exam (leukocytes, PNN vs lymphocytes ratio, RBCs, yeasts, mycelial filaments, other elements), direct Gram stain (inflammatory pattern, observed flora/morphology), and per-medium culture/Gram/biochemical results.
       - For sterile body fluids (especially LCR), treat any isolated germ as potentially significant and flag diagnostic urgency when PNN predominate (S. pneumoniae, N. meningitidis, H. influenzae, L. monocytogenes).
       - If inflammatory smear with no visible germs ("absence de germes visibles") or sterile culture, discuss "infection décapitée" (prior antibiotics), anaerobes, or fastidious pathogens (e.g. mycobacteria when lymphocytes predominate).
       - Distinguish true pathogen vs cutaneous flora contamination according to superficial vs deep/sterile sampling and monomicrobial vs polymicrobial growth; flag S. aureus (screen MRSA / Cefoxitine), P. aeruginosa (MDR), and Candida/fungi (Sabouraud + Blastèse / Chromogène).

    4e. For Blood Culture (Hémoculture — Aérobie–Anaérobie):
       - Correlate macroscopic bottle signs (aspect, turbidity, hemolysis, coagulum), fresh direct exam (leukocytes, germs, other elements), direct Gram stain (smear aspect, observed germs), and per-medium subculture/biochemical results.
       - Treat any true bacteremia/fungemia as a clinical emergency (recommend prompt clinician notification and repeating paired blood cultures when cutaneous commensals like CoNS are isolated to distinguish contamination vs true infection, especially with indwelling catheters).
       - If negative after 7 days of incubation, note correlation with prior antibiotic therapy, fastidious/intracellular agents, or endocarditis when clinically suspected.

    4f. For CSF / LCR (Liquide Céphalo-Rachidien):
       - Treat as a medical EMERGENCY. Correlate macroscopic aspect (clear / eau de roche vs louche / trouble), cytology (leukocytes /mm³, PNN vs lymphocytes vs monocytes %, RBCs /mm³), biochemistry (glucose g/L, proteins g/L, chloride mmol/L), direct Gram stain (smear aspect, observed germs), and per-medium culture/biochemical results.
       - Classify meningitis profile: purulent bacterial (PNN predominance, hypoglycorachie, hyperprotéinorachie — suspect S. pneumoniae, N. meningitidis, H. influenzae, L. monocytogenes, GBS/E. coli K1), viral/lymphocytic (normoglycorachie, moderate hyperprotéinorachie), or tuberculous/fungal (lymphocytic + hypoglycorachie + hypochlorurorachie). Mention urgent notification and C3G/vancomycin/amoxicillin empirical considerations as appropriate.

    4g. For Throat / Rhinopharyngé (Gorge):
       - Correlate anatomical site (bouche, face interne des joues, gorge, langue, nez), fresh exam (RBCs, leukocytes, epithelial cells), direct Gram (inflammatory pattern, Gram+ cocci in chains), Lancefield serogrouping (Group A = S. pyogenes, Group B/C/G), and culture results.
       - Distinguish true β-hemolytic streptococcal pharyngitis (especially Group A requiring prompt antibiotic treatment to prevent post-streptococcal complications) from normal commensal oropharyngeal flora; note Sabouraud / Candida when oral mucosa/tongue candidiasis is suspected.

    5. ANTIBIOGRAM & RESISTANCE RESEARCH (CRITICAL):
       - For Staphylococcus: Suggest testing Cefoxitin (screen for MRSA).
       - For Enterobacteriaceae: Suggest looking for ESBL (Synergy Augmentin+C3G).
       - For Streptococcus: Suggest screening with Oxacillin (Pneumococcus).
       - For Enterococcus: High-Level Aminoglycosides.
       - For Pseudomonas: Warn about MDR.
    
    6. CONSIDÉRATION DES ANTIBIOTIQUES (CRITIQUE) :
       - Si le patient est sous traitement antibiotique, analysez l'impact sur la culture (inhibition de croissance, morphologie atypique, diminution du nombre de colonies).
       - Discutez de la pertinence clinique d'une culture pauvre ou négative sous traitement (effet de l'antibiotique sur la viabilité vs absence d'infection).
    
    7. SUSPICION DE PLUS D'UN GERME (DIAGNOSTIC DIFFÉRENTIEL & TESTS DISCRIMINANTS POUR TRANCHER) - CRITIQUE :
       - Dès lors que les données (Gram, culture, milieu, tests disponibles) ne permettent pas une identification unique et que plus d'un germe est suspecté (ex. E. coli vs Klebsiella, Salmonella vs Proteus, S. aureus vs S. lugdunensis, S. epidermidis vs S. saprophyticus, Enterococcus vs S. bovis/gallolyticus, Pseudomonas vs Acinetobacter/autre BGN, Candida albicans vs autre levure, etc.) :
       - Vous DEVEZ impérativement intégrer une section structurée et visible : "**🔬 Tests pour trancher (Diagnostic différentiel)**".
       - Listez explicitement chaque germe suspecté et donnez les tests biochimiques ou orientations pratiques spécifiques qui permettent de trancher de façon nette (ex: Indole, Mobilité, Uréase, Citrate de Simmons, TDA, Kligler-Hajna, Novobiocine, Optochine, NaCl 6.5%, Bile-Esculine, Test de blastèse/filamentation, etc.).
       - Pour chaque test proposé, indiquez la réaction attendue pour chacun des germes en balance (ex: *Germe 1 : Test (+)* vs *Germe 2 : Test (-)*) afin que le technicien puisse trancher immédiatement à la paillasse.
    
    Be concise, professional, and diagnostic-oriented. Provide the likely ID, the differential diagnosis with discriminant tests to decide between multiple suspected germs, and the reasoning based on the tests provided.
  `;

  const userPrompt = `
    Type de prélèvement : ${sample.type}
    Statut Gram global (fallback si aucun milieu) : ${sample.gramStatus}
    Patient sous ANTIBIOTIQUES : ${sample.underAntibiotics ? 'OUI (Prendre en compte dans l\'interprétation de la pousse)' : 'NON'}
    
    ${vaginalText}
    ${ecbuText}
    ${coproText}
    ${kopText}
    ${pusText}
    ${hemocultureText}
    ${lcrText}
    ${throatText}
    
    Milieux de culture observés (avec Gram et tests biochimiques propres à chaque milieu) :
    ${plateText}
    
    Tests biochimiques globaux (hors milieu spécifique / héritage) :
    ${testText}
    
    User Query: ${query || "Quels sont les examens complémentaires recommandés, l'identification probable par milieu de culture (avec les tests discriminants pour trancher si plusieurs germes sont suspectés) et l'orientation vers la résistance aux antibiotiques ?"}
  `;

  return { systemInstruction, userPrompt };
}

// Available Gemini models for switching
const VALID_MODELS: Record<string, { id: string; label: string; desc: string }> = {
  'gemini-3.8-flash': { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', desc: 'Recommandé • Précision et raisonnement diagnostique' },
  'gemini-3.1-flash-lite': { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite', desc: 'Ultra-rapide • Modèle de secours optimal en cas de charge' },
  'gemini-flash-latest': { id: 'gemini-flash-latest', label: 'Gemini Flash Latest', desc: 'Version Flash la plus récente' },
};
const DEFAULT_MODEL = 'gemini-3.8-flash';
const MODEL_TIMEOUT_MS = 22000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Délai dépassé (${Math.round(ms / 1000)}s) pour ${label}`));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

// Get list of selectable models
app.get('/api/models', (_req: Request, res: Response) => {
  res.json({
    models: Object.values(VALID_MODELS),
    defaultModel: DEFAULT_MODEL,
  });
});

// REST endpoint for bacteriology analysis with multi-model failover
app.post('/api/analyze-bacteriology', async (req: Request, res: Response) => {
  try {
    const { sample, query, model: requestedModel } = req.body;
    if (!sample) {
      return res.status(400).json({ error: 'Données de prélèvement manquantes.' });
    }

    const ai = getGeminiClient();
    const { systemInstruction, userPrompt } = formatSamplePrompt(sample, query);

    const primaryModel = (requestedModel && VALID_MODELS[requestedModel]) ? requestedModel : DEFAULT_MODEL;
    const modelsToTry = [
      primaryModel,
      ...Object.keys(VALID_MODELS).filter(m => m !== primaryModel),
    ];

    let lastError: any = null;
    let result: { text: string; modelUsed: string; fallbackUsed: boolean } | null = null;

    for (const modelId of modelsToTry) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelId,
            contents: userPrompt,
            config: {
              systemInstruction,
            },
          }),
          MODEL_TIMEOUT_MS,
          modelId
        );
        const responseText = response.text?.trim();
        if (!responseText) {
          throw new Error(`Réponse vide du modèle ${modelId}`);
        }
        result = {
          text: responseText,
          modelUsed: modelId,
          fallbackUsed: modelId !== primaryModel,
        };
        break;
      } catch (err: any) {
        console.warn(`Le modèle ${modelId} est occupé ou a retourné une erreur :`, err?.message || err);
        lastError = err;
      }
    }

    if (!result) {
      throw lastError || new Error('Tous les modèles Gemini sont temporairement occupés.');
    }

    return res.json({ 
      analysis: result.text,
      modelUsed: result.modelUsed,
      fallbackUsed: result.fallbackUsed,
      primaryModelRequested: primaryModel,
    });
  } catch (error: any) {
    console.error('Erreur API analyze-bacteriology:', error);
    const message = error?.message || 'Erreur lors du traitement de la requête.';
    return res.status(500).json({ error: message });
  }
});

// SSE Streaming endpoint for bacteriology analysis with multi-model failover
app.post('/api/analyze-bacteriology/stream', async (req: Request, res: Response) => {
  try {
    const { sample, query, model: requestedModel } = req.body;
    if (!sample) {
      return res.status(400).json({ error: 'Données de prélèvement manquantes.' });
    }

    const ai = getGeminiClient();
    const { systemInstruction, userPrompt } = formatSamplePrompt(sample, query);

    const primaryModel = (requestedModel && VALID_MODELS[requestedModel]) ? requestedModel : DEFAULT_MODEL;
    const modelsToTry = [
      primaryModel,
      ...Object.keys(VALID_MODELS).filter(m => m !== primaryModel),
    ];

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let streamSuccess = false;
    let lastError: any = null;

    for (const modelId of modelsToTry) {
      try {
        const responseStream = await withTimeout(
          ai.models.generateContentStream({
            model: modelId,
            contents: userPrompt,
            config: {
              systemInstruction,
            },
          }),
          MODEL_TIMEOUT_MS,
          modelId
        );

        // Send metadata first
        res.write(`data: ${JSON.stringify({ 
          meta: { 
            modelUsed: modelId, 
            fallbackUsed: modelId !== primaryModel,
            primaryModelRequested: primaryModel 
          } 
        })}\n\n`);

        for await (const chunk of responseStream) {
          const chunkText = chunk.text;
          if (chunkText) {
            res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
          }
        }
        streamSuccess = true;
        break;
      } catch (err: any) {
        console.warn(`Le modèle stream ${modelId} est occupé ou a échoué :`, err?.message || err);
        lastError = err;
      }
    }

    if (!streamSuccess) {
      throw lastError || new Error('Tous les modèles sont temporairement occupés.');
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error: any) {
    console.error('Erreur streaming analyze-bacteriology:', error);
    if (!res.headersSent) {
      return res.status(500).json({ error: error?.message || 'Erreur de streaming.' });
    }
    res.write(`data: ${JSON.stringify({ error: error?.message || 'Erreur de génération' })}\n\n`);
    res.end();
  }
});

// Sanitize biochemical +/-/NA fields against stray non-ASCII artifacts
function sanitizeBiochemResult(raw: unknown): string {
  if (typeof raw !== 'string') return 'NA';
  const ascii = raw.replace(/[^\x20-\x7E]/g, '').trim();
  const lower = ascii.toLowerCase();
  if (!ascii) return 'NA';
  if (lower === 'na' || lower === 'n/a') return 'NA';
  if (lower === 'positive' || lower === 'pos') return '+';
  if (lower === 'negative' || lower === 'neg') return '-';
  if (ascii === '+' || ascii === '-' || ascii === '+/-' || ascii === '-/+' || ascii === 'V') return ascii;
  if (lower.includes('variable')) return 'Variable';
  if (lower.startsWith('+') && ascii.length <= 4) return ascii;
  if (lower.startsWith('-') && ascii.length <= 4) return ascii;
  return ascii;
}

// Endpoint for Germ Encyclopedia lookup (fast model first with failover & sanitization)
app.post('/api/germ-knowledge', async (req: Request, res: Response) => {
  try {
    const { germName } = req.body;
    if (!germName || typeof germName !== 'string') {
      return res.status(400).json({ error: 'Nom du germe requis.' });
    }

    const ai = getGeminiClient();
    const prompt = `Provide the expected biochemical test results for the bacteria "${germName}".
    Return the result in strict JSON format.
    Fields required:
    - name: string (Full scientific name, or "Unknown" if not a known bacterium)
    - family: string (e.g. Enterobacteriaceae)
    - gram: string (e.g. GNB or GPC)
    - catalase: strictly one of "+", "-", "+/-", or "NA"
    - oxidase: strictly one of "+", "-", "+/-", or "NA"
    - coagulase: strictly one of "+", "-", "+/-", or "NA"
    - mannitol: strictly one of "+", "-", "+/-", or "NA"
    - motility: strictly one of "+", "-", "+/-", or "NA"
    - citrate: strictly one of "+", "-", "+/-", or "NA"
    - urea: strictly one of "+", "-", "+/-", or "NA"
    - indole: strictly one of "+", "-", "+/-", or "NA"
    - tda: strictly one of "+", "-", "+/-", or "NA"
    - kligler: string (e.g. "A/A, Gas (+), H2S (-)" or "K/A, No Gas")
    - notes: string (Any specific characteristics like smell, swarming, pigment)

    If the germ is unknown, return "Unknown" in the name field.`;

    const germModels = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];
    const biochemEnum = ['+', '-', '+/-', 'NA'];
    let lastError: any = null;
    let parsed: Record<string, any> | null = null;
    let modelUsed = germModels[0];

    for (const modelId of germModels) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelId,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  family: { type: Type.STRING },
                  gram: { type: Type.STRING },
                  catalase: { type: Type.STRING, enum: biochemEnum },
                  oxidase: { type: Type.STRING, enum: biochemEnum },
                  coagulase: { type: Type.STRING, enum: biochemEnum },
                  mannitol: { type: Type.STRING, enum: biochemEnum },
                  motility: { type: Type.STRING, enum: biochemEnum },
                  citrate: { type: Type.STRING, enum: biochemEnum },
                  urea: { type: Type.STRING, enum: biochemEnum },
                  indole: { type: Type.STRING, enum: biochemEnum },
                  tda: { type: Type.STRING, enum: biochemEnum },
                  kligler: { type: Type.STRING },
                  notes: { type: Type.STRING },
                },
                required: [
                  'name', 'family', 'gram', 'catalase', 'oxidase',
                  'coagulase', 'mannitol', 'motility', 'citrate',
                  'urea', 'indole', 'tda', 'kligler', 'notes'
                ],
              },
            },
          }),
          MODEL_TIMEOUT_MS,
          modelId
        );

        const text = response.text?.trim();
        if (!text) {
          throw new Error(`Réponse vide du modèle ${modelId}`);
        }
        parsed = JSON.parse(text);
        modelUsed = modelId;
        break;
      } catch (err: any) {
        console.warn(`germ-knowledge échoué avec ${modelId} :`, err?.message || err);
        lastError = err;
      }
    }

    if (!parsed) {
      throw lastError || new Error('Impossible de récupérer les informations du germe.');
    }

    const sanitized = {
      name: String(parsed.name || 'Unknown').trim(),
      family: String(parsed.family || '').trim(),
      gram: String(parsed.gram || '').trim(),
      catalase: sanitizeBiochemResult(parsed.catalase),
      oxidase: sanitizeBiochemResult(parsed.oxidase),
      coagulase: sanitizeBiochemResult(parsed.coagulase),
      mannitol: sanitizeBiochemResult(parsed.mannitol),
      motility: sanitizeBiochemResult(parsed.motility),
      citrate: sanitizeBiochemResult(parsed.citrate),
      urea: sanitizeBiochemResult(parsed.urea),
      indole: sanitizeBiochemResult(parsed.indole),
      tda: sanitizeBiochemResult(parsed.tda),
      kligler: String(parsed.kligler || '').trim(),
      notes: String(parsed.notes || '').trim(),
      modelUsed,
    };

    return res.json(sanitized);
  } catch (error: any) {
    console.error('Erreur API germ-knowledge:', error);
    return res.status(500).json({ error: error?.message || 'Erreur lors de la recherche du germe.' });
  }
});

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Setup Vite middleware in dev or static serving in production
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
    }
    app.use((_req: Request, res: Response) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`MicroBio Assistant server running on http://0.0.0.0:${port} (${isDev ? 'dev' : 'production'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
