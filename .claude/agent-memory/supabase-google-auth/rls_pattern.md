---
name: rls-pattern
description: memos 테이블 RLS 4개 정책 + user_id default auth.uid() 패턴 — 클라이언트는 user_id를 절대 보내지 않는다
metadata:
  type: project
---

`public.memos` 테이블의 user_id는 **DB default `auth.uid()`** 로 자동 채워지고, RLS 정책으로 본인 행만 접근 가능하다. 클라이언트 코드는 user_id를 명시적으로 set하지 않는다.

**Why:** 클라이언트에서 user_id를 보내면 위조 가능성이 있고, RLS의 WITH CHECK이 막아주긴 하지만 코드가 지저분해진다. DB default + RLS 조합이 보안과 코드 단순함을 동시에 잡는다. `lib/memos.ts`의 `createMemo`는 `{ title, content }`만 INSERT한다.

**How to apply:** 새 테이블에 사용자 스코프가 필요하면 항상 다음 4가지를 함께 적용:

```sql
alter table public.<table>
  alter column user_id set default auth.uid(),
  alter column user_id set not null;

alter table public.<table> enable row level security;

create policy "Users can view own ..." on public.<table>
  for select using (auth.uid() = user_id);
create policy "Users can insert own ..." on public.<table>
  for insert with check (auth.uid() = user_id);
create policy "Users can update own ..." on public.<table>
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own ..." on public.<table>
  for delete using (auth.uid() = user_id);
```

마이그레이션은 `supabase/migrations/000X_*.sql` 파일로 번호 순서대로 만들고, README에 SQL Editor에서 차례로 실행하라고 안내한다.

관련 메모리: [[project-stack]], [[auth-gating-pattern]]
