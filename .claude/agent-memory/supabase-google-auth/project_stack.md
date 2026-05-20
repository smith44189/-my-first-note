---
name: project-stack
description: my_first_note 프로젝트의 핵심 기술 스택과 Supabase 클라이언트 분리 패턴
metadata:
  type: project
---

이 프로젝트는 **Next.js 16 App Router + TypeScript + Tailwind v4 + Supabase Auth(Google OAuth)** 스택이다.

**Why:** Next.js 16에서는 `cookies()`가 async API(`Promise<ReadonlyRequestCookies>`)로 바뀌었기 때문에, `@supabase/ssr` 서버 클라이언트는 반드시 `await cookies()`를 사용해야 한다. 또한 Next.js 16 미들웨어는 정적 자산 matcher가 필요하다.

**How to apply:** 이 프로젝트에서 Supabase를 다룰 때:
- 브라우저용: `lib/supabase/client.ts`의 `createClient()` (`createBrowserClient` 사용)
- 서버용: `lib/supabase/server.ts`의 `createClient()` (`createServerClient` + `await cookies()`)
- 세션 갱신: 프로젝트 루트 `middleware.ts` — `@supabase/ssr` 권장 패턴으로 request/response 쿠키 store 동기화 후 `supabase.auth.getUser()` 호출

`@supabase/ssr@^0.10` + `@supabase/supabase-js@^2.106` 의존성 사용 중. service_role 키는 클라이언트에 절대 노출하지 않고 `NEXT_PUBLIC_SUPABASE_ANON_KEY`만 사용한다.

관련 메모리: [[auth-gating-pattern]], [[rls-pattern]]
