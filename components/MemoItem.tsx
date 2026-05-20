'use client';

import { useState } from 'react';
import type { Memo } from '@/types/memo';

interface MemoItemProps {
  memo: Memo;
  // 데이터 수정/삭제 로직은 Storage 에이전트가 연결할 부분
  onUpdate: (id: string, input: { title?: string; content: string }) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
}

// ISO 타임스탬프를 한국어 날짜/시각으로 포맷.
// Asia/Seoul 기준으로 숫자만 Intl에서 뽑고 "년/월/일/오전/오후"는 직접 붙여서
// 서버(Node)와 브라우저의 ICU 차이("AM" vs "오전")로 인한 하이드레이션
// 불일치를 막는다.
function formatDate(iso: string): string {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(d);
  const pick = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '';
  const year = pick('year');
  const month = Number(pick('month'));
  const day = Number(pick('day'));
  const hour24 = Number(pick('hour'));
  const minute = pick('minute').padStart(2, '0');
  const period = hour24 < 12 ? '오전' : '오후';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${year}년 ${month}월 ${day}일 ${period} ${hour12}:${minute}`;
}

export default function MemoItem({ memo, onUpdate, onDelete }: MemoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(memo.title ?? '');
  const [editContent, setEditContent] = useState(memo.content);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // 삭제 확인 인라인 UI
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isEditContentEmpty = editContent.trim() === '';

  const handleEditSave = async () => {
    if (isEditContentEmpty) return;
    setIsSaving(true);
    try {
      // 데이터 수정 로직은 Storage 에이전트가 연결할 부분
      await onUpdate(memo.id, {
        title: editTitle.trim() || undefined,
        content: editContent.trim(),
      });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditCancel = () => {
    // 수정 취소 시 원래 값으로 복원
    setEditTitle(memo.title ?? '');
    setEditContent(memo.content);
    setIsEditing(false);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      // 데이터 삭제 로직은 Storage 에이전트가 연결할 부분
      await onDelete(memo.id);
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <article className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 transition-shadow hover:shadow-md">
      {isEditing ? (
        /* ---- 수정 모드 ---- */
        <div>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="제목 (선택)"
            className="w-full text-base font-medium text-gray-800 placeholder-gray-300 border-none outline-none mb-3 bg-transparent"
          />
          <div className="border-t border-gray-100 mb-3" />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={4}
            className="w-full text-sm text-gray-700 placeholder-gray-300 border-none outline-none resize-none bg-transparent leading-relaxed"
          />
          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={handleEditCancel}
              disabled={isSaving}
              className="px-4 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              onClick={handleEditSave}
              disabled={isEditContentEmpty || isSaving}
              className={[
                'px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors',
                isEditContentEmpty || isSaving
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-gray-900 text-white hover:bg-gray-700 cursor-pointer',
              ].join(' ')}
            >
              {isSaving ? '저장 중...' : '저장'}
            </button>
          </div>
        </div>
      ) : (
        /* ---- 보기 모드 ---- */
        <div>
          {/* 제목 */}
          {memo.title && (
            <h3 className="text-base font-semibold text-gray-800 mb-1 leading-snug">
              {memo.title}
            </h3>
          )}

          {/* 내용 */}
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {memo.content}
          </p>

          {/* 하단: 작성 시각 + 액션 버튼 */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <time className="text-xs text-gray-400" dateTime={memo.created_at}>
              {formatDate(memo.created_at)}
            </time>

            <div className="flex items-center gap-1">
              {/* 삭제 확인 인라인 UI */}
              {confirmDelete ? (
                <>
                  <span className="text-xs text-gray-500 mr-1">정말 삭제할까요?</span>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    disabled={isDeleting}
                    className="px-3 py-1 rounded-lg text-xs font-medium text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleDeleteConfirm}
                    disabled={isDeleting}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-red-500 text-white hover:bg-red-600 transition-colors cursor-pointer"
                  >
                    {isDeleting ? '삭제 중...' : '삭제'}
                  </button>
                </>
              ) : (
                <>
                  {/* 수정 버튼 */}
                  <button
                    onClick={() => setIsEditing(true)}
                    aria-label="메모 수정"
                    className="px-3 py-1 rounded-lg text-xs font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors cursor-pointer"
                  >
                    수정
                  </button>
                  {/* 삭제 버튼 */}
                  <button
                    onClick={() => setConfirmDelete(true)}
                    aria-label="메모 삭제"
                    className="px-3 py-1 rounded-lg text-xs font-medium text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    삭제
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
