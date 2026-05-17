import { GoogleGenAI, Type } from '@google/genai';
import { NextResponse } from 'next/server';
import type { AiResult, Grade } from '@/lib/mockAi';

export const runtime = 'nodejs';

const MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';

function isGrade(value: unknown): value is Grade {
  return value === 'middle' || value === 'high';
}

function buildPrompt(text: string, grade: Grade) {
  const gradeGuide =
    grade === 'middle'
      ? '중학생 눈높이에 맞는 쉬운 어휘, 짧고 자연스러운 문장, 친근하고 격려하는 피드백'
      : '고등학생 자소서/수행평가 수준의 정확한 문어체, 논리적 구조, 객관적이고 전문적인 피드백';

  return `
너는 한국어 글쓰기 첨삭 전문가이자 중고등학생 수행평가/자소서 코치다.

아래 학생 글을 ${gradeGuide} 기준으로 교정해라.

반드시 다음 규칙을 지켜라:
- 원문의 핵심 의미는 유지한다.
- 과장된 내용 추가나 허위 경험 생성은 하지 않는다.
- 맞춤법, 띄어쓰기, 문맥, 문체를 자연스럽게 다듬는다.
- 결과는 JSON만 반환한다.
- spellingFeedback은 최대 5개만 작성한다.

학생 원문:
${text}
`;
}

function parseGeminiJson(text: string): AiResult {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');

  return JSON.parse(cleaned) as AiResult;
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { message: 'GEMINI_API_KEY가 설정되어 있지 않습니다. .env.local 파일에 API 키를 추가해 주세요.' },
      { status: 500 },
    );
  }

  const body = await req.json().catch(() => null);
  const text = body?.text;
  const grade = body?.grade;

  if (typeof text !== 'string' || !text.trim()) {
    return NextResponse.json({ message: '첨삭할 글을 입력해 주세요.' }, { status: 400 });
  }

  if (!isGrade(grade)) {
    return NextResponse.json({ message: '학년 선택 값이 올바르지 않습니다.' }, { status: 400 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: buildPrompt(text, grade),
      config: {
        temperature: 0.4,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            correctedText: {
              type: Type.STRING,
              description: '학년 눈높이에 맞게 교정한 완성형 문장',
            },
            spellingFeedback: {
              type: Type.ARRAY,
              description: '맞춤법/띄어쓰기 교정 피드백',
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  corrected: { type: Type.STRING },
                  note: { type: Type.STRING },
                },
                required: ['original', 'corrected', 'note'],
              },
            },
            styleFeedback: {
              type: Type.STRING,
              description: '문체에 대한 간단한 피드백',
            },
            contextFeedback: {
              type: Type.STRING,
              description: '문맥과 구성에 대한 간단한 피드백',
            },
          },
          required: ['correctedText', 'spellingFeedback', 'styleFeedback', 'contextFeedback'],
        },
      },
    });

    const result = parseGeminiJson(response.text ?? '');
    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Gemini API 첨삭 중 오류가 발생했습니다. API 키와 모델 설정을 확인해 주세요.' },
      { status: 500 },
    );
  }
}
