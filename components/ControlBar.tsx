'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Grade } from '@/lib/mockAi';

interface ControlBarProps {
  grade: Grade;
  onGradeChange: (grade: Grade) => void;
  onSubmit: () => void;
  isLoading: boolean;
  disabled: boolean;
}

export default function ControlBar({
  grade,
  onGradeChange,
  onSubmit,
  isLoading,
  disabled,
}: ControlBarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2 pb-1 border-t border-border">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">학년 선택</span>
        <RadioGroup
          value={grade}
          onValueChange={(v) => onGradeChange(v as Grade)}
          className="flex gap-4"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="middle" id="middle" />
            <Label htmlFor="middle" className="cursor-pointer text-sm">
              중학생
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="high" id="high" />
            <Label htmlFor="high" className="cursor-pointer text-sm">
              고등학생
            </Label>
          </div>
        </RadioGroup>
      </div>

      <Button
        onClick={onSubmit}
        disabled={disabled || isLoading}
        className="w-full sm:w-auto"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            AI 첨삭 중...
          </>
        ) : (
          'AI 첨삭 시작'
        )}
      </Button>
    </div>
  );
}
