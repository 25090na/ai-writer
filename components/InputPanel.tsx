'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

interface InputPanelProps {
  value: string;
  onChange: (val: string) => void;
}

export default function InputPanel({ value, onChange }: InputPanelProps) {
  const withSpaces = value.length;
  const withoutSpaces = value.replace(/\s/g, '').length;

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-foreground">원문 입력</h2>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="여기에 글을 입력하세요..."
        className="min-h-[260px] md:min-h-[360px] resize-none text-sm leading-relaxed"
      />
      <Tabs defaultValue="with" className="w-full">
        <div className="flex items-center justify-between">
          <TabsList className="h-8">
            <TabsTrigger value="with" className="text-xs px-3 h-6">
              공백 포함
            </TabsTrigger>
            <TabsTrigger value="without" className="text-xs px-3 h-6">
              공백 제외
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="with" className="mt-1.5 text-right text-sm font-mono text-muted-foreground">
          <span className="text-foreground font-semibold">{withSpaces}</span>자
        </TabsContent>
        <TabsContent value="without" className="mt-1.5 text-right text-sm font-mono text-muted-foreground">
          <span className="text-foreground font-semibold">{withoutSpaces}</span>자
        </TabsContent>
      </Tabs>
    </div>
  );
}
