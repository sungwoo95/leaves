# CLAUDE.md

문제를 분할·정복하는 과정을 시각화하는 협업 서비스. 이 문서는 Claude Code가 이 저장소에서
작업할 때 지켜야 할 규칙을 정의한다.

## 구조

루트에 package.json이 **없다.** npm 명령은 반드시 아래 두 디렉터리 중 하나에서 실행한다.

| 디렉터리 | 스택 |
| --- | --- |
| `leavesback` | Express + TypeScript, MongoDB, WebSocket(`ws`), JWT, firebase-admin, Liveblocks |
| `leavesfront` | Vite + React 19 + TypeScript, MUI, cytoscape, BlockNote, Liveblocks, Firebase Auth |

## 명령어

```
cd leavesback  && npm install                  # 의존성 설치
cd leavesback  && npm run dev                  # nodemon + ts-node
cd leavesback  && npm run typecheck            # tsc --noEmit
cd leavesback  && npm run build                # tsc -> dist/

cd leavesfront && npm install --legacy-peer-deps   # 옵션 필수 (아래 참고)
cd leavesfront && npm run dev                      # vite
cd leavesfront && npm run typecheck                # tsc --noEmit
cd leavesfront && npm run build                    # vite build
```

프론트엔드는 `--legacy-peer-deps` 없이는 설치가 실패한다. `firebase@10.x`를
`react-firebaseui@6.0.0`이 지원하지 않아 peer dependency가 충돌한다 (커밋 `62fa796`).

`leavesback`에서 `npm install`을 실행하면 최신 npm이 `package-lock.json`에서 `firebase-admin`의
optional peer 항목(`gcp-metadata` 계열, 약 88줄)을 제거한다. 이번 작업과 무관한 변경이므로
커밋에 섞지 말고 `git checkout -- leavesback/package-lock.json`으로 되돌린다.
(참고: Dockerfile은 node 22.13.0을 쓴다. 로컬 node 버전이 다르면 락파일 차이가 더 커질 수 있다.)

## 개발 흐름

작업 하나당 아래 순서를 돈다. 한 번에 하나씩만 진행한다.

1. **범위 합의** — 무엇을 할지 한 문장으로 정한다. 큰 작업은 계획을 먼저 제시하고 승인받은 뒤 코드를 쓴다.
2. **브랜치** — `fix/` `feat/` `chore/` `refactor/` 접두어로 브랜치를 판다. main에서 직접 작업하지 않는다.
3. **구현** — 대상 파일을 좁게 잡는다. 대형 파일은 함수 단위로 지정받는다.
4. **검증 (Claude 책임)** — 수정한 워크스페이스에서 `npm run typecheck`. 결과를 그대로 보고한다.
5. **리뷰 (사용자 책임)** — 사용자가 `git diff`를 확인한다. 요청하지 않은 파일이 섞였는지가 핵심 체크포인트.
6. **커밋 (Claude가 수행)** — 한국어, `fix:` / `feat:` / `chore:` / `refactor:` 접두어.
7. **PR** — 브랜치를 push하고 GitHub에서 PR을 열어 머지한다. **머지 = 배포**이므로 머지는 사용자가 결정한다.
8. **정리** — 작업이 끝나면 `/clear`. 새로 정한 규칙은 이 문서에 반영한다.

### 역할 분담

**반드시 사용자에게 확인받을 것**

- 배포에 영향을 주는 변경 — `.github/workflows/`, `Dockerfile`, `docker-compose.yml`, `nginx.conf`, 시크릿
- DB 스키마나 데이터에 손대는 일 (개발/운영 DB가 분리되어 있지 않음)
- 의존성 추가, 메이저 버전 업그레이드
- 구조를 바꾸는 리팩터링

**Claude가 스스로 판단할 것** — 버그 수정의 구현 방식, 코드 배치, 검증 방법, 커밋 메시지 문구.

### main 보호

`.githooks/pre-push`가 main으로의 직접 push를 차단한다. 새로 클론한 뒤에는 아래를 한 번 실행해야
훅이 활성화된다 (git config는 저장소에 커밋되지 않는다).

```
git config core.hooksPath .githooks
```

`.claude/settings.json`은 `git push origin main`과 force push를 별도로 차단한다. 훅과 권한 설정,
두 겹이다. 일반 브랜치 push는 매번 사용자 승인을 거친다.

## 작업 규칙

### 1. 코드를 수정하면 반드시 타입체크까지 통과시킨다

이 저장소에는 **자동화된 테스트가 없다.** 유일한 자동 검증 수단이 `tsc`이므로,
수정한 워크스페이스에서 `npm run typecheck`를 실행하고 결과를 그대로 보고한다.
통과 여부를 확인하지 않은 채 작업을 완료했다고 말하지 않는다.

2026-08-01 기준 양쪽 모두 에러 0개로 통과하는 것을 확인했다 (백엔드, 프론트엔드 `src` 38개 파일).
따라서 타입 에러가 나오면 tsconfig 문제가 아니라 **방금 넣은 변경 때문**이라고 보면 된다.
둘 다 `strict: true`다.

### 2. 공유 타입은 `sharedTypes.ts` 한 파일로 모여 있다

프론트/백이 WebSocket으로 주고받는 13개 심볼(`WsMessageType`, `NodeData`, `Edge`,
`Directory`, `DeleteLeafData` 등)은 아래 두 파일에 **완전히 같은 내용**으로 존재한다.

```
leavesback/src/sharedTypes.ts
leavesfront/src/sharedTypes.ts
```

각 워크스페이스의 `types.ts` / `types.tsx`는 이 파일을 `export *`로 재노출하고,
자기만 쓰는 타입만 추가로 정의한다. 기존 import 경로(`./types`)는 그대로 동작한다.

**수정 절차**: 한쪽 `sharedTypes.ts`를 고친 뒤 그 워크스페이스에서 아래를 실행한다.

```
npm run sync:shared-types
```

두 파일이 어긋난 채로 두면 `npm run typecheck`가 실패한다
(`scripts/check-shared-types.mjs`). 한쪽만 고쳐도 tsc는 통과하고 런타임 통신에서만
깨지던 문제를, 이 검사로 메운다.

**왜 공유 패키지로 묶지 않았나.** `.github/workflows`가 `docker build ./leavesback`,
`docker build ./leavesfront`로 **각 디렉터리를 빌드 컨텍스트로** 쓴다. 루트에 `shared/`를
두면 두 Docker 빌드 어디에서도 보이지 않아 배포가 깨진다. 제대로 묶으려면 워크플로와
Dockerfile을 함께 고쳐야 하므로, 배포 작업과 묶어서 진행한다.

### 3. main 브랜치에 푸시하지 않는다

`.github/workflows/backend.yml`, `frontend.yml`이 `main` 푸시에 반응해 Docker 이미지를
빌드·푸시한다. 즉 **main 푸시 = 배포**다. 작업은 항상 feature 브랜치에서 하고,
`git push`는 `.claude/settings.json`에서 차단되어 있다. 배포는 사람이 결정한다.

### 4. 새 `.json` 파일을 만들 때 주의

과거 `.gitignore`에 `*.json`이 있어 모든 JSON이 무시됐다. 현재는 시크릿 파일만
무시하도록 좁혔지만, 새 파일을 추가한 뒤에는 `git status`로 실제 추적되는지 확인한다.

### 5. 개발 DB가 운영 DB와 분리되어 있지 않다

`leavesback/.env`의 `MONGO_URI` 하나로 로컬 개발과 배포가 같은 DB를 본다. Liveblocks,
Firebase도 마찬가지다. **DB에 쓰기를 수행하는 임시 스크립트를 만들거나 실행하지 않는다.**
데이터 확인이 필요하면 사용자에게 요청한다.

## 코드 스타일

Prettier(`.prettierrc`) 설정을 따른다. `singleQuote: true`, `semi: true`,
`tabWidth: 2`, `trailingComma: "es5"`, `printWidth: 80`.
VS Code는 저장 시 자동 포맷하므로, 이 설정과 다르게 작성하면 diff가 불필요하게 커진다.

## 수정 시 주의할 대형 파일

아래 파일들은 크고 상태 관리가 얽혀 있다. 광범위한 리팩터링 대신 대상을 좁혀 수정하고,
수정 후 diff 범위를 확인한다.

- `leavesback/src/websocket/wsHandlers.ts` (약 695줄)
- `leavesfront/src/MainPage/SecondSidebar/Tree.tsx` (약 662줄)
- `leavesfront/src/MainPage/firstSidebar/Forest.tsx` (약 569줄)

## 시크릿

`.env`, `*.pem`, `serviceAccountKey.json`은 `.claude/settings.json`에서 읽기가
차단되어 있다. 값이 필요하면 사용자에게 요청하고, 어떤 경우에도 코드나 로그에 넣지 않는다.

## 알려진 이슈 (미해결)

**시크릿이 Docker 이미지에 포함된다.** `.github/workflows/backend.yml`이 `leavesback/.env`에
`MONGO_URI`·`JWT_SECRET`·`SERVICE_ACCOUNT_KEY`·`LIVEBLOCKS_SECRET`를 쓴 뒤 그 디렉터리를
빌드하는데, `leavesback/Dockerfile`은 `COPY . .`이고 `leavesback/.dockerignore`에 `.env`가
없다. 결과적으로 시크릿이 이미지에 구워져 Docker Hub(`95kswoo/namunibs_node`)로 푸시된다.

수정하려면 아래를 **함께** 해야 한다. `.dockerignore`만 고치면 배포된 앱이 시크릿을 잃고 즉시
장애가 난다.

1. `leavesback/.dockerignore`에 `.env` 추가
2. `backend.yml`의 "Create .env file" 단계 제거
3. `docker-compose.yml`의 `node` 서비스가 `env_file` 또는 `environment`로 시크릿 주입
4. 서버의 `docker-compose.yml` 옆에 `.env` 배치 (사람이 직접 수행)
5. 이미 노출된 키 로테이션

사용자와 합의된 상태: 서버 작업을 함께 진행할 때 처리한다. 임의로 먼저 고치지 않는다.
