# dsh-pleading-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,696** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pleading-draft); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-pleading-draft` é um plugin offline, local e somente leitura do DeepSeek Harness (DSH) para advogados contenciosos e departamentos jurídicos. Ele lê um checklist de elementos de petição inicial em JSON ou YAML (cabeçalho do processo mais uma linha por pedido com sequência, pedido, base fática, prova, base legal, valor e prazo de cumprimento) e avalia as regras `PL-001` a `PL-007` em `rules/pleading-draft.yaml` para apontar elementos ausentes, lacunas entre valor e prazo, ausência de autor/réu no cabeçalho, números de sequência duplicados e marcadores de modelo.

![dsh-pleading-draft tool card screenshot](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PL-001-unsafe.json`)*


2. Execute o exemplo rápido incluído (`samples/quickstart/input/PL-001-unsafe.json`) no chat:

```text
Execute esta verificação com o exemplo incluído e informe quantos problemas foram encontrados e seus níveis de severidade.
```

3. Para reproduzir o resultado esperado offline a partir do diretório do repositório:

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

Resumo esperado: `{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (saída completa em `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Completude dos quatro elementos da petição (`PL-001`–`PL-003`, `PL-005`)**: baseado na Lei de Processo Civil da China (textos reformados de 2021 / 2023), verifica se cada pedido informa base fática, aponta provas, cita base legal e declara autor e réu no cabeçalho.
- **Pareamento condicional de prazo e unicidade (`PL-004`, `PL-006`, `PL-007`)**: exige prazo de cumprimento apenas quando a linha declara valor monetário (evitando falsos positivos em pedidos declaratórios), impõe números de sequência únicos e varre marcadores de modelo (`TBD`, `XXX`, `【待填】`, etc.).
- **Conjunto de regras com citações verificadas**: quatro regras legais `direct` (`PL-001`, `PL-002`, `PL-003`, `PL-005`) e três regras `derived-from-principle` (`PL-004`, `PL-006`, `PL-007`), conferidas literalmente contra `rules/evidence/` via `check:citations`.
- **Relatório transparente de `skipped`**: verificações desativadas ou não aplicáveis aparecem explicitamente em `skipped` com justificativas, sem aprovação silenciosa.
- **Offline e sem efeitos colaterais**: ESM puro sem chamadas de rede, sem invocações de modelo e sem alteração nos arquivos originais.

## Como funciona

![dsh-pleading-draft workflow diagram](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

O plugin registra uma única ferramenta, `pleading_draft`. Carrega um checklist JSON ou YAML de `file` ou `material` inline, preserva os cabeçalhos originais, avalia `PL-001`–`PL-007` em `rules/pleading-draft.yaml` e retorna `issues` estruturados (com localizadores de linha/campo, `found`, `expected` e `fix`) junto com `skipped`.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `pleading_draft` | Executa verificações `PL-001`–`PL-007` de completude e consistência em um checklist de petição | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves do plugin, tabela de 7 regras, parâmetros de regras e exemplos de esquema YAML. O plugin renderiza em cartões padrão do DSH sem painéis customizados ou comandos slash.

## Configuração

As 5 chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) são configuráveis em `cordis.yml` / patches de perfil. Parâmetros de regra (campos condicionais de `PL-004`, campos obrigatórios de cabeçalho de `PL-005`, termos de marcador de `PL-007`) ficam em `rules/pleading-draft.yaml`. Veja [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`). Sem rede, sem chamadas de modelo e sem gravações em disco.
- **Limite processual e jurídico**: verifica apenas a completude formal do checklist; não avalia procedência dos pedidos, prescrição, competência, vigência das normas citadas nem suficiência probatória. O juízo jurídico de mérito cabe aos advogados e ao tribunal.
- **Guarda de redação e aviso legal**: a saída passa por um filtro que impede vereditos de conformidade e inclui sempre aviso de isenção de responsabilidade.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Execução**: local e offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Expandir campos obrigatórios do cabeçalho**: copie `rules/pleading-draft.yaml`, adicione `cause` e `court` à lista `fields` de `PL-005` e carregue via `rulesFile`.
- **Integração no fluxo contencioso**: combine com [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check) e [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter) para checagens completas de petições, listas de provas e citações legais.

## FAQ

**P: Um pedido declaratório sem valor monetário aciona `PL-004`?**
R: Não. `PL-004` só atua quando a coluna `amount` está preenchida, de modo que pedidos não pecuniários não são sinalizados por falta de prazo.

**P: `PL-003` verifica se a norma citada ainda está em vigor?**
R: Não. `PL-003` apenas verifica se `legalBasis` não está vazio; use `dsh-lawcite-adapter` para validar o formato de citações.

**P: O conjunto de regras pode inventar textos de lei?**
R: Não. Cada regra traz metadados completos e trechos literais verificados contra `rules/evidence/` por `pnpm run check:citations` na CI.

## Ecossistema e interoperabilidade

`dsh-pleading-draft` faz parte da família de plugins PerryLink DeepSeek Harness (99 plugins Apache-2.0) e complementa [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance) e [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
