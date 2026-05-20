'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * Google OAuth 로그인 버튼.
 *
 * - 라벨: "구글로 로그인" (Google 브랜드 가이드 준수, 4색 G 마크 인라인 SVG).
 * - 클릭 시 `signInWithOAuth({ provider: 'google' })`로 Google 인증 화면으로 이동.
 * - 로딩 중에는 disabled + "로그인 중..." 표시.
 * - 에러는 인라인 한국어 메시지로 노출.
 */
export default function GoogleSignInButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignIn = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const supabase = createClient();
      // 프로덕션 도메인이 .env에 지정되어 있으면 그쪽을 우선 사용.
      const siteUrl =
        process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.length > 0
          ? process.env.NEXT_PUBLIC_SITE_URL
          : window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${siteUrl}/auth/callback`,
        },
      });
      if (error) {
        setErrorMessage('로그인 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.');
        setIsLoading(false);
      }
      // 성공 시 브라우저가 Google로 redirect 되므로 별도 처리 불필요.
    } catch {
      setErrorMessage('로그인 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleSignIn}
        disabled={isLoading}
        aria-label="구글 계정으로 로그인"
        className={`
          w-full flex items-center justify-center gap-3
          px-4 py-3 rounded-lg
          bg-white border border-gray-300
          text-sm font-semibold text-gray-700
          shadow-sm transition-colors
          ${isLoading
            ? 'opacity-60 cursor-not-allowed'
            : 'hover:bg-gray-50 hover:border-gray-400 active:bg-gray-100 cursor-pointer'
          }
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
        `}
      >
        {/* Google G 마크 (공식 4색 SVG) */}
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 18 18"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9081c1.7018-1.5668 2.6842-3.874 2.6842-6.615z"
            fill="#4285F4"
          />
          <path
            d="M9 18c2.43 0 4.4673-.806 5.9564-2.1805l-2.9081-2.2581c-.8059.54-1.8368.8595-3.0483.8595-2.344 0-4.3282-1.5831-5.0359-3.7104H.9573v2.3318C2.4382 15.9832 5.4818 18 9 18z"
            fill="#34A853"
          />
          <path
            d="M3.9641 10.71c-.18-.54-.2823-1.1168-.2823-1.71s.1023-1.17.2823-1.71V4.9582H.9573C.3477 6.1732 0 7.5477 0 9c0 1.4523.3477 2.8268.9573 4.0418L3.9641 10.71z"
            fill="#FBBC05"
          />
          <path
            d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.426 0 9 0 5.4818 0 2.4382 2.0168.9573 4.9582L3.9641 7.29C4.6718 5.1627 6.656 3.5795 9 3.5795z"
            fill="#EA4335"
          />
        </svg>
        <span>{isLoading ? '로그인 중...' : '구글로 로그인'}</span>
      </button>

      {errorMessage ? (
        <p
          role="alert"
          className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
