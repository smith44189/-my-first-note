'use client';

import type { Memo } from '@/types/memo';
import MemoItem from './MemoItem';

interface MemoListProps {
  memos: Memo[];
  // 데이터 수정/삭제 로직은 Storage 에이전트가 연결할 부분
  onUpdate: (id: string, input: { title?: string; content: string }) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
}

export default function MemoList({ memos, onUpdate, onDelete }: MemoListProps) {
  // 빈 상태 메시지
  if (memos.length === 0) {
    return (
      <section aria-label="메모 목록">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-4xl mb-4 select-none">📝</div>
          <p className="text-gray-500 text-base font-medium">
            아직 메모가 없어요.
          </p>
          <p className="text-gray-400 text-sm mt-1">
            위에서 첫 메모를 적어보세요!
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="메모 목록">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
        저장된 메모 ({memos.length}개)
      </h2>
      <ul className="flex flex-col gap-3">
        {memos.map((memo) => (
          <li key={memo.id}>
            {/* 데이터 로드/수정/삭제 핸들러는 Storage 에이전트가 연결할 부분 */}
            <MemoItem
              memo={memo}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
