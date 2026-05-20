-- memos 테이블 생성
create table if not exists public.memos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text,
  content text not null check (length(content) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- updated_at 자동 갱신 트리거
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_memos_updated_at on public.memos;
create trigger trg_memos_updated_at
  before update on public.memos
  for each row
  execute function public.set_updated_at();

-- 자주 쓰는 정렬 인덱스
create index if not exists idx_memos_user_updated on public.memos (user_id, updated_at desc);

-- 참고: RLS와 user_id default는 Auth 에이전트가 별도 마이그레이션으로 추가합니다.
