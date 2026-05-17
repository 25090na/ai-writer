export type Grade = 'middle' | 'high';

export interface SpellingItem {
  original: string;
  corrected: string;
  note: string;
}

export interface AiResult {
  correctedText: string;
  spellingFeedback: SpellingItem[];
  styleFeedback: string;
  contextFeedback: string;
}

export async function fetchAiCorrection(
  text: string,
  grade: Grade,
): Promise<AiResult> {
  const res = await fetch('/api/correct', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, grade }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message ?? 'AI 첨삭 요청에 실패했습니다.');
  }

  return data;
}
