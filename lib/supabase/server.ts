import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * 서버 컴포넌트 / Route Handler / Server Action 에서 사용하는 Supabase 클라이언트.
 *
 * - `@supabase/ssr`의 `createServerClient`를 사용해 쿠키 기반 세션을 읽고 갱신한다.
 * - Next.js 16에서는 `cookies()`가 `Promise<ReadonlyRequestCookies>`를 반환하는
 *   async API라서 반드시 await 해야 한다.
 * - 서버 컴포넌트 내부에서는 쿠키 set이 불가능할 수 있어 try/catch로 감싸
 *   "no-op" 처리한다 (미들웨어가 세션 갱신을 책임진다).
 */
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      'Supabase 환경변수가 설정되지 않았습니다. .env.local의 NEXT_PUBLIC_SUPABASE_URL과 NEXT_PUBLIC_SUPABASE_ANON_KEY를 확인하세요.'
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // 서버 컴포넌트에서 호출된 경우 set이 불가능 — 미들웨어가 세션을 갱신하므로 무시.
        }
      },
    },
  });
}
