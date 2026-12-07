# 학원 서버 납품 지침 (v3 · 261208 첫 판)

> 출처: 하다 작업 폴더 `하다-학원관리\과제\261208-v3잘라보기층\결과\서버\납품-지침.md`를 261208에 복사. 원본은 v3 코드 저장소로 옮길 예정 — 옮기면 이 파일을 그 원본으로 바꾼다.

> 사람도 AI(운영 AI · 어사이드)도 이 순서 그대로 따라 한다. 모든 계정은 **원장 명의**(학원 하나 = 원장 계정의 GitHub · Supabase · 구글 클라우드 하나씩). 하다 계정을 쓰지 않는다.
> 비밀값(구글 클라이언트 비밀값 · 설정 코드)은 문서 · 채팅 · Git에 적지 않는다.
> 화면(웹앱) 배포 단계는 화면을 서버에 붙인 뒤 채운다 — 지금은 서버까지.

## 0. 준비물
- 원장 구글 계정(Gmail) — 로그인 · 구글 클라우드 주인 · 원장 직원 계정이 모두 이 메일.
- 원장 명의 GitHub 계정 · Supabase 계정(구글로 가입해도 됨).
- 학원 이름 · 관 이름(본관, 2관 …).

## 1. Supabase 프로젝트 만들기
1. supabase.com › New project. 이름은 영문(예: saebom-academy), 지역 Northeast Asia (Seoul), DB 비밀번호는 원장 비밀번호 관리자에 저장.
2. 만들어지면 Project Settings › General의 **Reference ID**(20자 영문)를 적어 둔다. 아래 `<ref>`.

## 2. 코드 올리기 · 서버 배포
1. 하다가 준 저장소를 원장 GitHub에 가져온다(Use this template 또는 Fork).
2. PC에서 저장소를 받고 그 안에서(Supabase CLI 필요):
   - `npx supabase login`
   - `npx supabase link --project-ref <ref>`
   - `npx supabase db push` — 서버 표 · 초대 · 계정 만들기 문 · 납품 설정이 올라감
   - `npx supabase functions deploy academy-window`
   - `npx supabase functions deploy academy-pages --no-verify-jwt`
   - `npx supabase functions deploy academy-setup --no-verify-jwt`
3. **설정 코드** 정하기: 16자 이상 무작위(예: 비밀번호 관리자의 "비밀번호 만들기"로 20자). 그 값을 Supabase › Edge Functions › Secrets에 이름 `ACADEMY_SETUP_CODE`로 넣는다(또는 `npx supabase secrets set ACADEMY_SETUP_CODE=…`). 원장에게만 알려 준다 — 5단계에 한 번 씀.
4. 확인: 브라우저로 `https://<ref>.supabase.co/functions/v1/academy-setup` → `{"ok":true,"needed":true}`.

## 3. 구글 로그인 앱 (원장 구글 계정으로 console.cloud.google.com)
1. 새 프로젝트(이름 예: saebom-academy). 약관 동의가 나오면 원장이 동의.
2. Google Auth Platform › 시작하기(브랜딩):
   - 앱 이름 = 학원 이름, 사용자 지원 이메일 = 원장 메일, 대상 = 외부, 개발자 연락처 = 원장 메일.
   - 애플리케이션 홈페이지 = `https://<ref>.supabase.co/functions/v1/academy-pages?page=home`
   - 개인정보처리방침 = `https://<ref>.supabase.co/functions/v1/academy-pages?page=privacy`
   - 승인된 도메인 = `supabase.co`. **로고는 올리지 않는다**(올리면 구글 인증 심사로 넘어감). 범위는 기본(email · profile · openid)만.
3. 클라이언트 › 클라이언트 만들기: 유형 웹 애플리케이션, 승인된 리디렉션 URI = `https://<ref>.supabase.co/auth/v1/callback`. 만든 뒤 나오는 **클라이언트 ID**와 **비밀값**을 4단계에서 바로 쓴다(비밀값은 다시 볼 수 없으니 창을 닫기 전에).
4. 대상 › **앱 게시** → 확인. 상태가 "프로덕션 단계"인지 본다.

## 4. Supabase 로그인 설정 (supabase.com › 그 프로젝트 › Authentication)
순서를 지킨다 — 계정 만들기 문(①)을 구글(②)보다 먼저.
1. Hooks › Add hook › Before User Created: 종류 Postgres, 스키마 `academy`, 함수 `before_user_created`, 켬 → Create(함께 나오는 권한 SQL은 실행해도 됨).
2. Sign In / Providers:
   - Allow new users to sign up = 켬(끄면 구글 첫 로그인도 막힘 — 모르는 사람은 ①의 문이 막음), Email = 켬, Confirm email = 켬(끄면 남이 초대된 메일로 먼저 메일 가입해 가로챌 수 있음).
   - Google › Enable 켬 → Client IDs에 3단계 클라이언트 ID, Client Secret에 비밀값(원장이 직접 붙여 넣기) → Save.
3. URL Configuration: Site URL = 화면 주소, Redirect URLs에 화면 주소. (화면 배포 전이면 비워 둠)
4. 확인: `https://<ref>.supabase.co/auth/v1/settings`(헤더 apikey = Project Settings › API의 publishable 키)에서 `"google":true`.

## 5. 처음 설정 — 학원 이름 · 원장 구글 아이디
- 화면이 있으면: 로그인 화면 › **관리자 전용** 버튼 → 설정 코드 · 학원 이름 · 원장 구글 메일 · 관 이름 → 저장. 끝나면 버튼이 사라진다.
- 화면 전이면: Supabase › SQL Editor에서 `select academy.setup('학원 이름', '원장 구글 메일', array['본관', '2관']);`
- 한 번만 된다(두 번째 · 직원이 이미 있는 서버는 거절). 잘못 넣었으면 하다에 연락.

## 6. 끝 확인
1. 원장이 화면(또는 하다 시험 페이지)에서 구글 버튼 → 원장 · 모든 관으로 들어가는지.
2. 소개 · 개인정보처리방침 페이지에 학원 이름과 원장 메일이 나오는지(5단계 값을 읽어 씀).
3. `academy-setup` 주소가 `{"ok":true,"needed":false}`.
4. 다른 구글 계정(초대 안 된)으로 로그인 → "이 학원에 초대받지 않은 계정입니다".
5. 설정 코드는 더 쓸 일이 없다 — Secrets에서 `ACADEMY_SETUP_CODE`를 지워도 된다.

## 문제가 생기면
- 구글 로그인 뒤 "초대받지 않은 계정": 5단계를 안 했거나 메일 오타 → SQL Editor `select email, role, accepted_at from academy.invites;`로 확인.
- "설정 코드가 다름": 2-3단계 값과 다름(대소문자 구분). Secrets에서 새로 넣고 다시.
- 구글 화면에 "확인되지 않은 앱": 3-4 앱 게시를 안 함.
