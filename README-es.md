# dsh-pleading-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,696** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pleading-draft); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-pleading-draft` es un plugin local, sin conexión y de solo lectura de DeepSeek Harness (DSH) para abogados litigantes y asesoría jurídica interna. Lee una lista de verificación de elementos de demanda en JSON o YAML (encabezado del caso más una fila por elemento de pretensión con secuencia, pretensión, base fáctica, prueba, base legal, cuantía y plazo de cumplimiento) y evalúa las reglas `PL-001` a `PL-007` de `rules/pleading-draft.yaml` para señalar elementos faltantes, desajustes entre cuantía y plazo, falta de demandante/demandado en el encabezado, números de secuencia duplicados y marcadores de plantilla.

![dsh-pleading-draft tool card screenshot](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el plugin en DSH:

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PL-001-unsafe.json`)*


2. Ejecuta el ejemplo rápido incluido (`samples/quickstart/input/PL-001-unsafe.json`) en el chat:

```text
Ejecuta esta comprobación con el ejemplo incluido e indícame cuántos problemas se detectaron y su nivel de severidad.
```

3. Para reproducir el resultado esperado sin conexión desde el directorio del repositorio:

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

Resumen esperado: `{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (salida completa en `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de los cuatro elementos de demanda (`PL-001`–`PL-003`, `PL-005`)**: basado en la Ley de Procedimiento Civil de China (textos reformados 2021 / 2023), verifica que cada fila de pretensión indique base fáctica, señale prueba, cite base legal y declare demandante y demandado en el encabezado.
- **Emparejamiento condicional de plazos y unicidad (`PL-004`, `PL-006`, `PL-007`)**: exige plazo de cumplimiento únicamente cuando la fila declara cuantía monetaria (evitando falsos positivos en acciones declarativas), impone números de secuencia únicos y escanea marcadores de plantilla (`TBD`, `XXX`, `【待填】`, etc.).
- **Conjunto de reglas con citas verificadas**: cuatro reglas legales `direct` (`PL-001`, `PL-002`, `PL-003`, `PL-005`) y tres reglas `derived-from-principle` (`PL-004`, `PL-006`, `PL-007`), verificadas textualmente contra `rules/evidence/` por `check:citations`.
- **Reporte transparente de `skipped`**: las comprobaciones desactivadas o no aplicables se listan explícitamente en `skipped` con sus motivos en lugar de aprobarse en silencio.
- **Sin conexión y sin efectos secundarios**: ESM puro sin llamadas de red, sin invocaciones de modelos y sin edición de archivos fuente.

## Cómo funciona

![dsh-pleading-draft workflow diagram](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

El plugin registra una sola herramienta, `pleading_draft`. Carga una lista de verificación JSON o YAML desde `file` o `material` en línea, conserva los encabezados originales, evalúa `PL-001`–`PL-007` en `rules/pleading-draft.yaml` y devuelve `issues` estructurados (con localizadores de fila/campo, `found`, `expected` y `fix`) junto con `skipped`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
|---|---|---|
| `pleading_draft` | Ejecuta las comprobaciones `PL-001`–`PL-007` de integridad y coherencia sobre una lista de elementos de demanda | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves del plugin, la tabla de 7 reglas, parámetros de reglas y ejemplos de esquema YAML. El plugin se muestra mediante tarjetas estándar de DSH sin añadir paneles ni comandos de barra.

## Configuración

Las 5 claves del plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se configuran en `cordis.yml` / parches de perfil. Los parámetros de regla (campos condicionales de `PL-004`, campos obligatorios de encabezado de `PL-005`, términos de marcador de `PL-007`) residen en `rules/pleading-draft.yaml`. Consulta [docs/configuration.md](docs/configuration.md) para los detalles completos.

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: solo lee archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`). Sin red, sin llamadas a modelos y sin escrituras en disco.
- **Límite procesal y jurídico**: solo verifica la integridad formal de la lista; no evalúa si las pretensiones prosperarán, el estado de prescripción, la competencia, la vigencia de los artículos citados ni la suficiencia probatoria. El juicio jurídico sustantivo corresponde a la defensa y al tribunal.
- **Guardia de redacción y descargo**: la salida pasa por un filtro que impide veredictos de cumplimiento e incluye siempre un descargo de responsabilidad.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Ejecución**: local y sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Ampliar campos obligatorios del encabezado**: copia `rules/pleading-draft.yaml`, añade `cause` y `court` a la lista `fields` de `PL-005` y cárgalo mediante `rulesFile`.
- **Integración con el flujo procesal**: combínalo con [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check) y [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter) para revisar de extremo a extremo demandas, inventarios de prueba y citas normativas.

## FAQ

**P: ¿Una pretensión declarativa sin cuantía activará `PL-004`?**
R: No. `PL-004` solo se activa cuando la columna `amount` tiene valor, por lo que las pretensiones no dinerarias no se marcan por falta de plazo.

**P: ¿Verifica `PL-003` si la norma citada sigue vigente?**
R: No. `PL-003` solo comprueba que `legalBasis` no esté vacío; usa `dsh-lawcite-adapter` para comprobar el formato de las citas.

**P: ¿Puede el conjunto de reglas inventar textos legales?**
R: No. Cada regla incluye metadatos de origen y extractos literales verificados contra `rules/evidence/` por `pnpm run check:citations` en CI.

## Ecosistema e interoperabilidad

`dsh-pleading-draft` forma parte de la familia de plugins PerryLink DeepSeek Harness (99 plugins Apache-2.0) y complementa [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance) y [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md). Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
