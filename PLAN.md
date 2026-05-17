# 학생 맞춤형 AI 수행평가 및 자소서 글자수 교정기 — 구현 계획서

> 최초 작성: 2026-05-17  
> 최종 수정: 2026-05-17  
> 상태: 1차 프로토타입 구현 완료

---

## 1. 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 프로젝트명 | 학생 맞춤형 AI 수행평가 및 자소서 글자수 교정기 |
| 타겟 사용자 | 글자 수 제한이 있는 학교 과제·자소서를 작성하는 중고등학생 |
| 1차 목표 | 프론트엔드 프로토타입 완성 (AI API mock 포함) |

---

## 2. 확정된 기술 스택 및 결정 사항

| 항목 | 결정 |
|---|---|
| 프레임워크 | Next.js 14 (App Router) |
| 스타일링 | Tailwind CSS |
| 컴포넌트 | shadcn/ui |
| 글자수 UI | 탭 방식 — "공백 포함" / "공백 제외" 전환 |
| 학년 선택 UI | 라디오 버튼 (중학생 / 고등학생, 기본값: 중학생) |
| AI 결과 표시 | 교정 문장 + 항목별 피드백 섹션 (맞춤법 / 문체 / 문맥) |
| 로딩 UX | 타이핑 효과 (글자가 하나씩 출력되는 스트리밍 시뮬레이션) |
| 반응형 전략 | 모바일 우선 — 모바일: 상/하 단열 / PC: 좌/우 2열 |
| 클립보드 복사 | 교정 결과 텍스트 복사 버튼 포함 |
| 색상 테마 | shadcn 뉴트럴 기본 스타일 |

---

## 3. 디렉토리 구조

```
thirdproject/
├── app/
│   ├── layout.tsx          ← 전역 레이아웃 + 폰트 설정
│   ├── page.tsx            ← 메인 페이지 (레이아웃 조합)
│   └── globals.css         ← Tailwind 기본 설정
├── components/
│   ├── Header.tsx          ← 타이틀 + 설명 헤더
│   ├── InputPanel.tsx      ← 텍스트 입력 + 글자수 카운터 탭
│   ├── ControlBar.tsx      ← 학년 선택 라디오 + AI 첨삭 버튼
│   ├── ResultPanel.tsx     ← 교정 결과 + 피드백 섹션 출력
│   └── CopyButton.tsx      ← 클립보드 복사 버튼
├── lib/
│   └── mockAi.ts           ← AI API fetch 기본 틀 + mock 데이터
└── ...설정 파일들 (package.json, tailwind.config.ts, 등)
```

---

## 4. 컴포넌트별 상세 스펙

### 4-1. `Header.tsx`
- 앱 이름 타이틀 표시
- 간단한 설명 문구 (예: "글자 수 제한 걱정 없이, AI가 다듬어 드려요")

### 4-2. `InputPanel.tsx`
- `Textarea` (shadcn) — 자유 입력, placeholder: "여기에 글을 입력하세요..."
- `Tabs` (shadcn) — "공백 포함" / "공백 제외" 탭 전환
- 탭 아래 실시간 글자수 표시 (`N자` 형태)
- 입력값 없을 때 기본값: `0자`

### 4-3. `ControlBar.tsx`
- `RadioGroup` (shadcn) — 중학생 / 고등학생 선택
- `Button` (shadcn) — "AI 첨삭 시작"
  - 입력값이 없으면 비활성화 (disabled)
  - 로딩 중 비활성화 + 스피너 표시

### 4-4. `ResultPanel.tsx`
- **초기 상태**: "AI 첨삭 결과가 여기에 표시됩니다" 안내 문구
- **로딩 중**: 타이핑 효과로 텍스트 출력 시뮬레이션
- **결과 3개 섹션**:
  1. **교정된 문장** — 완성형 전체 텍스트 + 복사 버튼 (`CopyButton`)
  2. **맞춤법 피드백** — Badge 태그 형식으로 교정 항목 표시
  3. **문체 / 문맥 피드백** — 학년에 따라 다른 mock 문구

### 4-5. `CopyButton.tsx`
- 결과 텍스트를 클립보드에 복사
- 복사 성공 시 아이콘/텍스트 변경 (예: "복사됨 ✓") 후 2초 뒤 원복

---

## 5. AI Mock 구현 (`lib/mockAi.ts`)

```ts
// 실제 API 연결 시 이 함수만 교체하면 됩니다
export async function fetchAiCorrection(
  text: string,
  grade: 'middle' | 'high'
): Promise<AiResult> {
  // TODO: replace with real API call
  // const res = await fetch('/api/correct', {
  //   method: 'POST',
  //   body: JSON.stringify({ text, grade }),
  // });
  // return res.json();

  await new Promise((r) => setTimeout(r, 1500)); // 로딩 시뮬레이션
  return MOCK_RESPONSES[grade];
}
```

### Mock 데이터 방향성

| 학년 | 어휘 수준 | 피드백 톤 | 문체 |
|---|---|---|---|
| 중학생 | 쉬운 어휘, 짧은 문장 | 친근하고 격려하는 톤 | 평이한 문어체 |
| 고등학생 | 정확한 문어체, 논리적 구조 | 객관적·전문적 톤 | 자소서 수준 어휘 |

---

## 6. 반응형 레이아웃

```
[모바일]              [PC / 태블릿]
┌──────────────┐      ┌─────────────┬─────────────┐
│   Header     │      │   Header                  │
├──────────────┤      ├─────────────┬─────────────┤
│  InputPanel  │      │ InputPanel  │ ResultPanel │
├──────────────┤      │             │             │
│ ControlBar   │      │ ControlBar  │             │
├──────────────┤      └─────────────┴─────────────┘
│ ResultPanel  │
└──────────────┘
```

---

## 7. 구현 순서 (예정)

- [x] Step 1. Next.js 프로젝트 초기 세팅 (shadcn/ui, Tailwind 설정)
- [x] Step 2. `Header` + `InputPanel` 구현 (글자수 탭 포함)
- [x] Step 3. `ControlBar` 구현 (학년 선택 + 버튼)
- [x] Step 4. `lib/mockAi.ts` 작성 (mock 데이터 + fetch 기본 틀)
- [x] Step 5. `ResultPanel` 구현 (타이핑 효과 + 섹션 피드백)
- [x] Step 6. `CopyButton` 구현
- [x] Step 7. 반응형 레이아웃 점검 및 전체 통합 테스트

---

## 8. 향후 추가 고려 사항 (2차 이후)

- 실제 AI API 연동 (OpenAI GPT 또는 Claude API)
- 글자 수 제한 직접 설정 기능 (목표 글자수 입력)
- 교정 전/후 diff 하이라이트 표시
- 교정 히스토리 저장 (localStorage)
- 다크모드 지원
