---
name: project-tech-stack
description: 이 프로젝트의 기술 스택 및 프레임워크 선택 — UI 컴포넌트 작성 방식의 기준
metadata:
  type: project
---

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Turbopack 조합으로 구성된 메모장 앱.

**Why:** create-next-app으로 초기 생성된 프로젝트이며, Tailwind CSS는 v4 (postcss 방식, `@import "tailwindcss"` 문법)를 사용한다.

**How to apply:**
- 모든 컴포넌트는 `components/` 디렉터리에 TypeScript `.tsx`로 작성
- 클라이언트 상태가 필요한 컴포넌트는 `'use client'` 디렉티브 필수
- Tailwind 클래스는 v4 문법 기준 (별도 config 파일 없이 CSS `@import "tailwindcss"` 방식)
- 타입 정의는 `types/` 디렉터리에 분리
- path alias `@/` 가 프로젝트 루트를 가리킴 (tsconfig에 설정됨)
