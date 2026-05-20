---
name: auth-gating-pattern
description: 서버 컴포넌트에서 인증 게이팅 + 초기 데이터 SSR, 클라이언트 컴포넌트가 상태 관리하는 구조
metadata:
  type: project
---

`app/page.tsx`는 **서버 컴포넌트**로 인증 게이팅 + 초기 데이터 SSR을 담당하고, `app/MemoApp.tsx`는 **클라이언트 컴포넌트**로 상태 관리와 CRUD 핸들러를 담당한다.

**Why:** Next.js 16 App Router에서 인증은 서버에서 확인해야 안전하고, 미들웨어에서 redirect하면 페이지 단위 데이터 fetching과 충돌하기 쉽다. 페이지 레벨에서 `supabase.auth.getUser()` → `redirect('/login')` 패턴이 가장 깔끔하다. 동시에 SSR로 초기 메모 목록을 fetch하면 RLS가 본인 것만 반환하므로 FOUC와 추가 round-trip을 막을 수 있다.

**How to apply:**
1. `app/page.tsx` (서버 컴포넌트):
   ```tsx
   const supabase = await createClient();
   const { data: { user } } = await supabase.auth.getUser();
   if (!user) redirect('/login');
   const { data: memos } = await supabase.from('memos').select('*').order('updated_at', { ascending: false });
   return <MemoApp initialMemos={...} userEmail={user.email ?? ''} />;
   ```
2. `app/MemoApp.tsx` (`'use client'`): `useState<Memo[]>(initialMemos)`로 시드, `lib/memos.ts`의 `createMemo/updateMemo/deleteMemo`를 직접 await.
3. 로그아웃은 form action `POST /auth/sign-out` (CSRF 방어 + 페이지 리로드).
4. OAuth 콜백은 `app/auth/callback/route.ts`에서 `exchangeCodeForSession(code)` → `/`로 redirect.
5. 미들웨어는 인증 강제 redirect를 하지 않는다 (세션 갱신만). 게이팅은 페이지 책임.

관련 메모리: [[project-stack]], [[rls-pattern]]
