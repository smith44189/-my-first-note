export interface Memo {
  id: string;
  title: string | null;
  content: string;
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
  user_id: string; // Auth 에이전트가 RLS와 함께 활용
}
