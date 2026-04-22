async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error || `Request to ${path} failed (${res.status})`);
  }
  return res.json();
}

export const analyzeFoodTexture = (base64Image: string, requiredLevel: number) =>
  post<{ detectedLevel: number; isCompliant: boolean; confidence: number; explanation: string }>(
    '/api/gemini/analyze-food-texture',
    { image: base64Image, requiredLevel },
  );

export const getCareGuidance = async (query: string, context: unknown): Promise<string> => {
  const data = await post<{ guidance: string }>('/api/gemini/care-guidance', { query, context });
  return data.guidance;
};

export const summarizeClinicalDocument = (base64File: string, mimeType: string) =>
  post<{
    summary: string;
    medications: { name: string; time: string; dose: string }[];
    behaviours: { trigger: string; strategy: string }[];
    dietary: { iddsiLevel: string; notes: string };
  }>('/api/gemini/summarize-document', { file: base64File, mimeType });

export const generateProgressNote = async (shiftData: unknown): Promise<string> => {
  const data = await post<{ note: string }>('/api/gemini/generate-progress-note', { shiftData });
  return data.note;
};
