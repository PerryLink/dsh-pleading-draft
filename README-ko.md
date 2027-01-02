# dsh-pleading-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-pleading-draft`는 소송 변호사와 사내 법무 담당자를 위한 DeepSeek Harness(DSH) 오프라인 로컬 읽기 전용 점검 플러그인입니다. JSON 또는 YAML 형식의 소장 요소 체크리스트(사건 헤더 + 청구 항목별 행: 순번, 청구취지, 사실근거, 증거, 법적근거, 금액, 이행기한)를 읽어 내장 규칙 `rules/pleading-draft.yaml`(`PL-001`–`PL-007`)으로 요소 누락, 금액·기한 불일치, 원고·피고 헤더 누락, 순번 중복, 템플릿 자리표시자 잔존을 행·열 단위로 보고합니다.

![dsh-pleading-draft 도구 카드 스크린샷](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

2. 대화창에서 내장 샘플(`samples/quickstart/input/PL-001-unsafe.json`)로 실행합니다:

```text
내장 샘플로 이 점검을 실행하고 발견된 문제 수와 심각도 수준을 알려 주세요.
```

3. 로컬 저장소 디렉터리에서 오프라인으로 결과를 재현하려면:

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

예상 요약: `{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`(전체 출력은 `samples/quickstart/expected/result.json` 참조).

![빠른 시작 실행 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **소장 4요소 완비성 점검(`PL-001`–`PL-003`, `PL-005`)**: 중국 민사소송법(2021 / 2023 개정본)을 근거로 각 청구 행의 사실근거, 증거 지정, 법적근거 및 헤더의 원고·피고 기재를 확인합니다.
- **조건부 필수 항목 및 유일성 검증(`PL-004`, `PL-006`, `PL-007`)**: 금액이 기재된 급부 청구에만 이행기한을 요구(확인소송 오탐 방지)하고, 청구 순번 중복과 `TBD`, `XXX`, `【待填】` 등 자리표시자를 검출합니다.
- **인용 검증 규칙 세트**: 직접 조문 규칙 4개(`PL-001`, `PL-002`, `PL-003`, `PL-005`)와 원칙 도출 규칙 3개(`PL-004`, `PL-006`, `PL-007`)가 `check:citations`로 `rules/evidence/`와 원문 대조됩니다.
- **투명한 `skipped` 보고**: 비활성화되거나 전제 조건이 맞지 않는 규칙은 사유와 함께 `skipped`에 명시됩니다.
- **완전 오프라인·부작용 없음**: 순수 ESM으로 네트워크 호출, 모델 호출, 원본 파일 수정을 하지 않습니다.

## 동작 방식

![dsh-pleading-draft 워크플로 다이어그램](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

단일 도구 `pleading_draft`를 등록합니다. 로컬 파일(`file`) 또는 인라인 텍스트(`material`)에서 JSON/YAML 체크리스트를 불러와 원본 열 이름을 유지한 채 `PL-001`–`PL-007`을 평가하고 구조화된 `issues`와 `skipped`를 반환합니다.

## 명령어, 도구 및 UI

| 도구 | 역할 | 주요 파라미터 |
|---|---|---|
| `pleading_draft` | 소장 요소 체크리스트에 `PL-001`–`PL-007` 완비성·정합성 점검 실행 | `file`, `material` |

전체 설정 키, 7개 규칙 목록, YAML 스키마 예시는 [docs/configuration.md](docs/configuration.md)를 참조하세요. 별도 패널이나 슬래시 명령 없이 표준 DSH 도구 카드로 표시됩니다.

## 구성

5개의 플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)는 `cordis.yml` 또는 프로필 패치에서 조정할 수 있습니다. 규칙별 매개변수는 `rules/pleading-draft.yaml`에 저장됩니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한 선언**: 사용자가 지정한 로컬 파일 읽기만 수행합니다(`writes: []`, `network: false`, `external: []`). 네트워크 요청, 모델 호출, 디스크 쓰기가 없습니다.
- **소송·법률 판단 경계**: 체크리스트의 형식적 완비성만 점검하며, 청구 인용 가능성, 소멸시효, 관할, 인용 법조문의 현행 효력, 입증 충분성은 판단하지 않습니다. 실체적 법률 판단은 변호사와 법원의 몫입니다.
- **문구 가드 및 면책**: 준법 여부 단정을 차단하는 문구 가드와 면책 고지가 항상 포함됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: Windows / macOS / Linux 완전 오프라인 로컬 실행

## 확장 및 고급 사용

- **헤더 필수 항목 확장**: `rules/pleading-draft.yaml`을 복사해 `PL-005`의 `fields`에 `cause`와 `court`를 추가하고 `rulesFile`로 불러옵니다.
- **소송 워크플로 연계**: `dsh-evidence-check` 및 `dsh-lawcite-adapter`와 함께 사용하면 소장 요소, 증거 목록, 법령 인용 형식을 일괄 점검할 수 있습니다.

## FAQ

**Q: 금액이 없는 확인 청구가 `PL-004` 이행기한 누락으로 오탐되나요?**
A: 아니요. `PL-004`는 `amount` 열에 값이 있을 때만 작동합니다.

**Q: `PL-003`이 인용된 법령의 현행 유효성까지 검증하나요?**
A: 아니요. `PL-003`은 `legalBasis` 열이 비어 있지 않은지만 확인합니다. 인용 형식 검증은 `dsh-lawcite-adapter`를 함께 사용하세요.

**Q: 규칙 세트가 법조문을 임의로 생성할 수 있나요?**
A: 아니요. 모든 규칙은 출처 메타데이터와 원문 발췌를 포함하며 CI의 `pnpm run check:citations`가 `rules/evidence/`와 대조합니다.

## 생태계 및 상호운용성

`dsh-pleading-draft`는 PerryLink DeepSeek Harness 플러그인 패밀리의 일부이며 `dsh-evidence-check`, `dsh-contract-stance`, `dsh-lawcite-adapter`와 함께 동작합니다. 전체 목록은 [docs/family.md](docs/family.md)에서 확인할 수 있습니다.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순서대로 실행합니다. 자세한 내용은 [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md)를 참조하세요. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
