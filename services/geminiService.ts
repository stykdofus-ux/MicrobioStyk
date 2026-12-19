import { Sample, GermKnowledge } from "../types";

/**
 * Service calling the server-side Gemini API endpoints.
 * All model interactions, failovers and API keys are managed securely on the server.
 */

export interface AnalysisResult {
  analysis: string;
  modelUsed?: string;
  fallbackUsed?: boolean;
}

export interface ModelOption {
  id: string;
  label: string;
  desc: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', desc: 'Par défaut • Précision et raisonnement diagnostique' },
  { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite', desc: 'Secours • Ultra-rapide en cas de charge' },
  { id: 'gemini-flash-latest', label: 'Gemini Flash Latest', desc: 'Dernière version Flash automatique' },
];

export const fetchAvailableModels = async (): Promise<ModelOption[]> => {
  try {
    const res = await fetch('/api/models');
    if (!res.ok) return AVAILABLE_MODELS;
    const data = await res.json();
    return data.models || AVAILABLE_MODELS;
  } catch (err) {
    return AVAILABLE_MODELS;
  }
};

export const analyzeBacteriologyCase = async (
  sample: Sample, 
  query?: string, 
  model?: string
): Promise<AnalysisResult> => {
  try {
    const response = await fetch('/api/analyze-bacteriology', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sample, query, model }),
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => null);
      const errMsg = errJson?.error || `Erreur serveur (${response.status})`;
      throw new Error(errMsg);
    }

    const data = await response.json();
    return {
      analysis: data.analysis || "Aucune analyse générée.",
      modelUsed: data.modelUsed,
      fallbackUsed: data.fallbackUsed,
    };
  } catch (error: any) {
    console.error("Erreur d'analyse Gemini :", error);
    return {
      analysis: `Impossible de contacter le conseiller IA : ${error?.message || "Veuillez vérifier la connexion au serveur."}`,
      modelUsed: model,
      fallbackUsed: false,
    };
  }
};

/**
 * Optional streaming version of the analysis, consuming Server-Sent Events (SSE).
 */
export const streamBacteriologyCase = async (
  sample: Sample,
  onChunk: (chunk: string) => void,
  query?: string,
  model?: string,
  onMeta?: (meta: { modelUsed: string; fallbackUsed: boolean }) => void
): Promise<string> => {
  const response = await fetch('/api/analyze-bacteriology/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sample, query, model }),
  });

  if (!response.ok || !response.body) {
    const errJson = await response.json().catch(() => null);
    throw new Error(errJson?.error || `Erreur de stream (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let accumulated = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const dataStr = trimmed.slice(5).trim();
      if (dataStr === '[DONE]') break;
      try {
        const parsed = JSON.parse(dataStr);
        if (parsed.meta && onMeta) {
          onMeta(parsed.meta);
        } else if (parsed.text) {
          accumulated += parsed.text;
          onChunk(accumulated);
        } else if (parsed.error) {
          throw new Error(parsed.error);
        }
      } catch (e) {
        // Continue parsing
      }
    }
  }

  return accumulated;
};

export const getGermKnowledge = async (germName: string): Promise<GermKnowledge> => {
  const response = await fetch('/api/germ-knowledge', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ germName }),
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => null);
    throw new Error(errJson?.error || `Erreur lors de la recherche (${response.status})`);
  }

  const data: GermKnowledge = await response.json();
  return data;
};