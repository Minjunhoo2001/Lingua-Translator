<p align="center"><img src="icons/128.png" alt="Lingua logo" width="88"></p>

# Lingua — Bilingual Translator

**Read beyond languages.** A lightweight Chrome extension for multilingual reading and writing, developed by Minjunhoo.

**Version: 4.0.0-rc2 · Manifest V3 · Chrome 138+ (desktop)**

Lingua is a personal software project and a release candidate, not a published Chrome Web Store product. It supports local translation and user-configured cloud translation services without requiring a dedicated server.

## Preview / 界面预览

<img src="docs/screenshots/popup-demo.png" alt="Lingua popup with demo translation" width="340">

Actual popup UI rendered in Chromium with a mocked translation result. Not a benchmark or live provider result. / 真实界面，模拟译文。

## Features / 功能

| Feature | How to use |
|---|---|
| Inline paragraph translation / 段落翻译 | Hover over a paragraph and tap Ctrl; tap again to hide the translation. |
| Bilingual webpages / 网页双语 | Open the popup → 网页双语翻译 → 翻译 / 继续. |
| Selection and manual translation / 划词与手动翻译 | Select text or enter it in the popup. |
| Input translation / 输入框翻译 | Use the floating 译 button or Alt+T / Ctrl+Shift+Y. No automatic submission. |
| Vocabulary / 生词本 | Save, review, pronounce and export words to CSV. Hover lookup is opt-in. |
| YouTube subtitles / 双语字幕 | Use the Lingua toggle at the top-left of a video with captions. |
| Screenshot OCR / 截图翻译 | Select an area and release to recognize and translate in place. |
| PDF / PDF 双语阅读 | Open a local PDF or switch an online PDF to the same-tab Lingua reader. |
| Guide and diagnostics / 指南与诊断 | Popup footer → 指南 / 诊断. Check local components without making translation requests. |

## Install / 安装

1. Unzip to a permanent folder, e.g. `D:\\LLM\\Lingua`.
2. Open `chrome://extensions/`, enable Developer mode and choose **Load unpacked** (加载已解压的扩展程序). Select the folder containing `manifest.json`.
3. Pin Lingua, refresh any previously opened webpage, and test a short English sentence with the default Chrome engine. The initial language pack download may require a network connection.
4. Optional screenshot OCR: run `setup-ocr.cmd` in the extension folder. Optional PDF support: run `setup-pdf.cmd`. Reload the extension after installation. These Windows scripts download pinned third-party components; review them before running. No installation of Python or Node.js is needed to use the unpacked extension.
5. Open the guide in the popup footer to check component availability. The diagnostic is not a live engine or network test.

**Upgrade:** back up the existing directory; copy the update files into that same directory, reload the extension and refresh webpages. Do not uninstall, change its folder, or replace downloaded OCR/PDF assets with placeholders. The RC2 update package assumes 4.0.0-rc1. If upgrading from an earlier version, use the full source but preserve installed components.

## Translation engines / 翻译引擎

- Chrome Translator API (default, local, language-pair availability varies).
- Google Cloud Translation Basic v2, Baidu General Translation API, Microsoft Azure Translator v3 (bring your own credentials; configure under Settings).
- Optional Ollama on loopback `127.0.0.1:11434` (local model only). Webpage batch translation uses Chrome when Ollama is selected.

Cloud services may require billing enrollment and incur fees; configure provider-side limits. Never share your credentials or publish them in a repository. See [privacy](PRIVACY.md) and [development history](docs/DEVELOPMENT_HISTORY.md) for earlier setup details.

## Architecture / 工程架构

```text
Popup / settings / guide
        │
        ├── engine.js ── Chrome Translator API
        │       └── background.js ── cloud.js / Ollama
        ├── content.js / page.js / input.js / word-hover.js
        ├── youtube.js (visible caption sampling)
        ├── ocr-select.js ── background / offscreen OCR
        └── pdf-reader.mjs ── pdf-layout.js / pdf-online.mjs

chrome.storage.local: settings, credentials, history, vocabulary
```

No build step for local development. Core code is vanilla JavaScript, HTML and CSS. OCR and PDF rendering use optional local third-party packages.

## Testing / 测试

- Syntax: `node --check` for JavaScript and ES modules.
- Unit tests: `node --test tests/*.test.cjs`.
- Browser tests: `python tests/guide_browser_test.py` and the other `*_browser_test.py` files. Requires Python Playwright and Chromium; scripts currently use `/usr/bin/chromium` and are intended for Linux. Tests mock translation/PDF/OCR interfaces and provider responses, not real translation quality or live services.
- See [manual release checklist](docs/RELEASE_CHECKLIST.md).

## Known limitations / 已知限制

Chrome internal pages, its built-in PDF viewer, restricted pages and some rich-text editors cannot be modified directly. Online PDF reading uses a same-tab replacement viewer and may fail with login, verification or access controls. PMC archive fallback only covers eligible open-access files. Scanned PDFs do not have automatic full-page OCR. Complex multi-column layouts may be imperfect. Subtitle sampling may lag or miss text on fast speech; videos without CC are unsupported. OCR accuracy varies. Real cloud services and all site layouts are not covered by mock tests.

## Release status / 发布状态

This is a **release candidate for personal unpacked use and portfolio preparation**. The full source does not bundle the downloaded OCR or PDF.js runtime packages. A store-ready package must include any executable dependencies locally, review permissions/privacy and undergo live testing. The source is available in this GitHub repository; no Chrome Web Store submission has been performed.

See [changelog](CHANGELOG.md), [third-party dependencies](THIRD_PARTY.md) and [security notes](SECURITY.md). Third-party components retain their own licenses.

Current build results: [TEST_RESULTS.md](docs/TEST_RESULTS.md). See [GitHub publishing guide](docs/PUBLISH_GITHUB.md) for repository setup and prerelease steps.


## License / 许可证

Copyright © 2026 Minjunhoo.

Lingua's original project code is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE) (SPDX: `PolyForm-Noncommercial-1.0.0`). See [NOTICE](NOTICE) for the required copyright notice.

Noncommercial use, modification and distribution are permitted within the license terms, including its provisions for personal uses and specified organizations. Commercial uses outside those terms require separate written permission from the copyright holder. For commercial licensing inquiries, contact [Minjunhoo](https://github.com/Minjunhoo2001). This is a source-available project, not an MIT-licensed or OSI-approved open-source project.

项目原创代码采用 PolyForm Noncommercial 1.0.0 非商业许可证。允许符合许可证条款的个人学习、研究及非商业使用、修改和分发；许可证也对特定组织的使用作出了明确规定。超出授权范围的商业使用须另行获得版权所有者书面许可。第三方组件仍适用各自原有许可证，详见 [THIRD_PARTY.md](THIRD_PARTY.md)。本说明仅为概述，以 LICENSE 正文为准。
