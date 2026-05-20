-- user_id를 NOT NULL로 강제하고 auth.uid()를 기본값으로
alter table public.memos
  alter column user_id set default auth.uid(),
  alter column user_id set not null;

-- RLS 활성화
alter table public.memos enable row level security;

-- 각 사용자는 본인 메모만 볼 수 있음
create policy "Users can view own memos"
  on public.memos for select
  using (auth.uid() = user_id);

create policy "Users can insert own memos"
  on public.memos for insert
  with check (auth.uid() = user_id);

create policy "Users can update own memos"
  on public.memos for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own memos"
  on public.memos for delete
  using (auth.uid() = user_id);
