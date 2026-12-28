# 멍옷장 — 안드로이드 앱 + 웹앱(PWA) 패키지

반려견에게 옷을 입혀 보는 힐링 미니앱 **멍옷장**을

- ① **안드로이드 앱**으로 빌드해서 (테스트 → 구글 플레이스토어 출시), 그리고
- ② **무료 웹앱(PWA)**으로 인터넷에 올려 폰 홈 화면에 설치할 수 있게

포장해 둔 프로젝트예요. 게임 화면과 그림 79장은 원본 멍옷장을 그대로 담았고, 앱·웹앱으로 열리게 하는 껍데기(카파시터 설정, 매니페스트, 서비스워커, 아이콘, 개인정보처리방침, 자동 빌드 설정)를 더했어요.
프로그램을 새로 짤 필요 없이, 아래 순서대로 **따라 하기만** 하면 됩니다.

> 💡 **제일 빠른 길**: 돈도 설치도 없이 10분 만에 폰에서 멍옷장을 앱처럼 써 보려면 → **3장. 웹앱(PWA) 먼저 올리기** 부터 보세요.
> 실제 안드로이드 앱 파일(APK/AAB)을 만들려면 → **1장. 안드로이드 앱 (APK/AAB) 만들기**, 스토어 출시 절차는 → **2장. 구글 플레이스토어에 출시하기** 로 이어서 보면 돼요.

---

## 한눈에 보는 길

| 하고 싶은 것 | 준비물 | 걸리는 시간 | 어디로 |
|---|---|---|---|
| 폰 홈 화면에 앱처럼 띄워서 쓰기 (무료) | 인터넷만 | 10분 | 3장 |
| 테스트용 안드로이드 앱(APK)을 내 폰에 설치 | 컴퓨터 + Node.js + Android Studio (모두 무료) | 첫 설치는 30~60분 | 1장 |
| 구글 플레이스토어에 정식 출시 | 위 준비물 + 개발자 계정 **25달러(1회)** + 테스터 12명·14일 | 최소 2~3주 | 1장 → 2장 |

---

## 폴더 구조

```
mungotjang-app/
├─ www/                          ← 앱 화면 전체 (여기만 고치면 앱·웹앱이 함께 바뀜)
│  ├─ index.html                 ← 멍옷장 게임 화면 (원본 + 웹앱 설정 태그 추가)
│  ├─ *.png (79장)               ← 멍옷장 그림 에셋 원본 그대로
│  ├─ manifest.json              ← 웹앱 이름·아이콘·화면 설정
│  ├─ sw.js                      ← 오프라인 캐시 서비스워커
│  ├─ icon-192.png, icon-512.png ← 앱 아이콘 (보리 그림 + 크림색 #fff4e4 배경)
│  └─ privacy-policy.html        ← 개인정보처리방침 (인터넷에 같이 올라가는 사본)
├─ privacy-policy.html           ← 개인정보처리방침 (원본 · 내용은 www 안과 동일)
├─ capacitor.config.json         ← 앱 ID(com.mungotjang.app)·앱 이름·웹 폴더 설정
├─ package.json                  ← 카파시터(Capacitor) 부품 목록과 명령어 모음
├─ .github/workflows/
│  ├─ build-apk.yml              ← 깃허브에서 테스트용 APK를 자동 빌드
│  └─ deploy-pages.yml           ← 깃허브에서 웹앱(PWA)을 자동 배포
├─ .gitignore                    ← 깃허브에 올리면 안 되는 파일(서명 키 등) 목록
└─ README.md                     ← 지금 읽고 있는 이 문서
```

> `android/` 폴더는 지금 없어요. 1장의 `npx cap add android` 명령을 실행할 때 새로 만들어집니다(언제든 다시 만들 수 있는 임시 폴더).

---

## 시작하기 전에 준비할 것 (안드로이드 앱을 만들 때만)

| 준비물 | 설명 |
|---|---|
| 컴퓨터 | Windows 또는 Mac |
| **Node.js 24 이상 (LTS)** | <https://nodejs.org> 에서 초록색 **LTS** 버튼으로 설치. 설치 후 새 터미널에서 `node -v` 했을 때 `v24.` 이상이면 OK (카파시터 9는 Node 24 이상이 필요해요) |
| **Android Studio (최신)** | <https://developer.android.com/studio> 에서 설치. Capacitor 9는 **2026.1.4 이상**이 필요해요. 설치 마법사에서 Android SDK를 함께 설치하고, 요새는 **JDK(자바)도 Android Studio가 알아서 챙겨줘요** — 따로 자바를 설치할 필요 없습니다 |
| 안드로이드 폰 (선택) | USB 케이블로 연결해 실제 폰에서 테스트. 폰에서 `설정 → 휴대전화 정보 → 빌드번호`를 7번 톡톡 누르면 개발자 모드가 열리고, `개발자 옵션 → USB 디버깅`을 켜 두세요 |
| **Google Play Console 개발자 계정** (스토어 출시 때만) | <https://play.google.com/console> 에서 가입, **25달러 1회 결제** |

### 터미널(명령어 창) 여는 법

- **Windows**: 시작 메뉴에서 `PowerShell` 또는 `터미널`을 검색해서 실행
- **Mac**: `터미널` 실행 (Launchpad → 기타 → 터미널)

명령어를 치기 전에 **이 `mungotjang-app` 폴더로 이동**해야 해요. 방법은 두 가지:

- 터미널 창에 `cd ` 라고 치고(뒤에 한 칸 띄우기), 탐색기(맥은 Finder)에서 `mungotjang-app` 폴더를 터미널 창으로 **끌어다 놓으면** 경로가 자동으로 붙습니다 → Enter
- 또는 직접 입력: 예) `cd C:\Users\내이름\Downloads\mungotjang-app` / 맥 `cd ~/Downloads/mungotjang-app`

---

## 1장. 안드로이드 앱 (APK/AAB) 만들기

### 1-1. 처음 한 번만: 안드로이드 프로젝트 만들기

터미널에서 다음 세 줄을 **한 줄씩** 실행하세요.

```bash
npm install
npx cap add android
npx cap open android
```

| 명령어 | 하는 일 |
|---|---|
| `npm install` | 앱을 만드는 데 필요한 부품(카파시터)을 인터넷에서 내려받습니다. 몇 분 걸려요 |
| `npx cap add android` | `android` 폴더를 새로 만듭니다. **처음 한 번만** 하면 됩니다 |
| `npx cap open android` | Android Studio가 열리면서 프로젝트가 준비됩니다. 처음에는 Gradle이 필요한 것들을 내려받느라 **몇 분~십몇 분** 걸릴 수 있어요. 아래쪽 진행 표시줄이 끝날 때까지 기다리세요 |

> ⚠️ **처음 한 번만 하는 것은 `cap add`** 입니다. 이미 `android` 폴더가 있는데 다시 실행하면 "already exists" 오류가 나요. 그럴 때는 `npx cap sync android` 만 하면 됩니다.

### 1-2. 폰에서 테스트하기 (테스트용 APK)

**방법 A — Android Studio에서 바로 실행 (제일 쉬움)**

1. Android Studio 상단 가운데의 기기 선택 칸에서 USB로 연결한 폰(또는 에뮬레이터)을 고릅니다.
   - 에뮬레이터(컴퓨터 안의 가상 폰)가 없다면: 오른쪽 `Device Manager` → `+` → `Create Virtual Device` → 아무 폰(예: Pixel) 고르기 → 최신 Android 버전을 내려받아 만들기
2. 초록색 **▶ Run** 버튼 클릭 → 잠시 뒤 폰에 멍옷장이 설치되고 열립니다 🎉

**방법 B — APK 파일로 만들기 (폰으로 옮겨서 설치하고 싶을 때)**

1. Android Studio 메뉴: **Build → Build App Bundle(s) / APK(s) → Build APK(s)**
2. 오른쪽 아래 알림에서 **locate** 를 누르면 폴더가 열립니다
3. 결과물: `android/app/build/outputs/apk/debug/app-debug.apk`
4. 이 파일을 폰으로 보내(카카오톡 나에게 보내기, USB 케이블, 구글 드라이브 등) 탭해서 설치.
   폰이 "출처를 알 수 없는 앱"이라고 막으면, 설정에서 "이 출처의 앱 설치 허용"을 켜 주세요.

**명령어로 APK 만들기 (선택)**: `npm run build:android` → 결과물은 같은 위치의 `app-debug.apk`
(Windows에서는 `cd android` 후 `gradlew.bat assembleDebug`)

> 💡 **컴퓨터에 아무것도 설치하지 않고 APK를 받는 법**: 이 폴더를 GitHub 저장소에 올리면, 들어 있는 `.github/workflows/build-apk.yml` 이 자동으로 APK를 만들어 줍니다. 저장소 → **Actions** 탭 → `테스트용 APK 자동 빌드` → **Run workflow** → 초록불이 되면 아래 **Artifacts** 의 `mungotjang-debug-apk` 를 내려받기 → 압축을 풀면 `mungotjang-debug.apk`! (공개 저장소는 무료, 비공개 저장소는 무료 플랜에서도 매달 무료 빌드 시간이 있어요.) 단, 이렇게 나오는 APK는 **테스트용(디버그 서명)**이라 스토어 제출용은 아닙니다.

### 1-3. 스토어에 올릴 AAB(앱 번들) 만들기 — 서명 포함

구글 플레이에는 APK가 아니라 **AAB** 파일을 냅니다. 그래서 **서명 키(keystore)** 가 필요해요.

1. Android Studio 메뉴: **Build → Generate Signed App Bundle / APK…**
2. **Android App Bundle** 을 고르고 → **Next**
3. **Create new…** 를 눌러 키 저장소(keystore)를 새로 만듭니다
   - 저장 위치(예: `문서\mungotjang-key.jks` — 프로젝트 폴더 **밖에** 둬도 됩니다), 비밀번호, 별칭(alias), 키 비밀번호를 정하고 잘 적어 둡니다
   - ⚠️⚠️ **이 keystore 파일과 비밀번호를 잃어버리면 앱을 영영 업데이트할 수 없어요.** 컴퓨터와 클라우드(또는 다른 기기) 두 군데 이상에 따로 백업하고, GitHub·메신저·메일에는 절대 올리지 마세요 (`.gitignore` 가 키 파일을 막아 두긴 하지만 안전은 직접 지키는 거예요)
4. Build Variants에서 **release** 선택 → **Finish**
5. 결과물: `android/app/build/outputs/bundle/release/app-release.aab` ← 이 파일을 스토어에 올립니다

> 명령어 `npm run build:android:aab` 는 **서명 없는** AAB 초안만 만들어요. 스토어 제출용은 위 Android Studio 메뉴(서명 포함)가 가장 쉽고 안전합니다.

### 1-4. 멍옷장 내용을 고쳤을 때 (업데이트)

1. `www/` 안의 파일을 고칩니다 (예: `index.html`, 그림, 문구)
2. `www/sw.js` 맨 위의 `CACHE_VERSION = 'v1'` 을 `'v2'` 처럼 하나 올려요 (폰이 새 버전을 다시 받도록)
3. 터미널에서 `npm run cap:sync` (= `npx cap sync android`) → 안드로이드 폴더에 새 `www`가 반영됩니다
4. 다시 빌드(1-2 또는 1-3). 스토어에 새로 올릴 때는 버전도 올려요:
   - `package.json`의 `"version"` (예: 1.0.0 → 1.0.1)
   - `android/app/build.gradle` 의 `versionName` (화면에 보이는 버전)과 **`versionCode` (정수, 꼭 1씩 커져야 함)** — Android Studio 왼쪽 Project 창에서 `app → build.gradle (Module :app)` 을 찾을 수 있어요

---

## 2장. 구글 플레이스토어에 출시하기 (개인 개발자 체크리스트)

> 아래 내용은 2026년 말 기준 일반적인 절차입니다. Play Console에 표시되는 최신 안내를 항상 우선으로 확인하세요.

### 2-1. 개발자 계정 만들기 (1회 25달러)

- [ ] <https://play.google.com/console> 접속 → Google 계정 로그인 → 개발자 계정 가입
- [ ] 계정 유형 **개인** 선택 → 이름·주소·전화번호 입력 → **개발자 등록비 25달러 결제(평생 1회)**
- [ ] **신원 확인** (신분증·주소 증명서 등 업로드) — 보통 1~3일
- [ ] (참고) 결제 후 계정 활성화까지 보통 1~2일

### 2-2. 앱 만들기 — 준비물 체크리스트

Play Console → **앱 만들기**

- [ ] 앱 이름: **멍옷장**
- [ ] 기본 언어: **한국어**
- [ ] 앱 또는 게임: **앱** / 무료
- [ ] 카테고리: `앱 → 라이프스타일` (또는 `게임 → 캐주얼`)

스토어에 올릴 재료:

- [ ] **AAB 파일**: `android/app/build/outputs/bundle/release/app-release.aab` (1-3에서 생성)
- [ ] **앱 아이콘 512×512 PNG**: `www/icon-512.png` 파일을 그대로 올리면 돼요
- [ ] **대표 그래픽 이미지 1024×500** (PNG 또는 JPG, 투명 배경 불가): 아직 없어요. 멍옷장 방/공원 배경 그림(`www/room-bg.png` 등)으로 만들거나, 챠티에게 "플레이스토어 대표 이미지 1024×500으로 만들어 줘"라고 부탁하면 만들어 줘요
- [ ] **스마트폰 스크린샷 최소 2장** (최대 8장): 폰에서 멍옷장을 열어 캡처 (세로 화면 그대로, 짧은 변 320px 이상)
- [ ] **짧은 설명 (80자 이내)** 예: "우리 강아지에게 옷을 입혀 보는 힐링 옷장 놀이 ✂️"
- [ ] **자세한 설명 (4000자 이내)**: 멍옷장에서 무엇을 할 수 있는지 소개
- [ ] **개인정보처리방침 URL (인터넷에 공개된 주소)**: 3장 방법으로 `www`를 올리면 생기는 주소 + `/privacy-policy.html`
  - 예: `https://내사이트.netlify.app/privacy-policy.html`
  - ⚠️ **올리기 전에** `privacy-policy.html`의 `[운영자 이름]`, `[연락처 이메일]`, 시행일을 실제 내용으로 바꾸고 맨 위 `[작성 안내 · 초안]` 상자를 지우세요. 루트와 `www/` 안에 같은 파일이 두 개 있으니 **두 파일을 똑같이** 고쳐 주세요

**Play Console → 앱 콘텐츠** 에서 해야 하는 선언들:

- [ ] **개인정보처리방침**: 위 공개 URL 붙여넣기
- [ ] **앱 액세스 권한**: 모든 기능을 로그인 없이 쓸 수 있으니 "모든 기능이 제한 없이 이용 가능" 으로 체크
- [ ] **광고**: "내 앱에 광고가 포함되어 있지 않음"
- [ ] **콘텐츠 등급 설문**: 광고 없음·유료 기능 없음·개인정보 교환 없음 → 결과는 보통 **전체이용가**
- [ ] **타깃층 및 콘텐츠**: 설문에 답하기 (아동을 주 이용층으로 하지 않으면 "13세 이상" 등으로)
- [ ] **데이터 보안**: 멍옷장은 어떤 데이터도 수집·전송하지 않아요 → **"앱이 데이터를 수집하거나 공유하지 않음"** 으로 체크 (기기 안 저장만 있음)
- [ ] **정부 앱 / 금융 / 건강 등**: 해당 없음
- [ ] **타깃 API 레벨**: 최신 Android Studio로 1-3을 빌드하면 최신 요구사항(API 37)을 자동으로 충족해요

### 2-3. 비공개 테스트 — 테스터 12명 · 14일 (개인 개발자 필수!)

2023년 11월 이후에 만든 **개인 개발자 계정**은 곧바로 정식 출시할 수 없고, 먼저 **비공개 테스트**를 통과해야 합니다.

> **조건: 테스터 12명 이상이 테스트에 참여(초대 수락)한 상태가 14일 동안 이어져야** 프로덕션(정식 출시) 신청을 할 수 있어요.
> 12명이 14일 내내 매일 앱을 켜야 하는 건 아니고, **참여 상태가 14일 동안 유지**되면 됩니다. (정책은 바뀔 수 있으니 Play Console 화면에 뜨는 문구를 꼭 확인하세요!)

- [ ] **테스터 12명 이상 확보**: 서로 다른 Google 계정 12개 이상 (가족·지인에게 미리 "앱 테스트 좀 도와줘!" 부탁해 두기 — 같은 사람이 계정 여러 개로 참여하는 건 정책 위반이에요)
- [ ] Play Console → **테스트 → 비공개 테스트 → 테스터** 탭 → **이메일 목록 만들기** → 테스터 12명의 Gmail 주소 추가 → 저장
- [ ] **출시 트랙** 화면 → **새 출시 만들기** → 1-3의 AAB 업로드 → 출시 이름(예: 1.0.0 테스트) → 출시 노트(예: "첫 테스트 버전입니다") → **검토 시작 → 비공개 테스트 출시**
- [ ] 테스터들에게 **초대 링크(옵트인 링크)** 를 보내고, 각자 링크에서 **참여 수락**하게 하기 (수락한 계정만 테스터 수에 들어감)
- [ ] 14일 동안 참여 인원이 12명 아래로 떨어지지 않게 유지하고, 테스터에게 사용 후기를 한두 줄 받아 두기
- [ ] Play Console 홈(또는 **프로덕션 액세스**)에 뜨는 **"프로덕션 액세스 신청"** 설문 답하기 (테스트에 대해 무엇을 배웠는지 등)
- [ ] 승인되면 → **프로덕션 → 새 출시 만들기** → AAB 업로드 → **출시 검토 제출**
- [ ] 심사 통과(보통 몇 시간~며칠, 첫 출시는 1주일 이상 걸릴 수 있음) → 스토어에 공개! 🎉

### 2-4. 출시 후 업데이트

- 새 AAB를 올리기 전에 버전을 꼭 올리세요: `package.json` version, `android/app/build.gradle` 의 `versionName` 과 **`versionCode`(+1)**
- 업데이트도 검토를 거쳐요 (보통 몇 시간~며칠)

---

## 3장. 무료 웹앱(PWA)으로 먼저 올리기 — 제일 빠르고 쉬운 길

`www` 폴더 하나만 올리면 돼요. 폰 브라우저에서 열고 **"홈 화면에 추가"** 를 누르면 아이콘이 생기고, 앱처럼 주소창 없이 전체 화면으로 열려요. 인터넷이 없어도 열려요(서비스워커 캐시).
**개인정보처리방침 공개 주소도 여기서 함께 생겨요.**

### 방법 A. Netlify Drop — 가장 쉬움, 무료, 1분

1. <https://app.netlify.com/drop> 접속 → 로그인(Google 계정으로 간단히)
2. 탐색기(맥은 Finder)에서 이 프로젝트의 **`www` 폴더를 통째로** 페이지 가운데에 **끌어다 놓기**
3. 잠시 뒤 `https://○○○.netlify.app` 주소가 생겨요 → 폰 브라우저에서 열어 보기
4. 폰 브라우저 메뉴 → **"홈 화면에 추가"** (Chrome: 오른쪽 위 ⋮ → 홈 화면에 추가 / Safari: 공유 → 홈 화면에 추가) → 홈 화면에 보리 아이콘으로 **멍옷장** 이 생겨요
5. 개인정보처리방침 주소: `https://○○○.netlify.app/privacy-policy.html` ← 2장의 스토어 등록에 이 주소를 써요
   - ⚠️ 먼저 `www/privacy-policy.html` 의 `[운영자 이름]`·`[연락처 이메일]`·시행일을 채우고 `[작성 안내 · 초안]` 상자를 지우세요

> 무료 플랜으로도 주소가 계속 유지돼요. 사이트 이름(`○○○`)은 Netlify의 Site configuration → Change site name 에서 바꿀 수 있어요.

### 방법 B. GitHub Pages — 무료, 내 주소로 계속 운영

> GitHub Pages는 저장소가 **공개(Public)** 여야 해요. 올리는 파일은 모두 공개돼도 괜찮은 것들입니다 (비밀번호·키 파일 없음).

**B-1. 이 프로젝트를 통째로 올려서 자동 배포 (추천 · `.github/workflows/deploy-pages.yml` 사용)**

1. <https://github.com> → **New repository** → 이름 예: `mungotjang` → **Public** → Create repository
2. 이 `mungotjang-app` 폴더의 **안에 있는 것들을 전부** 올립니다
   - 제일 쉬운 방법: **GitHub Desktop** 프로그램으로 저장소를 Add → Commit → Push (점(.)으로 시작하는 `.github` 폴더까지 안전하게 올라가요)
   - 또는 저장소 페이지 → **Add file → Upload files** 에 폴더를 끌어다 놓기 (한 번에 100개까지, 우리 파일은 약 90개라 한 번에 가능. 단, 웹 업로드는 숨은 폴더 `.github` 가 빠질 수 있으니 그때는 아래 B-2 또는 GitHub Desktop을 쓰세요)
3. 저장소 → **Settings → Pages → Build and deployment → Source: GitHub Actions** 로 선택
4. **Actions** 탭에서 `웹앱(PWA)을 GitHub Pages에 배포` 가 초록불이 되면 완료!
   주소: `https://<깃허브아이디>.github.io/<저장소이름>/`
5. 개인정보처리방침 주소: `https://<깃허브아이디>.github.io/<저장소이름>/privacy-policy.html`

**B-2. 웹앱만 따로 올리기 (워크플로 없이)**

1. 새 저장소를 만들고 **`www` 폴더 안의 파일들만** 모두 업로드
2. **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**
3. 1~2분 뒤 `https://<깃허브아이디>.github.io/<저장소이름>/` 공개

### 웹앱(PWA) 확인 포인트

- 주소가 `https://` 로 시작해야 홈 화면 설치·오프라인 캐시가 동작해요 (Netlify·GitHub Pages 모두 자동 HTTPS)
- 앱 이름·아이콘·테마색(`#fff8ee`)은 `www/manifest.json` 에서 바꿀 수 있어요
- `www` 내용을 새로 올렸는데 폰에서 옛 화면이 보이면: `www/sw.js` 의 `CACHE_VERSION` 을 `'v1'` → `'v2'` 로 올려 다시 올리고, 폰에서는 앱을 완전히 껐다 다시 열기

---

## 자주 겪는 문제 (FAQ)

| 증상 | 해결 |
|---|---|
| `npx : 이 명령을 찾을 수 없습니다` (또는 `'npx'은(는) 인식할 수 없는 명령`) | Node.js 설치 후 **터미널을 껐다 새로 열기**. `node -v` 로 v24 이상인지 확인 |
| `android platform already exists` | 이미 `android` 폴더가 있어요. `npx cap add android` 대신 `npx cap sync android` 만 실행 |
| Gradle 다운로드가 너무 오래 걸려요 | 첫 빌드만 그래요(인터넷에서 필요한 것을 많이 내려받음). 10~20분 이상 걸릴 수 있으니 기다리기 |
| Android Studio에 JDK 관련 빨간 오류 | Settings → Build, Execution, Deployment → Build Tools → Gradle → **Gradle JDK** 를 Android Studio에 포함된 JDK(예: `jbr-21`, `Embedded JDK`)로 선택 → Sync |
| 앱에 흰 화면만 보여요 | 터미널에서 `npx cap sync android` 후 다시 실행. 웹 브라우저로 `www/index.html` 을 열어 정상인지도 확인 |
| 폰에 APK 설치가 안 돼요 | 폰 설정에서 "출처를 알 수 없는 앱 설치" 허용 (테스트 APK는 디버그 서명이라서요) |
| `npm install` 후 스크립트가 차단됐다는 경고 (npm 12 이상) | `npx cap doctor` 실행 → 안내되는 패키지를 `npm install-scripts approve <이름>` → `npm rebuild` |
| 앱 아이콘을 바꾸고 싶어요 | `www/icon-192.png`, `www/icon-512.png` 를 새 이미지로 바꾸고 `npx cap sync android` 후, Android Studio 왼쪽 Project 창의 `android/app/src/main/res` 에서 아이콘을 Image Asset Studio로 교체 (또는 `npx @capacitor/assets generate --android`) |
| 테스터 12명이 모자라요 | 가족·친구의 Google 계정으로 12명 이상 모으기 (미리 부탁하고, 각자 초대 수락하게 하기) |
| 스토어에서 개인정보처리방침 URL을 요구해요 | 3장 방법으로 올린 주소 + `/privacy-policy.html` |
| 웹앱에서 폰 홈 화면에 추가했는데 아이콘이 옛것이에요 | 홈 화면 아이콘을 지우고 브라우저에서 다시 "홈 화면에 추가" |

---

## 명령어 요약

| 하고 싶은 일 | 명령어 |
|---|---|
| 부품 설치 (처음 한 번) | `npm install` |
| 안드로이드 폴더 만들기 (처음 한 번) | `npm run cap:add` (= `npx cap add android`) |
| `www` 수정 후 안드로이드에 반영 | `npm run cap:sync` (= `npx cap sync android`) |
| Android Studio 열기 | `npm run cap:open` (= `npx cap open android`) |
| 테스트용 APK를 명령어로 빌드 | `npm run build:android` (Windows는 `cd android` → `gradlew.bat assembleDebug`) |
| 서명 없는 release AAB 초안 | `npm run build:android:aab` (스토어 제출용은 Android Studio의 *Generate Signed App Bundle* 권장) |

---

## 이 패키지의 설정 값 (참고)

| 항목 | 값 |
|---|---|
| 앱 이름 | 멍옷장 |
| 앱 ID (패키지명) | `com.mungotjang.app` |
| 화면 테마·배경색 | `#fff8ee` (아이콘 배경 `#fff4e4`) |
| 화면 방향 | 세로 고정(`portrait`) / 독립 창(`standalone`) |
| 저장 방식 | 기기 안 `localStorage` 만 사용 · 서버 전송·광고·결제·수집 없음 |
| 카파시터 | `@capacitor/core`, `@capacitor/android`, `@capacitor/cli` 9.2.1 계열 |
| 요구 사항 | Node.js 24 이상 · Android Studio 2026.1.4 이상 · JDK 17 이상(Android Studio 포함 JDK 사용) · Android 8.0(API 26) 이상 |
| 앱 아이콘 | `mini-apps/mungotjang/bori-combo-t01-h02.png` 를 크림색 배경 중앙에 배치해 생성 |
