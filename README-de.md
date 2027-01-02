# dsh-pleading-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-pleading-draft` ist ein lokales, offline arbeitendes Nur-Lese-Plugin für DeepSeek Harness (DSH) für Prozessanwälte und Unternehmensjuristen. Es liest eine JSON- oder YAML-Checkliste für Klageschrift-Elemente (Fallkopf plus eine Zeile je Antrag mit Nummer, Antrag, Tatsachenbasis, Beweis, Rechtsgrundlage, Betrag und Erfüllungsfrist) und prüft anhand von `rules/pleading-draft.yaml` (`PL-001`–`PL-007`) fehlende Elemente, Betrag/Frist-Lücken, fehlende Kläger-/Beklagtenangaben, doppelte Nummern und Vorlagen-Platzhalter.

![dsh-pleading-draft Tool-Card-Screenshot](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/PL-001-unsafe.json`) im Chat ausführen:

```text
Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne die Anzahl der Befunde sowie deren Schweregrade.
```

3. Erwartete Ausgabe offline im Repository reproduzieren:

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

Erwartete Zusammenfassung: `{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (vollständige Ausgabe in `samples/quickstart/expected/result.json`).

![Quickstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Vollständigkeit der vier Klageelemente (`PL-001`–`PL-003`, `PL-005`)**: gestützt auf die chinesische Zivilprozessordnung (Fassungen 2021 / 2023), prüft Tatsachenbasis, Beweisangabe, Rechtsgrundlage je Antrag sowie Kläger und Beklagten im Fallkopf.
- **Bedingte Fristkopplung und Eindeutigkeit (`PL-004`, `PL-006`, `PL-007`)**: verlangt eine Erfüllungsfrist nur bei bezifferten Zahlungsanträgen (keine Fehlalarme bei Feststellungsanträgen), prüft eindeutige Nummern und erkennt Platzhalter (`TBD`, `XXX`, `【待填】` usw.).
- **Zitationsgeprüftes Regelwerk**: 4 direkte Gesetzesregeln (`PL-001`, `PL-002`, `PL-003`, `PL-005`) und 3 prinzipienabgeleitete Regeln (`PL-004`, `PL-006`, `PL-007`), per `check:citations` gegen `rules/evidence/` geprüft.
- **Transparente `skipped`-Meldung**: deaktivierte oder nicht anwendbare Prüfungen erscheinen begründet in `skipped` statt still zu bestehen.
- **Offline ohne Nebenwirkungen**: reines ESM ohne Netzwerkzugriffe, Modellaufrufe oder Schreibvorgänge.

## Funktionsweise

![dsh-pleading-draft Ablaufdiagramm](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

Das Plugin registriert das einzelne Tool `pleading_draft`. Es lädt eine JSON-/YAML-Checkliste über `file` oder `material`, behält Originalspaltennamen bei, wertet `PL-001`–`PL-007` aus und liefert strukturierte `issues` sowie `skipped`.

## Befehle, Tools & UI

| Tool | Zweck | Hauptparameter |
|---|---|---|
| `pleading_draft` | Führt `PL-001`–`PL-007` Vollständigkeits- und Konsistenzprüfungen aus | `file`, `material` |

Alle Konfigurationsschlüssel, die 7-Regeln-Übersicht und YAML-Beispiele stehen in [docs/configuration.md](docs/configuration.md). Die Ausgabe erfolgt über Standard-DSH-Toolkarten ohne eigenes Panel oder Slash-Befehle.

## Konfiguration

Alle 5 Plugin-Schlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) lassen sich in `cordis.yml` / Profil-Patches setzen. Regelparameter liegen in `rules/pleading-draft.yaml`. Details siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: liest nur vom Benutzer angegebene lokale Dateien (`writes: []`, `network: false`, `external: []`). Kein Netzwerk, kein Modellaufruf, kein Schreiben auf Datenträger.
- **Rechtliche Grenze**: prüft ausschließlich formale Vollständigkeit; bewertet weder Erfolgsaussichten noch Verjährung, Zuständigkeit, Geltung zitierter Normen oder Beweiskraft. Die materielle Prüfung verbleibt bei Anwälten und Gericht.
- **Formulierungsschutz & Haftungsausschluss**: verhindert Compliance-Urteile und fügt stets einen Haftungsausschluss an.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: vollständig offline unter Windows, macOS und Linux

## Erweiterungen & fortgeschrittene Nutzung

- **Pflichtfelder im Kopf erweitern**: `rules/pleading-draft.yaml` kopieren, `cause` und `court` zu `PL-005.fields` hinzufügen und per `rulesFile` laden.
- **Kombination im Prozess-Workflow**: zusammen mit `dsh-evidence-check` und `dsh-lawcite-adapter` für Klageschriften, Beweislisten und Normzitate einsetzen.

## FAQ

**F: Löst ein Feststellungsantrag ohne Betrag `PL-004` aus?**
A: Nein. `PL-004` greift nur, wenn die Spalte `amount` befüllt ist.

**F: Prüft `PL-003`, ob die zitierte Norm noch in Kraft ist?**
A: Nein. `PL-003` prüft nur, ob `legalBasis` nicht leer ist; für Zitatformate nutzen Sie `dsh-lawcite-adapter`.

**F: Kann das Regelwerk Gesetzestexte erfinden?**
A: Nein. Jede Regel enthält Quellenmetadaten und wörtliche Auszüge, die in CI über `pnpm run check:citations` gegen `rules/evidence/` geprüft werden.

## Ökosystem & Interoperabilität

`dsh-pleading-draft` gehört zur PerryLink DeepSeek Harness Plugin-Familie und ergänzt `dsh-evidence-check`, `dsh-contract-stance` sowie `dsh-lawcite-adapter`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) und [SECURITY.md](SECURITY.md). Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
