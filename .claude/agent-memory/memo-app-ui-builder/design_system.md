---
name: design-system
description: 메모장 앱의 UI 스타일 규약 — 색상, 타이포그래피, 컴포넌트 패턴
metadata:
  type: project
---

이 프로젝트에서 확립된 UI 디자인 시스템.

**색상 팔레트:**
- 배경: `bg-gray-50` (페이지), `bg-white` (카드)
- 강조: `bg-gray-900` (주요 버튼), `text-gray-900` (헤딩)
- 보조 텍스트: `text-gray-400`, `text-gray-500`, `text-gray-600`
- 위험(삭제): `text-red-400`, `bg-red-500`, `hover:bg-red-50`
- 비활성: `bg-gray-100 text-gray-300`

**카드 스타일:**
- `bg-white rounded-2xl border border-gray-200 shadow-sm p-5`
- hover 시 `hover:shadow-md`

**버튼 패턴:**
- 주요 저장 버튼: `bg-gray-900 text-white hover:bg-gray-700 px-5 py-2 rounded-lg text-sm font-semibold`
- 수정/취소 버튼: `text-gray-500 hover:bg-gray-100 px-3 py-1 rounded-lg text-xs font-medium`
- 삭제 버튼: `text-red-400 hover:bg-red-50 hover:text-red-600`

**섹션 레이블:** `text-sm font-semibold text-gray-400 uppercase tracking-wider`

**레이아웃:**
- 최대 너비: `max-w-2xl mx-auto px-4`
- 섹션 간격: `gap-8`
- 헤더: sticky, `bg-white border-b border-gray-200`

**인터랙션 패턴:**
- 삭제 확인: window.confirm 대신 인라인 확인 UI (`confirmDelete` state)
- 수정: 인라인 편집 모드 (`isEditing` state)
- 저장 단축키: Ctrl+Enter (MemoInput textarea)

관련: [[callback-signatures]], [[project-tech-stack]]
