'use client';

import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AiResult } from '@/lib/mockAi';
import CopyButton from './CopyButton';

interface ResultPanelProps {
  result: AiResult | null;
  isLoading: boolean;
  error?: string | null;
}

function useTypingEffect(text: string, enabled: boolean) {
  const [displayed, setDisplayed] = useState('');
  const indexRef = useRef(0);

  useEffect(() => {
    if (!enabled || !text) {
      setDisplayed(text);
      return;
    }
    setDisplayed('');
    indexRef.current = 0;

    const interval = setInterval(() => {
      indexRef.current += 1;
      setDisplayed(text.slice(0, indexRef.current));
      if (indexRef.current >= text.length) clearInterval(interval);
    }, 18);

    return () => clearInterval(interval);
  }, [text, enabled]);

  return displayed;
}

export default function ResultPanel({ result, isLoading, error }: ResultPanelProps) {
  const [animating, setAnimating] = useState(false);
  const prevResult = useRef<AiResult | null>(null);

  useEffect(() => {
    if (result && result !== prevResult.current) {
      setAnimating(true);
      prevResult.current = result;
      const timer = setTimeout(() => setAnimating(false), result.correctedText.length * 18 + 200);
      return () => clearTimeout(timer);
    }
  }, [result]);

  const displayedText = useTypingEffect(result?.correctedText ?? '', animating);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">AI 첨삭 결과</h2>
        <div className="rounded-lg border border-border bg-muted/40 p-5 min-h-[260px] md:min-h-[360px] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            <p className="text-sm">AI가 글을 다듬고 있어요...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">AI 첨삭 결과</h2>
        <div className="rounded-lg border border-dashed border-border bg-muted/20 p-5 min-h-[260px] md:min-h-[360px] flex items-center justify-center">
          {error ? (
            <p className="text-sm text-destructive text-center leading-relaxed">{error}</p>
          ) : (
            <p className="text-sm text-muted-foreground text-center leading-relaxed">
              글을 입력하고 학년을 선택한 뒤
              <br />
              <span className="font-medium text-foreground">AI 첨삭 시작</span> 버튼을 눌러주세요
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-foreground">AI 첨삭 결과</h2>

      {/* 교정된 문장 */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">교정된 문장</CardTitle>
            <CopyButton text={result.correctedText} />
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
            {displayedText}
            {animating && (
              <span className="inline-block w-0.5 h-4 bg-foreground ml-0.5 animate-pulse align-middle" />
            )}
          </p>
        </CardContent>
      </Card>

      {/* 맞춤법 피드백 */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold">맞춤법 피드백</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="flex flex-col gap-2">
            {result.spellingFeedback.map((item, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant="outline" className="font-mono text-xs line-through decoration-red-400 text-muted-foreground">
                  {item.original}
                </Badge>
                <span className="text-muted-foreground">→</span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {item.corrected}
                </Badge>
                <span className="text-muted-foreground text-xs">{item.note}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 문체 / 문맥 피드백 */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold">문체 &amp; 문맥 피드백</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 flex flex-col gap-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">문체</p>
            <p className="text-sm leading-relaxed">{result.styleFeedback}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">문맥</p>
            <p className="text-sm leading-relaxed">{result.contextFeedback}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
