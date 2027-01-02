# dsh-pleading-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,696** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pleading-draft); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## परिचय

`dsh-pleading-draft` मुकदमेबाज़ी वकीलों और इन-हाउस कानूनी सलाहकारों के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML वाद-पत्र तत्व चेकलिस्ट पढ़ता है (मामले का शीर्षक तथा अनुक्रम, दावा, तथ्यात्मक आधार, साक्ष्य, कानूनी आधार, राशि और निष्पादन समय-सीमा के साथ प्रति दावा एक पंक्ति) और `rules/pleading-draft.yaml` के `PL-001` से `PL-007` नियमों का मूल्यांकन करके अनुपस्थित तत्व, राशि/समय-सीमा युग्मन अंतराल, शीर्षक में वादी/प्रतिवादी की कमी, डुप्लिकेट अनुक्रम संख्या और टेम्पलेट प्लेसहोल्डर उजागर करता है।

![dsh-pleading-draft tool card screenshot](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PL-001-unsafe.json`)*


2. चैट में बंडल किया गया त्वरित नमूना (`samples/quickstart/input/PL-001-unsafe.json`) चलाएँ:

```text
बंडल किए गए नमूने के साथ यह जाँच चलाएँ और बताएँ कि कितनी समस्याएँ मिलीं और उनकी गंभीरता का स्तर क्या है।
```

3. रिपॉजिटरी निर्देशिका से अपेक्षित आउटपुट ऑफ़लाइन पुनरुत्पादित करने के लिए:

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

अपेक्षित सारांश: `{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (पूर्ण आउटपुट `samples/quickstart/expected/result.json` में)।

![Quickstart screenshot](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **चार-तत्व वाद-पत्र पूर्णता (`PL-001`–`PL-003`, `PL-005`)**: चीन के सिविल प्रक्रिया कानून (2021 / 2023 संशोधित पाठ) पर आधारित, सत्यापित करता है कि प्रत्येक दावा पंक्ति में तथ्यात्मक आधार, साक्ष्य संकेत, कानूनी आधार और शीर्षक में वादी व प्रतिवादी दोनों दर्ज हों।
- **सशर्त समय-सीमा युग्मन और विशिष्टता (`PL-004`, `PL-006`, `PL-007`)**: केवल मौद्रिक राशि घोषित करने वाली पंक्तियों पर निष्पादन समय-सीमा आवश्यक बनाता है (घोषणात्मक दावों पर गलत अलर्ट से बचते हुए), अद्वितीय अनुक्रम संख्याएँ लागू करता है और टेम्पलेट प्लेसहोल्डर (`TBD`, `XXX`, `【待填】` आदि) स्कैन करता है।
- **उद्धरण-सत्यापित नियम सेट**: चार `direct` वैधानिक नियम (`PL-001`, `PL-002`, `PL-003`, `PL-005`) और तीन `derived-from-principle` नियम (`PL-004`, `PL-006`, `PL-007`), जिन्हें `check:citations` द्वारा `rules/evidence/` से अक्षरशः सत्यापित किया जाता है।
- **पारदर्शी `skipped` रिपोर्टिंग**: अक्षम या अनुपयुक्त जाँचें चुपचाप उत्तीर्ण होने के बजाय कारणों सहित `skipped` में स्पष्ट रूप से सूचीबद्ध होती हैं।
- **ऑफ़लाइन और शून्य दुष्प्रभाव**: शून्य नेटवर्क कॉल, शून्य मॉडल आह्वान और स्रोत फ़ाइलों में कोई बदलाव नहीं के साथ शुद्ध ESM।

## यह कैसे काम करता है

![dsh-pleading-draft workflow diagram](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

प्लगइन एक एकल टूल `pleading_draft` पंजीकृत करता है। यह `file` या इनलाइन `material` से JSON/YAML चेकलिस्ट लोड करता है, मूल कॉलम शीर्षक सुरक्षित रखता है, `rules/pleading-draft.yaml` में `PL-001`–`PL-007` का मूल्यांकन करता है, और `skipped` के साथ संरचित `issues` (पंक्ति/फ़ील्ड लोकेटर, `found`, `expected`, `fix` सहित) लौटाता है।

## कमांड, टूल्स और UI

| टूल | उद्देश्य | मुख्य पैरामीटर |
|---|---|---|
| `pleading_draft` | वाद-पत्र चेकलिस्ट पर `PL-001`–`PL-007` पूर्णता और संगति जाँच चलाता है | `file`, `material` |

सभी प्लगइन कुंजियों, 7-नियम तालिका, नियम पैरामीटर और YAML स्कीमा उदाहरणों के लिए [docs/configuration.md](docs/configuration.md) देखें। प्लगइन कस्टम UI पैनल या स्लैश कमांड जोड़े बिना मानक DSH टूल कार्ड में प्रदर्शित होता है।

## कॉन्फ़िगरेशन

सभी 5 प्लगइन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) `cordis.yml` / प्रोफ़ाइल पैच में कॉन्फ़िगर की जा सकती हैं। नियम-स्तरीय पैरामीटर (`PL-004` सशर्त फ़ील्ड, `PL-005` आवश्यक शीर्षक फ़ील्ड, `PL-007` प्लेसहोल्डर शब्द) `rules/pleading-draft.yaml` में रहते हैं। पूरे विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता द्वारा निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क अनुरोध नहीं, कोई मॉडल कॉल नहीं और डिस्क पर कोई लेखन नहीं।
- **मुकदमेबाज़ी और कानूनी सीमा**: केवल चेकलिस्ट की औपचारिक पूर्णता जाँचता है; यह आकलन नहीं करता कि दावे सफल होंगे या नहीं, परिसीमा अवधि, क्षेत्राधिकार, उद्धृत कानून की वैधता या साक्ष्य की पर्याप्तता क्या है। वास्तविक कानूनी निर्णय वकील और न्यायालय का होता है।
- **शब्दावली गार्ड और अस्वीकरण**: आउटपुट ऐसे फ़िल्टर से गुजरता है जो अनुपालन निर्णय देने से रोकता है और हमेशा अस्वीकरण शामिल करता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **रनटाइम**: Windows, macOS और Linux पर पूर्णतः ऑफ़लाइन स्थानीय निष्पादन

## एक्सटेंशन और उन्नत उपयोग

- **आवश्यक शीर्षक फ़ील्ड बढ़ाएँ**: `rules/pleading-draft.yaml` की प्रति बनाएँ, `PL-005` की `fields` सूची में `cause` और `court` जोड़ें, और `rulesFile` से लोड करें।
- **मुकदमेबाज़ी वर्कफ़्लो संयोजन**: वाद-पत्र, साक्ष्य सूचियों और वैधानिक उद्धरणों की एंड-टू-एंड पूर्व-दाखिला जाँच के लिए [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check) और [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter) के साथ जोड़ें।

## FAQ

**प्र: क्या बिना मौद्रिक राशि वाला घोषणात्मक दावा `PL-004` को ट्रिगर करेगा?**
उ: नहीं। `PL-004` केवल तब सक्रिय होता है जब `amount` कॉलम भरा हो, इसलिए गैर-मौद्रिक दावों को समय-सीमा की कमी के लिए चिह्नित नहीं किया जाता।

**प्र: क्या `PL-003` यह जाँचता है कि उद्धृत कानून अभी भी लागू है?**
उ: नहीं। `PL-003` केवल यह जाँचता है कि `legalBasis` खाली न हो; उद्धरण प्रारूप जाँचने के लिए `dsh-lawcite-adapter` उपयोग करें।

**प्र: क्या नियम सेट वैधानिक पाठ गढ़ सकता है?**
उ: नहीं। प्रत्येक नियम में पूर्ण स्रोत मेटाडेटा और अक्षरशः अंश शामिल हैं जिनकी CI में `pnpm run check:citations` द्वारा `rules/evidence/` से जाँच होती है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-pleading-draft` PerryLink DeepSeek Harness प्लगइन परिवार (99 Apache-2.0 प्लगइन्स) का हिस्सा है और [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance), तथा [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter) का पूरक है। संपूर्ण कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, और `check:lockfile` चलाता है। अधिक विवरण के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), और [SECURITY.md](SECURITY.md) देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
