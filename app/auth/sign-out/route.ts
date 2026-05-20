import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * 로그아웃 Route Handler.
 *
 * - POST 요청만 받는다 (CSRF 방어 — form submit 기반 호출).
 * - `supabase.auth.signOut()`으로 세션 쿠키를 무효화한 뒤 `/login`으로 redirect.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/login`, {
    // POST → GET redirect를 보장하기 위해 303 사용
    status: 303,
  });
}
