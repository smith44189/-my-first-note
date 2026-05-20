import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import GoogleSignInButton from '@/components/GoogleSignInButton';

/**
 * 로그인 페이지 (서버 컴포넌트).
 *
 * - 이미 로그인된 사용자는 즉시 `/`로 redirect.
 * - 그 외에는 가운데 정렬된 환영 카드를 보여준다.
 * - `?error=메시지` 쿼리스트링이 있으면 인라인으로 에러를 표시 (콜백에서 실패한 경우).
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/');
  }

  const { error } = await searchParams;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 sm:p-10 flex flex-col items-center text-center">
          <div className="text-4xl mb-4 select-none" aria-hidden="true">
            📝
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            나만의 메모장
          </h1>
          <p className="mt-3 text-sm text-gray-500 leading-relaxed">
            로그인하고 내 메모만 안전하게 관리하세요.
          </p>

          {error ? (
            <div
              role="alert"
              className="mt-6 w-full text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
            >
              {error}
            </div>
          ) : null}

          <div className="mt-8 w-full">
            <GoogleSignInButton />
          </div>

          <p className="mt-6 text-xs text-gray-400 leading-relaxed">
            로그인하면 Supabase에 계정 정보가 안전하게 저장돼요.
            <br />
            메모는 본인만 볼 수 있어요.
          </p>
        </div>
      </div>
    </div>
  );
}
