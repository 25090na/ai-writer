'use client';

import { useState } from 'react';
import ControlBar from '@/components/ControlBar';
import Header from '@/components/Header';
import InputPanel from '@/components/InputPanel';
import ResultPanel from '@/components/ResultPanel';
import { AiResult, fetchAiCorrection, Grade } from '@/lib/mockAi';

export default function Home() {
  const [inputText, setInputText] = useState('');
  const [grade, setGrade] = useState<Grade>('middle');
  const [result, setResult] = useState<AiResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await fetchAiCorrection(inputText, grade);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI 첨삭 요청에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4">
        <Header />

        <main className="pb-12">
          {/* 모바일: 단열 / PC: 좌우 2열 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 좌측: 입력 + 컨트롤 */}
            <div className="flex flex-col gap-4">
              <InputPanel value={inputText} onChange={setInputText} />
              <ControlBar
                grade={grade}
                onGradeChange={setGrade}
                onSubmit={handleSubmit}
                isLoading={isLoading}
                disabled={!inputText.trim()}
              />
            </div>

            {/* 우측: 결과 */}
            <div>
              <ResultPanel result={result} isLoading={isLoading} error={error} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
