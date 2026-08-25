# Glitter Business

Glitter Business는 GnuBoard7용 business/editorial 웹사이트 템플릿입니다. 명확한 정보 구조와 콘텐츠 중심 표현을 제공하며, G7 core를 수정하지 않고 표준 template lifecycle을 통해 설치하고 활성화합니다.

## Overview

현재 공개 정보 구조는 다음 여섯 페이지로 구성됩니다.

- **Home (`/`)**: Hero, Introduction, Services, Selected Projects, Latest News, CTA를 조합한 시작 페이지입니다.
- **About (`/about`)**: 조직 소개, 관점, 원칙, 역량을 표현하는 정적 reference page입니다.
- **Services (`/services`)**: 서비스 개요, 작업 방식, 적용 범위를 설명하는 정적 reference page입니다.
- **Projects (`/projects`)**: 프로젝트 유형, case-study 작성 구조, 평가 기준을 보여주는 정적 reference page입니다.
- **News (`/news`)**: `sirsoft-board`의 공개 `news` 게시판 데이터를 읽는 목록 페이지입니다.
- **Contact (`/contact`)**: 연락 전 공유할 정보와 소통 범위를 안내하는 information-only 페이지입니다.

About, Services, Projects, Contact는 별도 콘텐츠 레코드나 API 없이 렌더링됩니다. 제공되는 문구는 범용 reference content이며 특정 조직의 실제 서비스, 고객 또는 실적을 의미하지 않습니다.

## Requirements

- **GnuBoard7:** `>=7.0.6`
- **PHP:** G7 host가 요구하는 PHP 환경. 현재 G7 프로젝트의 Composer 요구사항은 PHP `^8.2`이며, 이 템플릿은 별도 PHP package나 추가 PHP 요구사항을 선언하지 않습니다.
- **Module:** 활성화된 `sirsoft-board >=1.0.3`
- **Node/npm:** 일반 runtime 설치에는 필요하지 않습니다. source를 수정하거나 frontend asset을 다시 빌드하는 개발 환경에서만 필요합니다.

`news`라는 개별 게시판 record는 설치 dependency가 아닙니다. 게시판이 없거나 데이터 요청이 실패해도 템플릿 layout은 fallback 상태를 렌더링하도록 구성되어 있습니다.

## Installation

설치 전에 요구 버전의 `sirsoft-board` module이 설치되고 활성화되어 있어야 합니다.

### Admin ZIP installation

G7 관리자 template 설치 API는 업로드 ZIP의 manifest를 미리 검사한 뒤 `template.json`이 있는 source root를 `_pending`에 준비하고 표준 install pipeline을 실행합니다.

현재 installer는 다음 두 ZIP root 형태를 지원합니다.

Flat root:

```text
template.json
layouts/
lang/
dist/
```

Single wrapper root:

```text
glitter-business/
  template.json
  layouts/
  lang/
  dist/
```

공식 Glitter Business release package는 `glitter-business/` single wrapper root를 사용합니다. Installer는 archive root 또는 정확히 한 단계 아래에서 `template.json`을 찾습니다.

설치 후 사용자 template으로 활성화해야 하는 경우 다음 명령을 사용할 수 있습니다.

```bash
/usr/local/bin/php83 artisan template:activate glitter-business
```

### Bundled installation

개발자 또는 배포자가 source를 G7 host의 `templates/_bundled/glitter-business/`에 배치한 경우 다음 명령으로 설치합니다.

```bash
/usr/local/bin/php83 artisan template:install glitter-business
```

이미 설치된 template을 bundled 또는 pending source로 덮어써 복구해야 할 때만 `--force`를 사용합니다.

```bash
/usr/local/bin/php83 artisan template:install glitter-business --force
```

### Updating

Bundled source에서 강제로 갱신하고 layout을 source 내용으로 덮어쓰려면 다음 명령을 사용합니다.

```bash
/usr/local/bin/php83 artisan template:update glitter-business \
  --force \
  --source=bundled \
  --layout-strategy=overwrite
```

기존 layout 수정을 보존해야 하는 운영 환경에서는 `overwrite`의 영향을 먼저 검토해야 합니다.

이미 설치된 template을 외부 ZIP으로 업데이트하는 명령도 지원됩니다.

```bash
/usr/local/bin/php83 artisan template:update glitter-business \
  --force \
  --zip=/absolute/path/to/glitter-business.zip \
  --layout-strategy=overwrite
```

`template:update --zip`은 신규 설치 명령이 아니라 이미 설치된 template의 업데이트 경로입니다.

## Prebuilt Assets

Release package에는 다음 prebuilt runtime asset이 포함됩니다.

- `dist/css/components.css`
- `dist/js/components.iife.js`

G7의 runtime template 설치 과정은 `npm install`이나 frontend build를 실행하지 않습니다. 따라서 일반 설치 서버에는 Node/npm build 환경이 필요하지 않습니다.

`src`, package manifest와 lock file, 테스트 및 build 설정은 source 감사와 재빌드를 위해 release package에 함께 포함됩니다. `node_modules`는 포함되지 않습니다.

## News Integration

News 기능은 `sirsoft-board`의 공개 read API를 사용하며 board slug는 `news`입니다.

- Home은 `/api/modules/sirsoft-board/boards/news/posts?per_page=5`를 요청하고 최대 3개를 표시합니다.
- News는 `/api/modules/sirsoft-board/boards/news/posts?per_page=10`을 요청합니다.
- 게시글이 없으면 localized empty-state를 표시합니다.
- API 실패 또는 optional response field 누락 시 빈 배열 기반 fallback을 사용합니다.
- `news` board record 자체는 template 설치의 hard dependency가 아닙니다.
- 현재 board index/show presentation layer는 제공하지 않습니다.
- 현재 표시되는 게시글 제목은 상세 페이지 링크가 아닙니다.

News API에서 전달되는 게시글 제목과 날짜는 template translation 대상이 아닙니다.

## Contact

Contact는 information-only 페이지입니다.

- 문의 form이 없습니다.
- email, phone, address 또는 business hours를 가정하지 않습니다.
- `mailto:` 또는 `tel:` action을 제공하지 않습니다.
- 개인정보를 저장하거나 전송하지 않습니다.
- 별도 contact backend, mail service 또는 form module의 존재를 가정하지 않습니다.

## Internationalization

지원 locale:

- Korean (`ko`)
- English (`en`)

Layout의 고정 visible text는 문장을 직접 포함하지 않고 `$t:` translation key를 참조합니다. 한국어와 영어 language file은 동일한 key 구조를 유지합니다. Board API에서 가져오는 동적 콘텐츠는 해당 콘텐츠 원문을 그대로 사용합니다.

## Development

다음 명령은 template의 현재 `package.json`에 정의되어 있습니다.

```bash
npm run type-check
npm run test:run
npm run build
```

대화형 Vitest 실행과 지속 build가 필요한 개발 환경에는 각각 `npm test`, `npm run build:watch` script도 있습니다. Vite development server/HMR을 사용하는 script는 제공하지 않습니다.

G7 lifecycle을 통해 production asset을 빌드하려면 프로젝트 root에서 다음 명령을 사용합니다.

```bash
/usr/local/bin/php83 artisan template:build glitter-business --production
```

Source of truth는 `templates/_bundled/glitter-business/`입니다. 설치된 `templates/glitter-business/`, generated dist 또는 `public/build`을 직접 수정하지 마십시오.

## Package Structure

```text
glitter-business/
├── template.json
├── routes.json
├── components.json
├── layouts/
├── lang/
├── dist/
├── src/
├── __tests__/
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Release Package

Release archive에는 다음 항목을 포함합니다.

- manifest, routes, component registry
- layouts와 translations
- prebuilt CSS/JS assets
- TypeScript source와 declaration files
- tests, package manifests, build/test configuration
- LICENSE, CHANGELOG, README

다음 항목은 포함하지 않습니다.

- `node_modules`
- `.env` 또는 credentials
- cache, session, storage runtime data
- 설치된 `templates/glitter-business` 복사본
- `public/build`
- source maps
- host-specific filesystem path, database, Redis 또는 server 설정

## Known Limitations

- 실제 브라우저 기반 Accessibility/Lighthouse 검증이 완료되지 않았습니다.
- 별도의 clean third-party G7 host에서 최초 설치를 완료하지 않았습니다.
- 관리자 ZIP upload UI 전체 흐름의 browser E2E 검증이 완료되지 않았습니다.
- Board detail presentation layer가 구현되지 않았습니다.

### Known G7 issue

G7 7.0.6 환경에서 template update 직후 installed manifest와 template 목록은 새 버전인데 public template config가 이전 버전을 반환하는 cache stale 현상이 관찰됐습니다. 표준 `template:cache-clear glitter-business`가 config cache key를 제거하지 않는 경우가 있으며, 이는 Glitter Business layout이나 asset 자체의 결함이 아닌 G7 core cache invalidation issue 후보입니다. Upstream issue 번호는 아직 없습니다.

## Security / Privacy

- Template package는 host credential이나 environment secret을 포함하지 않습니다.
- Contact 페이지는 개인정보를 수집하거나 전송하지 않습니다.
- Runtime layout에는 host-specific secret이나 절대 경로가 포함되지 않습니다.
- News는 `sirsoft-board`의 공개 board read API만 사용합니다.

이 설명은 보안 인증이나 모든 배포 환경에 대한 완전한 보안을 주장하지 않습니다. 실제 운영자는 사용하는 G7 host와 공개 콘텐츠의 보안 설정을 별도로 검토해야 합니다.

## License

MIT License. 자세한 내용은 `LICENSE`를 참조하십시오.
