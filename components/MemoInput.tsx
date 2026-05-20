'use client';

import { useState } from 'react';

interface MemoInputProps {
  // 데이터 저장 로직은 Storage 에이전트가 연결할 부분
  onSave: (input: { title?: string; content: string }) => Promise<void> | void;
}

export default function MemoInput({ onSave }: MemoInputProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const isContentEmpty = content.trim() === '';

  const handleSave = async () => {
    if (isContentEmpty) return;

    setIsSaving(true);
    try {
      // 데이터 저장 로직은 Storage 에이전트가 연결할 부분
      await onSave({
        title: title.trim() || undefined,
        content: content.trim(),
      });
      // 저장 후 입력 초기화
      setTitle('');
      setContent('');
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter 또는 Cmd+Enter 로 저장
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSave();
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
        새 메모
      </h2>

      {/* 제목 입력 (선택) */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="제목 (선택)"
        className="w-full text-base font-medium text-gray-800 placeholder-gray-300 border-none outline-none mb-3 bg-transparent"
      />

      {/* 구분선 */}
      <div className="border-t border-gray-100 mb-3" />

      {/* 내용 입력 (필수) */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="메모 내용을 입력하세요... (Ctrl+Enter로 저장)"
        rows={4}
        className="w-full text-sm text-gray-700 placeholder-gray-300 border-none outline-none resize-none bg-transparent leading-relaxed"
      />

      {/* 저장 버튼 */}
      <div className="flex justify-end mt-4">
        <button
          onClick={handleSave}
          disabled={isContentEmpty || isSaving}
          className={`
            px-5 py-2 rounded-lg text-sm font-semibold transition-colors
            ${isContentEmpty || isSaving
              ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
              : 'bg-gray-900 text-white hover:bg-gray-700 active:bg-gray-800 cursor-pointer'
            }
          `}
        >
          {isSaving ? '저장 중...' : '저장'}
        </button>
      </div>
    </section>
  );
}
