import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Google OAuth 콜백 핸들러.
 *
 * 흐름:
 *  1. Google이 사용자를 `/auth/callback?code=...`로 리다이렉트한다.
 *  2. `exchangeCodeForSession(code)`로 코드를 세션 쿠키로 교환한다.
 *  3. 성공하면 `next`(기본값 `/`)로 redirect, 실패하면 `/login?error=...`로 redirect.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (!code) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('인증 코드가 전달되지 않았어요. 다시 시도해주세요.')}`
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('로그인 처리 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.')}`
    );
  }

  return NextResponse.redirect(`${origin}${next}`);
}
