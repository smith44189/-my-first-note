import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/**
 * Supabase 세션 토큰을 자동으로 새로고침하는 미들웨어.
 *
 * - `@supabase/ssr` 권장 패턴 — request/response 양쪽 쿠키 store를 동기화한다.
 * - 인증 강제 redirect는 여기서 하지 않는다. 페이지(`app/page.tsx`)가 책임진다.
 */
export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    // 환경변수가 없으면 세션 갱신을 시도하지 않고 그대로 통과시킨다.
    // 실제 페이지/Route Handler에서 명확한 에러를 던지도록 위임.
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // 세션 갱신을 트리거하기 위해 getUser()를 호출한다.
  // (getSession()은 토큰을 검증하지 않으므로 보안상 getUser() 사용 권장)
  await supabase.auth.getUser();

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * 다음 경로를 제외한 모든 요청에 대해 미들웨어를 실행:
     * - _next/static (정적 파일)
     * - _next/image (이미지 최적화)
     * - favicon.ico
     * - 이미지/폰트 등 정적 자산 확장자
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf)$).*)',
  ],
};
