---
name: callback-signatures
description: UI 컴포넌트의 콜백 prop 시그니처 규약 — Storage 에이전트와의 연결 계약
metadata:
  type: project
---

Storage 에이전트와 UI 에이전트 간 합의된 콜백 인터페이스. 이 시그니처는 양 에이전트가 동일하게 사용해야 한다.

```ts
// MemoInput
onSave: (input: { title?: string; content: string }) => Promise<void> | void

// MemoList / MemoItem
onUpdate: (id: string, input: { title?: string; content: string }) => Promise<void> | void
onDelete: (id: string) => Promise<void> | void
```

**Why:** 멀티 에이전트 구조에서 UI(이 에이전트)와 Storage 에이전트가 독립적으로 개발되므로, 인터페이스 계약을 명시적으로 고정해두어야 통합 시 타입 충돌이 없다.

**How to apply:**
- UI 컴포넌트 내부에서는 절대 이 콜백 안에 DB 로직을 넣지 않는다.
- Storage 에이전트는 이 시그니처를 그대로 구현해서 `app/page.tsx`의 handleSave/handleUpdate/handleDelete에 연결한다.
- `title`은 선택 필드이므로 `undefined`가 올 수 있음. DB 저장 시 `null`로 변환하는 것은 Storage 에이전트 책임.

**연결 위치:** `app/page.tsx` — handleSave, handleUpdate, handleDelete 함수

관련: [[project-tech-stack]]
