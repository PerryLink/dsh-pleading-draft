# dsh-pleading-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-pleading-draft` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule destiné aux avocats plaidants et juristes d'entreprise. Il lit une liste de contrôle d'éléments d'assignation au format JSON ou YAML (en-tête de l'affaire plus une ligne par demande : numéro, prétention, fondement factuel, preuve, base juridique, montant et délai d'exécution) et applique les règles `PL-001` à `PL-007` de `rules/pleading-draft.yaml` pour signaler les éléments manquants, les incohérences montant/délai, l'absence de demandeur/défendeur, les numéros en double et les marqueurs de modèle résiduels.

![Capture de la carte d'outil dsh-pleading-draft](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

2. Exécutez l'exemple fourni (`samples/quickstart/input/PL-001-unsafe.json`) dans le chat :

```text
Exécute cette vérification sur l'exemple fourni et indique combien de problèmes ont été détectés ainsi que leur niveau de gravité.
```

3. Pour reproduire le résultat hors ligne depuis le répertoire du dépôt :

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

Résumé attendu : `{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (sortie complète dans `samples/quickstart/expected/result.json`).

![Capture du démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités principales

- **Complétude des quatre éléments (`PL-001`–`PL-003`, `PL-005`)** : fondé sur la loi de procédure civile chinoise (révisions 2021 / 2023), vérifie que chaque demande indique les faits, les preuves, la base juridique ainsi que demandeur et défendeur en en-tête.
- **Couplage conditionnel et unicité (`PL-004`, `PL-006`, `PL-007`)** : n'exige un délai d'exécution que lorsqu'un montant est renseigné (évitant les faux positifs sur les actions déclaratoires), vérifie l'unicité des numéros et détecte les marqueurs (`TBD`, `XXX`, `【待填】`, etc.).
- **Jeu de règles à citations vérifiées** : 4 règles directes (`PL-001`, `PL-002`, `PL-003`, `PL-005`) et 3 règles dérivées de principes (`PL-004`, `PL-006`, `PL-007`), vérifiées mot à mot contre `rules/evidence/` par `check:citations`.
- **Rapport transparent de `skipped`** : les contrôles désactivés ou non applicables figurent explicitement dans `skipped` avec leur motif.
- **Hors ligne et sans effet de bord** : ESM pur, sans accès réseau, sans appel de modèle et sans modification des fichiers sources.

## Fonctionnement

![Diagramme de flux dsh-pleading-draft](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

Le plugin enregistre un seul outil, `pleading_draft`. Il charge une liste JSON/YAML depuis `file` ou `material`, conserve les en-têtes d'origine, évalue `PL-001`–`PL-007` dans `rules/pleading-draft.yaml` et retourne des `issues` structurés ainsi que `skipped`.

## Commandes, outils et interface

| Outil | Rôle | Paramètres principaux |
|---|---|---|
| `pleading_draft` | Exécute les vérifications `PL-001`–`PL-007` sur une liste d'éléments d'assignation | `file`, `material` |

Voir [docs/configuration.md](docs/configuration.md) pour toutes les clés, la table des 7 règles et les exemples YAML. L'outil s'affiche via les cartes DSH standard sans panneau personnalisé ni commande slash.

## Configuration

Les 5 clés du plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se configurent dans `cordis.yml` / les patchs de profil. Les paramètres de règle résident dans `rules/pleading-draft.yaml`. Détails dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : lecture seule des fichiers locaux désignés par l'utilisateur (`writes: []`, `network: false`, `external: []`). Aucun réseau, aucun appel de modèle, aucune écriture disque.
- **Frontière juridique** : vérifie uniquement la complétude formelle ; n'évalue ni le bien-fondé des prétentions, ni la prescription, ni la compétence, ni la vigueur des textes cités, ni la valeur probante. L'appréciation juridique appartient aux avocats et au tribunal.
- **Garde rédactionnelle et avertissement** : interdit les verdicts de conformité et ajoute systématiquement un avertissement légal.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : locale hors ligne sur Windows, macOS et Linux

## Extensions et usage avancé

- **Étendre les champs d'en-tête requis** : copiez `rules/pleading-draft.yaml`, ajoutez `cause` et `court` à `PL-005.fields` et chargez-le via `rulesFile`.
- **Chaîne contentieuse** : combinez avec `dsh-evidence-check` et `dsh-lawcite-adapter` pour contrôler assignations, inventaires de pièces et citations légales.

## FAQ

**Q : Une demande déclaratoire sans montant déclenche-t-elle `PL-004` ?**
R : Non. `PL-004` ne s'applique que lorsque la colonne `amount` est renseignée.

**Q : `PL-003` vérifie-t-il si le texte cité est toujours en vigueur ?**
R : Non. `PL-003` vérifie uniquement que `legalBasis` n'est pas vide ; utilisez `dsh-lawcite-adapter` pour le format des citations.

**Q : Le jeu de règles peut-il inventer des articles de loi ?**
R : Non. Chaque règle dispose de métadonnées de source et d'extraits vérifiés contre `rules/evidence/` via `pnpm run check:citations`.

## Écosystème et interopérabilité

`dsh-pleading-draft` appartient à la famille de plugins PerryLink DeepSeek Harness et complète `dsh-evidence-check`, `dsh-contract-stance` et `dsh-lawcite-adapter`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) et [SECURITY.md](SECURITY.md). Licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
