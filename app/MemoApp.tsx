'use client';

import { useState } from 'react';
import type { Memo } from '@/types/memo';
import MemoInput from '@/components/MemoInput';
import MemoList from '@/components/MemoList';
import { createMemo, updateMemo, deleteMemo } from '@/lib/memos';

interface MemoAppProps {
  initialMemos: Memo[];
  userEmail: string;
}

/**
 * 클라이언트 메모 앱.
 *
 * - SSR에서 받은 `initialMemos`를 시드로 사용.
 * - 모든 CRUD는 `lib/memos.ts`의 함수를 활용 (RLS가 user_id를 책임진다).
 * - 헤더에 사용자 이메일과 로그아웃 폼(POST /auth/sign-out)을 표시.
 */
export default function MemoApp({ initialMemos, userEmail }: MemoAppProps) {
  const [memos, setMemos] = useState<Memo[]>(initialMemos);

  const handleSave = async (input: { title?: string; content: string }) => {
    try {
      const newMemo = await createMemo(input);
      setMemos((prev) => [newMemo, ...prev]);
    } catch (err) {
      console.error('[MemoApp] 메모 저장 실패:', err);
      alert('메모 저장 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.');
    }
  };

  const handleUpdate = async (
    id: string,
    input: { title?: string; content: string }
  ) => {
    try {
      const updated = await updateMemo(id, input);
      setMemos((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (err) {
      console.error('[MemoApp] 메모 수정 실패:', err);
      alert('메모 수정 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMemo(id);
      setMemos((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error('[MemoApp] 메모 삭제 실패:', err);
      alert('메모 삭제 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <h1 className="text-lg font-bold text-gray-900 tracking-tight">
            나만의 메모장
          </h1>
          <div className="flex items-center gap-3">
            <span
              className="text-xs text-gray-500 truncate max-w-[14rem] hidden sm:inline"
              title={userEmail}
            >
              {userEmail}
            </span>
            <form action="/auth/sign-out" method="post">
              <button
                type="submit"
                className="text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
              >
                로그아웃
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* 본문 */}
      <main className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-8">
        <MemoInput onSave={handleSave} />
        <MemoList
          memos={memos}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}
