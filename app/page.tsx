import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Memo } from '@/types/memo';
import MemoApp from './MemoApp';

/**
 * 홈페이지 — 서버 컴포넌트.
 *
 * 1. 세션 확인. 없으면 `/login`으로 redirect (인증 게이팅).
 * 2. 본인 메모를 SSR로 미리 가져온다 (RLS 덕분에 본인 것만 조회됨).
 * 3. 클라이언트 컴포넌트 `MemoApp`에 초기 데이터와 사용자 이메일을 넘긴다.
 */
export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: memos } = await supabase
    .from('memos')
    .select('*')
    .order('updated_at', { ascending: false });

  return (
    <MemoApp
      initialMemos={(memos ?? []) as Memo[]}
      userEmail={user.email ?? ''}
    />
  );
}
