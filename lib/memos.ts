import { createClient } from './supabase/client';
import type { Memo } from '../types/memo';

const TABLE = 'memos';

/**
 * Supabase 에러를 한국어 메시지로 감싸 throw 한다.
 */
function throwSupabaseError(action: string, error: { message?: string } | null): never {
  const detail = error?.message ?? '알 수 없는 오류';
  throw new Error(`${action} 중 오류가 발생했습니다: ${detail}`);
}

/**
 * 새 메모를 생성한다.
 * user_id는 RLS + DB default(auth.uid())로 채워질 예정 (Auth 에이전트 담당)
 */
export async function createMemo(input: { title?: string; content: string }): Promise<Memo> {
  const supabase = createClient();
  // user_id는 RLS + DB default(auth.uid())로 채워질 예정 (Auth 에이전트 담당)
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      title: input.title ?? null,
      content: input.content,
    })
    .select()
    .single();

  if (error || !data) {
    throwSupabaseError('메모 생성', error);
  }
  return data as Memo;
}

/**
 * 메모 목록을 updated_at 내림차순으로 가져온다.
 * 어떤 user_id에 해당하는 메모만 보일지는 Auth 에이전트의 RLS 정책으로 제한된다.
 */
export async function listMemos(): Promise<Memo[]> {
  const supabase = createClient();
  // user_id는 RLS + DB default(auth.uid())로 채워질 예정 (Auth 에이전트 담당)
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    throwSupabaseError('메모 목록 조회', error);
  }
  return (data ?? []) as Memo[];
}

/**
 * 메모 한 건을 갱신한다.
 * updated_at은 DB 트리거가 자동으로 갱신한다.
 */
export async function updateMemo(
  id: string,
  input: { title?: string; content: string }
): Promise<Memo> {
  const supabase = createClient();
  // user_id는 RLS + DB default(auth.uid())로 채워질 예정 (Auth 에이전트 담당)
  const { data, error } = await supabase
    .from(TABLE)
    .update({
      title: input.title ?? null,
      content: input.content,
    })
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    throwSupabaseError('메모 수정', error);
  }
  return data as Memo;
}

/**
 * 메모 한 건을 삭제한다.
 */
export async function deleteMemo(id: string): Promise<void> {
  const supabase = createClient();
  // user_id는 RLS + DB default(auth.uid())로 채워질 예정 (Auth 에이전트 담당)
  const { error } = await supabase.from(TABLE).delete().eq('id', id);

  if (error) {
    throwSupabaseError('메모 삭제', error);
  }
}
