This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Supabase 설정

이 프로젝트는 메모 저장에 [Supabase](https://supabase.com/)를 사용합니다.

### 1. Supabase 프로젝트 만들기

1. [supabase.com](https://supabase.com/)에 가입하고 새 프로젝트를 만듭니다.
2. 프로젝트 대시보드 → **Settings → API**에서 두 값을 복사합니다.
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **Project API keys → anon public** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

> 주의: `service_role` 키는 절대 클라이언트에 노출하지 마세요. 이 앱은 `anon` 키만 사용합니다.

### 2. `.env.local` 채우기

프로젝트 루트의 `.env.local` 파일에 위에서 복사한 값을 붙여 넣습니다.

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

`.env.local`은 `.gitignore`에 의해 무시되므로 깃에 커밋되지 않습니다. (`.env.example` 파일이 템플릿입니다.)

### 3. Google OAuth 설정

이 앱은 **구글 계정으로만 로그인**할 수 있습니다. 두 곳을 설정해야 해요.

#### 3-1. Google Cloud Console에서 OAuth 클라이언트 만들기

1. [Google Cloud Console](https://console.cloud.google.com/) 접속 → 프로젝트 선택(없으면 새로 만들기).
2. 좌측 메뉴 **APIs & Services → OAuth consent screen**에서 동의 화면을 먼저 설정합니다 (User Type은 "External"이면 충분합니다).
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**를 선택합니다.
4. Application type은 **Web application**을 고릅니다.
5. **Authorized redirect URIs**에 다음을 정확히 추가합니다:
   - `https://<프로젝트>.supabase.co/auth/v1/callback`
   - `<프로젝트>` 부분은 본인의 Supabase Project URL의 서브도메인입니다. (예: `abcd1234.supabase.co`이면 `https://abcd1234.supabase.co/auth/v1/callback`)
6. 생성 후 표시되는 **Client ID**와 **Client Secret**을 복사해둡니다.

#### 3-2. Supabase 대시보드에 Google 자격 증명 입력

1. Supabase 대시보드 → **Authentication → Providers** 이동.
2. **Google** 항목을 펼치고 **Enabled**를 켭니다.
3. 위에서 복사한 **Client ID**와 **Client Secret**을 붙여 넣습니다.
4. **"Skip nonce check"** 옵션은 보안을 위해 **비활성화** 상태를 유지하세요.
5. 저장합니다.

> "redirect_uri_mismatch" 에러가 뜨면 3-1의 redirect URI 철자/프로토콜/슬래시까지 정확히 일치하는지 다시 확인하세요.

### 4. 초기 스키마 + RLS 마이그레이션 적용

Supabase 대시보드 → **SQL Editor** → **New query**를 열고, 아래 두 파일을 **순서대로** 붙여넣어 실행합니다.

1. [`supabase/migrations/0001_init_memos.sql`](./supabase/migrations/0001_init_memos.sql)
   - `public.memos` 테이블 (id, user_id, title, content, created_at, updated_at)
   - `updated_at` 자동 갱신 트리거
   - `(user_id, updated_at desc)` 인덱스
2. [`supabase/migrations/0002_auth_rls.sql`](./supabase/migrations/0002_auth_rls.sql)
   - `user_id`를 NOT NULL로 강제하고 기본값을 `auth.uid()`로 지정
   - 테이블에 RLS를 활성화
   - SELECT / INSERT / UPDATE / DELETE 4가지 정책 추가 — 각 사용자는 본인 메모만 접근 가능

> RLS가 활성화되면 클라이언트는 더 이상 `user_id`를 직접 보낼 필요가 없습니다. 로그인한 사용자의 ID가 DB default로 자동 입력돼요.

### 5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열면 로그인하지 않은 상태에서는 자동으로 `/login`으로 이동합니다.
**"구글로 로그인"** 버튼을 누르면 Google 인증을 거쳐 `/auth/callback`을 통해 다시 홈으로 돌아옵니다.

로그아웃은 헤더 우측의 **"로그아웃"** 버튼으로 가능합니다.

