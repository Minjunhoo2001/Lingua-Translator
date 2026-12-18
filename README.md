<p align="center">
  <img src="icons/128.png" alt="Lingua logo" width="88">
</p>

<h1 align="center">Lingua — Bilingual Translator</h1>

<p align="center"><strong>Read beyond languages. · 让语言不再成为阅读的障碍。</strong></p>
<p align="center">A Chrome extension for multilingual reading, writing and learning.<br>面向多语言阅读、写作与学习的 Chrome 浏览器扩展。</p>
<p align="center">
  <code>4.0.0-rc2</code> · <code>Manifest V3</code> · <code>Chrome 138+</code> · <code>JavaScript</code>
</p>
<p align="center">Developed by <a href="https://github.com/Minjunhoo2001">Minjunhoo</a>.</p>

---

## Product overview / 产品简介

Lingua embeds translation into everyday browsing: read an article in two languages, translate video captions, read PDFs with inline translations, or translate text from a screenshot without switching tabs. It combines local browser translation with user-configured cloud providers and optional local models, without a dedicated backend server.

Lingua 将翻译融入日常浏览场景：网页双语阅读、视频双语字幕、PDF 原位翻译和截图识别翻译，尽量减少页面切换。支持浏览器本地翻译、用户配置的云端翻译服务与可选本地模型，无需自建后端服务器。

## Product showcase / 功能展示

<p>Actual screenshots from Lingua running in Chrome · 以下为新版 Lingua 的实际运行截图。</p>

### Immersive Web Translation / 沉浸式网页翻译

Read original text and translation together. Point at a paragraph and tap <kbd>Ctrl</kbd> to insert a translation below it; tap again to hide it. Whole-page bilingual mode retains the original content.

原文与译文同屏展示。鼠标指向段落，轻按 Ctrl 即可在原文下方插入译文，再按一次即可收起；整页双语模式保留原始网页内容。

<p align="center">
  <a href="docs/screenshots/web-translation.webp"><img src="docs/screenshots/web-translation.webp" alt="English research article with Chinese translation inserted below each paragraph" width="880"></a>
</p>

<p align="center"><em>English research article · Chinese translation beneath the original paragraphs / 英文论文 · 段落双语对照</em></p>

### Real-time Video Subtitles / 视频双语字幕

Enable Lingua on a YouTube video with closed captions (CC). Translated subtitles appear with the original captions; no independent speech recognition is required.

在具有 CC 字幕的 YouTube 视频中开启 Lingua，保留原字幕并展示中文译文。基于已有字幕翻译，字幕延迟视场景而定。

<p align="center">
  <a href="docs/screenshots/video-subtitles.webp"><img src="docs/screenshots/video-subtitles.webp" alt="YouTube video with Lingua language controls and English and Chinese captions" width="880"></a>
</p>

<p align="center"><em>Original English captions + translated Chinese captions / 英文原字幕与中文字幕同屏</em></p>

### In-place PDF Translation / PDF 原位翻译

Open a local PDF or switch an online PDF into the same-tab Lingua reader. Translate extracted paragraphs in place with Ctrl or page-level translation, while retaining the document’s visual context.

打开本地 PDF，或将在线 PDF 切换至当前标签页的 Lingua 阅读器。支持 Ctrl 段落翻译与逐页翻译，尽量保留文档原有视觉上下文。

<p align="center">
  <a href="docs/screenshots/pdf-translation.webp"><img src="docs/screenshots/pdf-translation.webp" alt="Lingua PDF reader with original two-column academic PDF and inline Chinese translation" width="880"></a>
</p>

<p align="center"><em>Inline translation inside the PDF reader / PDF 阅读器内原位翻译</em></p>

### Visual Translation / 截图与图片翻译

Select a region of the current webpage for OCR and automatic translation. Results appear on the same page, with editable recognized text and copy controls.

在当前网页框选区域，自动识别并翻译文字；译文在网页内显示，支持修改识别原文及复制译文。

<p align="center">
  <a href="docs/screenshots/screenshot-ocr.webp"><img src="docs/screenshots/screenshot-ocr.webp" alt="Screenshot OCR translation result over an English article" width="820"></a>
</p>

<p align="center"><em>In-page OCR translation result / 网页内截图识别与翻译结果</em></p>

### Word Lookup & Selection / 悬停查词与划词翻译

Look up individual words or select a term to translate, pronounce and save it to the vocabulary list.

支持悬停查词、划词翻译、单词发音及收藏至生词本。

<p align="center">
  <a href="docs/screenshots/word-hover.webp"><img src="docs/screenshots/word-hover.webp" alt="Hover lookup of the English word superior with Chinese meaning" width="880"></a>
</p>

<p align="center"><em>Hover lookup / 鼠标悬停查词</em></p>

<p align="center">
  <a href="docs/screenshots/selection-translation.webp"><img src="docs/screenshots/selection-translation.webp" alt="Selected English word involves translated into Chinese and saved to vocabulary" width="540"></a>
</p>

<p align="center"><em>Translate, pronounce and save a selected word / 划词翻译、发音与收藏</em></p>

### Extension Interface & Vocabulary / 插件界面与生词本

The updated RC2 popup groups six quick actions alongside translation, history, vocabulary and settings. Saved words retain context and can be reviewed, pronounced and exported to CSV.

新版 RC2 弹窗集中展示六项快捷操作、翻译、历史、生词本及设置。收藏单词保留上下文，支持复习、发音和 CSV 导出。

<table>
  <tr>
    <th width="50%">Quick actions / 快捷操作</th>
    <th width="50%">Vocabulary / 生词本</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshots/popup-interface.webp"><img src="docs/screenshots/popup-interface.webp" alt="Updated Lingua popup with six quick tools" width="320"></a></td>
    <td align="center"><a href="docs/screenshots/vocabulary.webp"><img src="docs/screenshots/vocabulary.webp" alt="Vocabulary interface with word, meaning, original context and review controls" width="320"></a></td>
  </tr>
</table>

<sub>Screen captures demonstrate the extension in use; underlying article and video content belong to their respective owners. Screenshots are examples, not translation accuracy or latency benchmarks. / 截图仅用于展示扩展功能，网页与视频内容归原权利人所有，不代表翻译准确率或延迟评测。</sub>

## Quick start / 快速上手

1. Download and unzip the source to a permanent folder, such as `D:\LLM\Lingua`. / 下载源码并解压到固定目录。
2. Open `chrome://extensions/`, enable **Developer mode**, select **Load unpacked**, and choose the folder containing `manifest.json`. / 打开扩展管理页面，启用开发者模式并加载已解压的扩展。
3. Pin Lingua and reload existing webpages. Test a short sentence using the default Chrome engine. The first language-pack download may require internet access. / 固定扩展并刷新网页，使用默认本地引擎测试短句；首次下载语言包可能需要联网。
4. For optional OCR and PDF functionality, review and run `setup-ocr.cmd` and `setup-pdf.cmd` on Windows, then reload the extension. These scripts download pinned third-party packages. Python and Node.js are not required for normal unpacked usage. / 如需 OCR 和 PDF 功能，检查并运行相应安装脚本，随后重新加载扩展。日常使用无需 Python 或 Node.js。
5. Open **Guide / Diagnostics** from the popup footer to check installed components. This is not a live network or provider test. / 点击弹窗底部指南与诊断，检查组件安装状态；诊断不是在线引擎测试。

**Upgrade / 更新：** Back up the existing folder, copy update files into that same folder, reload the extension, and refresh webpages. Preserve downloaded OCR/PDF packages; do not uninstall or replace the folder. RC2 update packages assume RC1. / 备份后原目录覆盖更新，重新加载扩展并刷新网页；不要覆盖已安装的 OCR/PDF 资源或卸载扩展。RC2 更新包以 RC1 为基础。

## Feature reference / 功能速查

| Feature / 功能 | Interaction / 操作 |
|---|---|
| Inline translation / 段落翻译 | Hover + Ctrl / 鼠标指向段落并轻按 Ctrl |
| Whole-page translation / 网页双语 | Popup → Bilingual webpage → Translate / 弹窗 → 网页双语 → 翻译 |
| Selection and manual translation / 划词与手动翻译 | Select text or type in popup / 划词或在弹窗输入 |
| Input translation / 输入框翻译 | Translate button or Alt+T / Ctrl+Shift+Y / 输入框旁「译」或快捷键 |
| Vocabulary / 生词本 | Save, review, pronounce, CSV / 收藏、复习、发音、导出 |
| Video subtitles / 视频字幕 | YouTube CC + Lingua toggle / 开启 CC 与 Lingua 开关 |
| Screenshot OCR / 截图翻译 | Select region on current webpage / 当前网页框选区域 |
| PDF reading / PDF 阅读 | Local PDF or same-tab reader / 本地 PDF 或当前标签页阅读器 |
| Guide and diagnostics / 指南与诊断 | Popup footer / 弹窗底部入口 |

## Translation engines / 翻译引擎

| Engine / 引擎 | Deployment / 部署方式 |
|---|---|
| Chrome Translator API | Default local browser engine; language availability varies / 默认浏览器本地引擎，视语言包可用性而定 |
| Google Cloud Translation Basic v2 | User-configured cloud credentials / 自行配置云服务密钥 |
| Baidu General Translation API | User-configured cloud credentials / 自行配置云服务密钥 |
| Microsoft Azure Translator v3 | User-configured cloud credentials / 自行配置云服务密钥 |
| Ollama | Optional local model at 127.0.0.1:11434; whole-page mode falls back to Chrome / 可选本地模型，整页翻译仍使用 Chrome |

Cloud providers may require billing and incur fees. Never publish credentials. / 云端服务可能产生费用，请勿公开密钥。See [Privacy / 隐私](PRIVACY.md).

## Engineering architecture / 工程架构

```mermaid
flowchart TD
    P["Popup / Settings / Guide"]
    P --> E["Translation engine · engine.js"]
    W["Web · content.js / page.js / input.js / word-hover.js"] --> E
    Y["Video · youtube.js"] --> E
    O["OCR · selector / background / offscreen"] --> E
    D["PDF · reader / layout / online"] --> E
    E --> C["Chrome Translator API"]
    E --> B["Background service worker"]
    B --> A["Google / Baidu / Microsoft"]
    B --> L["Optional local Ollama"]
    P --> S["chrome.storage.local"]
```

Built with vanilla JavaScript, HTML and CSS, Chrome Manifest V3, a service worker and content scripts. The extension requires no build step for local development. PDF rendering and OCR use optional local third-party packages.

使用原生 JavaScript、HTML、CSS 和 Chrome Manifest V3，通过 Service Worker 与网页内容脚本实现功能。本地开发无需构建流程，PDF 与 OCR 使用可选的本地第三方组件。设置、密钥、历史与生词存储在本地扩展存储中。

## Testing / 测试

- Syntax checks / 语法检查: `node --check` for JS and ES modules.
- Unit tests / 单元测试: `node --test tests/*.test.cjs`.
- Browser integration tests / 浏览器集成测试: `python tests/guide_browser_test.py` and other `*_browser_test.py` scripts require Python Playwright and Chromium. Current scripts target Linux and mock translation, OCR, PDF and provider responses; they do not measure live translation quality. / 当前脚本面向 Linux，并模拟翻译、OCR、PDF 和服务商响应，不代表真实引擎效果。
- [Test results / 测试结果](docs/TEST_RESULTS.md) · [Release checklist / 发布检查清单](docs/RELEASE_CHECKLIST.md).

## Compatibility & release status / 兼容性与发布状态

RC2 is a personal unpacked extension and portfolio release candidate, not yet published on the Chrome Web Store. The full source does not bundle optional downloaded PDF.js/OCR runtimes. Store publication requires local executable dependencies, permissions/privacy review and live testing.

RC2 为个人使用及作品集准备的候选版本，尚未在 Chrome 网上应用店发布。完整源码不包含需额外下载的 PDF.js/OCR 运行组件；正式上架仍需完善本地依赖、权限与隐私审核及实机测试。

Chrome internal pages, built-in PDF viewers, restricted pages and some rich-text editors cannot be modified directly. Online PDF access can fail due to authentication or verification. PMC fallback applies only to eligible open-access files. Scanned PDFs do not support automatic full-page OCR. Complex layouts may be imperfect; subtitle sampling and OCR accuracy vary, and videos without CC are unsupported.

Chrome 内部页面、内置 PDF 阅读器、受限网页及部分富文本编辑器无法直接修改。在线 PDF 可能受登录或验证限制；PMC 回退仅适用于符合条件的开放获取文件。扫描版 PDF 暂不支持整页自动 OCR，复杂排版、字幕延迟与 OCR 精度可能受实际场景影响，无 CC 字幕的视频不受支持。

## Project documentation / 项目文档

- [Development history / 开发历程](docs/DEVELOPMENT_HISTORY.md)
- [Changelog / 版本日志](CHANGELOG.md)
- [Release notes / 发布说明](docs/RELEASE_NOTES.md)
- [Privacy / 隐私政策](PRIVACY.md)
- [Security / 安全说明](SECURITY.md)
- [Third-party dependencies / 第三方依赖](THIRD_PARTY.md)
- [GitHub publishing guide / 仓库发布指南](docs/PUBLISH_GITHUB.md)

## License / 许可证

Copyright © 2026 Minjunhoo.

Lingua's original project code is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE) (SPDX: `PolyForm-Noncommercial-1.0.0`). See [NOTICE](NOTICE) for the required copyright notice.

Noncommercial use, modification and distribution are permitted within the license terms, including its provisions for personal uses and specified organizations. Commercial uses outside those terms require separate written permission from the copyright holder. For commercial licensing inquiries, contact [Minjunhoo](https://github.com/Minjunhoo2001). This is a source-available project, not an MIT-licensed or OSI-approved open-source project.

项目原创代码采用 PolyForm Noncommercial 1.0.0 非商业许可证。允许符合许可证条款的个人学习、研究及非商业使用、修改和分发；许可证也对特定组织的使用作出了明确规定。超出授权范围的商业使用须另行获得版权所有者书面许可。第三方组件仍适用各自原有许可证，详见 [THIRD_PARTY.md](THIRD_PARTY.md)。本说明仅为概述，以 LICENSE 正文为准。
