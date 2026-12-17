# V2.0.2 — 连续讲话字幕修复

- 自动字幕不断更新时，最长等待约 650 ms 后尝试翻译当前可见文本；单请求串行、云端请求间隔至少 1.1 秒，保留 300 次上限。
- 原字幕已变化时，暂时显示带原文的「延迟字幕」，不会将旧译文误配给新英文；最近译文最多保留约 4.5 秒（无字幕时约 1.5 秒）。
- 跳转进度、切换视频、广告、关闭功能时清除过期结果。失败时退避，避免高频重复请求。
- 仍基于可见 CC 采样，不是预取完整字幕；快速滚动及慢速 API 可能漏句，无法保证完全同步。建议使用较快的云引擎或 Chrome 本地翻译。保留原字幕及之前所有功能。

# Lingua V2.0.1 — 播放器内字幕开关

普通 YouTube 视频左上角显示 Lingua 双语字幕开关及源、目标语言选择。点击开启后尝试开启 CC（若可用），显示等待、翻译或错误状态。英文视频源语言默认英语（如已设置明确源语言则沿用设置）。云服务仍需要明确确认；切换视频自动关闭。若无 CC 原字幕，无法翻译。

# Lingua V2.0.0 — YouTube 双语字幕

- 在普通 YouTube 视频播放页开启 CC 原字幕，再点击 Lingua → 开启双语字幕。使用当前选择的翻译引擎、源语言与目标语言；短字幕建议手动指定源语言。
- 读取播放器当前可见的字幕文本，保留原字幕，译文以黄色独立覆盖层显示，空间充足时位于原字幕下方，否则移到上方避免重叠。支持暂停、拖动进度后随字幕更新；播放器内覆盖层通常适配全屏，但未在真实 YouTube 全屏验证。
- 无原字幕的视频不支持；不做音频识别、不下载字幕或调用 YouTube 非公开接口。仅普通 watch 页，不支持 Shorts、嵌入式播放器和画中画。字幕 DOM 结构变更可能影响功能。
- 每次仅针对当前视频手动开启；离开视频或更换引擎自动关闭。云引擎需确认后才发送字幕，可能产生费用；单并发、至少 1.1 秒请求间隔、每次开启最多 300 次云请求，最近 250 条结果仅内存缓存，不保存字幕历史。快速字幕可能跳过；首次本地语言包请先在弹窗手动翻译下载。
- 升级：覆盖原目录、重新加载扩展、刷新 YouTube 页面。旧功能保留。

---

# Lingua V1.4.0 — 鼠标悬停英文查词

## 本版更新
- 设置 → 鼠标悬停英文查词：默认关闭，开启后鼠标停在英文拼写的单词上 1 秒显示译文，可设置 0.7、1、1.5 或 2 秒。
- 使用当前翻译引擎及阅读目标语言；按英文单词查询（不是自动语言检测，其他拉丁字母语言可能被误判）。默认不保存历史；点击收藏可保存到原有生词本，点击发音使用系统本地语音。此浮窗显示翻译结果，不提供完整词典释义或音标。
- 云模式自动发送悬停单词，可能产生费用；不发送段落上下文。每个页面最多一个并发查词请求、请求启动间隔至少 1 秒，缓存最近 150 个成功结果（仅当前页面）。首次下载本地模型若要求用户手势，可点击浮窗重试。
- 移开鼠标、按 Esc、滚动页面或按 Ctrl 时关闭浮窗。Ctrl 段落翻译不变。跳过输入框、代码块和译文。浏览器内置 PDF、受限页面、部分复杂编辑器不支持。
- 升级：覆盖原插件目录、重新加载扩展、刷新网页；在设置中主动开启。

---

# Lingua V1.3.2 — 自动语言识别修复

- 云翻译自动识别由当前服务商处理；不会再强依赖网页的 Chrome i18n 接口。
- 本地翻译优先使用 Chrome i18n，失败时请求扩展后台识别；少数明确文字系统可本地回退，仍不确定则提示手动选择。
- 不新增网络服务、不修改原有权限或 API 密钥。
- 解压覆盖原目录，重新加载扩展并刷新网页。

# Lingua V1.3.1 — 输入框翻译修复

点击网页输入框并输入文字，输入框附近会出现「译 · EN」按钮，点击即可翻译。也可使用 Alt + T 或原快捷键 Ctrl + Shift + Y。支持匹配网页的子框架。遇到不支持的编辑器或关闭设置时，收到快捷键会显示提示。

升级：覆盖原扩展目录（不要卸载），在 chrome://extensions/ 重新加载，再刷新测试网页。Chrome 内置页面、商店页面和某些封闭编辑器不支持。

# Lingua V1.3.0 — 输入框快捷翻译

## 新功能

- 在普通网页的文本输入框、多行文本框或受支持的 contenteditable 编辑器中输入草稿，按 **Ctrl + Shift + Y** 翻译并替换文本。默认自动识别源语言，目标英语；源语言和目标语言可在设置中独立选择。
- 有选区时只翻译选中的文字；没有选区时翻译整个输入框。富文本含格式、附件时必须在单个文本节点内选中文字，防止破坏格式。特殊编辑器、跨域 iframe、关闭的 Shadow DOM、浏览器内部页面和 PDF 不保证支持。
- 使用当前选择的 Chrome、Google、百度、Microsoft 或 Ollama 引擎，沿用已有密钥与授权。不会自动切换引擎。云模式将草稿发送到选定服务商，可能产生费用。不要翻译密码、密钥或敏感信息。插件跳过常见敏感、密码和只读输入框，但无法识别所有敏感文本。
- 翻译失败、长度超限或等待期间内容/选区发生变化时保留原文。Esc 取消应用译文（不保证取消已经发送的网络请求）。不会自动发送消息，不保存草稿到 Lingua 翻译历史。普通 Chrome 编辑器支持 Ctrl+Z 撤销，特殊网站或回退替换不保证撤销。
- 单独 Ctrl 的正文嵌入翻译、双语整页翻译、历史和生词本均保留。设置中可以关闭输入框快捷翻译。

## 安装升级

备份旧目录，解压 ZIP，将其中 Lingua-v1.3.0 文件夹的文件覆盖到当前 Chrome 已加载的扩展目录（不要卸载或改目录），在 chrome://extensions/ 重新加载，刷新网页。默认开启输入框快捷翻译。

## 测试

运行 `node --test tests/*.test.cjs`；浏览器模拟集成测试为 `python tests/input_browser_test.py` 以及原有四个 `*_browser_test.py` 脚本。需要 Node.js、Python Playwright 和 Chromium（脚本默认 /usr/bin/chromium）。这些测试使用模拟翻译接口；真实 Gmail、GitHub、其他网站及云 API 未实际验证。

---

以下为历史版本说明，如有冲突，以 V1.3.0 为准。

# Lingua V1.2.1 — 官方云翻译引擎

## 本版新增
- Google Cloud Translation Basic v2 (NMT)、百度通用文本翻译、Microsoft Azure Translator v3。
- 手动翻译、Ctrl 局部翻译、网页双语翻译支持所选云引擎；默认仍为免费 Chrome 本地翻译，Ollama 保留为可选。整页在 Ollama 模式下仍用 Chrome。
- 云翻译只发送请求正文，不额外发送页面 URL 或上下文。启用时需用户授权域名；整页发送前提示预计字符数并确认。停止后不发起新请求，已发出的请求可能仍计费。失败不自动换其他云引擎。

## 安装和设置
1. 解压覆盖原插件目录（先备份），在 chrome://extensions/ 重新加载，然后刷新网页。
2. 点击插件「设置」→「云翻译 API 设置」，只填写你要使用的引擎并保存。
   - Google: https://console.cloud.google.com/ 启用 Cloud Translation API，创建限制为该 API 的密钥，设置配额；通常需启用结算。https://cloud.google.com/products/translate/pricing
   - Microsoft: https://portal.azure.com/ 创建 Translator 资源，选择 F0（若可用），复制 Keys and Endpoint 中密钥及区域。https://azure.microsoft.com/en-us/pricing/details/translator/
   - 百度: https://api.fanyi.baidu.com/ 开通通用文本翻译 API，复制 APP ID 和密钥。https://api.fanyi.baidu.com/product/11
3. 回到「翻译」，选择已配置的云引擎，确认授权，再测试一段文字。不要在聊天或公开 GitHub 提交密钥。密钥存放在本机扩展 storage.local（未加密），仅供个人使用，不适合分发共享账号密钥；公开发布应让每人使用自己的密钥或使用安全后端。设置支持删除密钥。
4. 云引擎需要网络，免费额度和计费取决于供应商及账号；设置供应商端配额或限额，不要依赖插件作为费用上限。不需要自己的云服务器或 Ollama。

## 测试说明
19 项 Node 单元测试通过（含三家 API 模拟请求、百度签名和权限验证），4 个 Chromium 模拟集成测试脚本通过（旧功能回归）。未使用真实云密钥验证供应商响应、网络连通性和翻译质量。旧版 README 以下内容仅用于历史版本参考；如有冲突，以本节为准。

---

# V1.1.3 — Ctrl 段落嵌入翻译

- 默认：鼠标指向正文，轻按并松开 Ctrl，译文直接显示在原文下方（灰绿色左边框、略小字号、适应原网页文字颜色）。同一段再次轻按 Ctrl 收起；可以连续翻译多个段落。
- 手动选区优先；选区译文放在其末端所在段落下方。无法确定安全插入位置时回退到悬浮窗。普通鼠标划词按钮仍使用原有弹窗。
- 设置 → Ctrl 译文显示方式：嵌入正文（默认） / 悬浮小窗口。Esc 仍关闭悬浮窗，不清除行内译文；插件「恢复原文」清除本页整页及 Ctrl 译文。
- Ctrl+A/C/V 等组合键不受影响。旧设置及历史兼容，不新增权限、服务器或 API。
- Ctrl 与整页翻译共用译文标记，避免重复插入；未完成翻译被收起后不再显示结果。首次语言包下载失败可点击行内「重试」。
- 普通 HTML 网页支持；Chrome 内置 PDF、受限页面、iframe、特殊布局不保证可用。单次 Ctrl 翻译上限仍为 4000 字符。
- 升级：覆盖原目录、重新加载扩展、刷新网页。测试使用模拟翻译接口，真实模型仍需在本机验证。
- 新增 `python tests/inline_browser_test.py`，覆盖行内插入、多段保留、收起、手动选区、普通 div、失败重试、迟到结果、整页去重及恢复；原有两套 Chromium 集成测试和 9 项 Node 单元测试仍通过。

---

# V1.1.2 — 单独 Ctrl 指向翻译

- 鼠标指向正文，轻按并松开左侧或右侧 Ctrl（700ms 内）即可翻译。无需 A 键。
- Ctrl+A/C/V/S、Ctrl+鼠标点击、Ctrl+滚轮及其他组合操作不触发翻译，也不拦截浏览器快捷键。
- 旧版 Alt+A/Ctrl+A 设置自动迁移为单独 Ctrl；关闭设置保持不变。输入框不触发。长按不触发，Esc 关闭。
- 如首次下载语言包需要用户激活，点击译文卡片内的「翻译」重试。
- 覆盖原扩展目录，重新加载扩展并刷新网页，保留本地历史。
- `python tests/hover_browser_test.py` 使用 Chromium 和模拟翻译接口验证快捷键行为；实际 Chrome 语言包仍需本机测试。

---

历史版本说明（以下快捷键已被替换）：

## V1.1.1 — 指向快捷翻译

- 鼠标移到网页英文（或其他语言）段落，按 Alt + A，直接弹出翻译卡片。
- 插件设置 → 指向翻译快捷键，可改为 Ctrl + A 或关闭。Ctrl + A 在普通正文有可翻译内容时会替代浏览器全选；输入框、编辑区域不拦截。
- 已有手动选择时优先翻译选区；否则取光标所在文本块。Esc 关闭。首次语言包下载若提示需主动操作，可点击卡片内翻译按钮重试。
- 沿用本地翻译引擎及历史记录，普通 HTTP(S) 网页适用；内置 PDF、跨域 iframe 和部分自定义页面组件暂不支持。单次上限 4000 字符。

# Lingua V1.1.0 — 网页双语翻译

## 本次新增

- 点击插件弹窗的「网页双语翻译」，网页右下角出现控制面板；点击「翻译 / 继续」即可开始（首次下载需要用户主动操作）。
- 每批最多 150 个正文文本块；继续按钮处理尚未翻译的块及新加载的正文。支持停止和恢复原文。
- 保留原始 DOM 节点，译文以独立文本元素追加；跳过导航、表单、代码、隐藏元素等，不保存整页历史。
- 默认沿用弹窗的源语言与目标语言。自动识别使用正文样本推断单一源语言；混合语言页面请手动选择。

## 升级安装（保留历史）

退出当前插件弹窗，把本版本文件覆盖到 V1.0.0 原先加载的目录（先备份）；不要卸载原插件。打开 chrome://extensions/ 点击 Lingua 的重新加载按钮，刷新待翻译网页。若直接加载一个新目录，Chrome 可能视为新扩展，历史不会自动迁移。

## 验证与限制

- `node --test tests/*.test.cjs`：旧版 9 项模拟测试。
- `python tests/page_browser_test.py`：需要 Playwright 和 Chromium（默认使用 Linux 的 /usr/bin/chromium，可修改路径），在真实浏览器 DOM 中使用模拟翻译 API 验证插入、恢复、去重、动态新增正文、停止等逻辑。
- 未在用户本机真实语言模型环境验证新版网页模式。仅支持常规 HTML 顶层页面；PDF、iframe、Shadow DOM、复杂动态站点及混合语言正文未完整支持。部分纯 div 布局或带内嵌代码的段落会被跳过，译文可能影响特殊页面的排版。

---

## V1.0.0 原始文档（历史参考）

# Lingua — Local Translator

Read beyond languages. A lightweight Chrome extension for private, on-device translation.

**Version:** 1.0.0 (first local-test release). **Design:** Minjunhoo.

## 安装 / Installation

1. 使用桌面版 Google Chrome 138+（推荐最新稳定版），解压 ZIP 到一个固定目录，例如 `D:\LLM\Lingua-v1.0.0`。
2. 地址栏打开 `chrome://extensions`，开启「开发者模式」，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的文件夹。
3. 在拼图图标中固定 Lingua。已打开的网页需要刷新一次。
4. 第一次建议先点击插件图标，源语言选 English，目标语言选简体中文，输入 `Machine learning enables computers to learn from data.`，点击翻译。首次下载语言包需要网络，保持弹窗打开；如失败请查看提示并重试。
5. 打开任意普通 HTTPS 英文网页，鼠标选中文字，点击出现的「文 A · 翻译」按钮。译文可复制。可在卡片中切换语言、再次翻译。

## Features / 功能

- Selection translation, floating translation card, manual translation popup.
- Automatic source detection using `chrome.i18n.detectLanguage`, plus manual language selection.
- Multiple languages (availability of individual pairs is checked at runtime), default Chinese target.
- Local-only Chrome Translator API, with model-download progress and error messages.
- Optional local history, deduplicated and capped at 100 entries; clearing supported.
- No API key, remote translation endpoint, login, build tool or cloud server.

## Privacy / 隐私

The extension has no external translation endpoint, analytics or telemetry. Chrome may download its own language packs. Selected text is only translated after an explicit click. History is enabled by default and stored in `chrome.storage.local`; disable it or clear it in the popup if translating sensitive material. The content script is injected into ordinary HTTP/HTTPS pages for selection detection, which requires broad site access. You can restrict site access from Chrome extension settings. It does not translate input fields or editable text automatically. No source page URL is stored in history.

## Limitations / 限制

- Requires desktop Chrome 138+ and supported local translation APIs. The first download requires network access; language availability, enterprise policies, resource limits and region restrictions can differ. No cloud fallback.
- Some websites, HTTP insecure contexts, PDF viewer, Chrome internal pages, Chrome Web Store, iframes and other restricted pages may not support selection translation. Use the popup manually instead.
- Automatic detection can be unreliable for a single word or mixed-language text. Set the source language manually if needed.
- Each translation is limited to 4000 UTF-16 code units. Long documents should be split.
- This version has no full-page bilingual translation, OCR, video captions, PDF translation or cloud sync. Those are future features.
- Static syntax checks and mocked unit tests are included; live Chrome model downloads, translation quality and actual browser integration have not been tested in the build environment.

## Development / 开发

No dependency installation required. Open the folder with VS Code. The extension is vanilla HTML/CSS/JavaScript (Manifest V3).

```
manifest.json       Extension configuration and permissions
engine.js           Language detection, translation and shared helpers
content.js          Selection and shadow DOM floating card
popup.html/css/js   Popup, history and settings
background.js       Serialized local history writes
icons/              Extension icons
tests/              Mocked Node.js tests
```

After modifying code, reload the extension in `chrome://extensions` and refresh the webpage.

With Node.js installed, run `node --test tests/*.test.cjs`.

## Manual acceptance checklist

- [ ] Load unpacked without errors in Chrome.
- [ ] Translate English to Chinese, then repeat with a downloaded language pair.
- [ ] Translate Japanese to Chinese and Chinese to English.
- [ ] Select text on a normal HTTPS page, open card, copy and close.
- [ ] Switch target language and translate again.
- [ ] Check history, disable history and clear old entries.
- [ ] Try offline translation after the first successful download.
- [ ] Check unsupported pair / short-text manual source selection.

## References

- Chrome Translator API: https://developer.chrome.com/docs/ai/translator-api
- Chrome built-in AI overview: https://developer.chrome.com/docs/ai/get-started
- Chrome Extensions: https://developer.chrome.com/docs/extensions/

This first version is independently implemented; it does not include third-party repository code. Choose a repository license before publishing publicly.

## V1.2.0 — Translation quality and vocabulary

- 默认 Chrome 极速模式保持原行为；Ctrl 局部翻译和手动翻译可改选「精准 · Ollama」。整页双语翻译仍用 Chrome（避免大量本地推理任务）。常见英译简中标题使用少量固定语境词表，仅在标题元素应用。精准模式使用专业翻译提示、低温度、关闭思考、保留术语/数字/否定/不确定性；局部翻译可携带页面标题和选区所在段落作为语境。结果仍可能误译，不是医学或法律级保证。
- 精准模式每次最多 1800 字符，模型默认 `qwen3:4b`，请求仅发到固定地址 `http://127.0.0.1:11434/api/chat`；不包含网页地址。失败明确报错，不自动换成其他引擎。模型及真实翻译速度取决于本机环境。
- 单独划选英文单词，点击划词浮窗的「收藏」或在主弹窗翻译单词后点击「收藏单词」。生词本支持搜索、复习（隐藏释义）、删除、美音/英音、CSV 导出，最多 1000 条。划词收藏会记录所在段落及网页来源（不含查询串或锚点）；手动输入的词没有网页语境。数据保存在浏览器本地，可自行导出。
- 发音使用系统本地语音（需安装相应英语语音）；没有可用语音时显示错误，不自动发送文字到云端。主弹窗的「查词典」为可选联网功能，授权后仅向 Free Dictionary API 查询单个英文词，返回可用音标、词性、英文释义及来源。不是离线词典，词典覆盖率、可用性和发音口音取决于数据及系统语音。

### Windows：启用精准模式

1. 保留原插件目录，覆盖新版文件后到 `chrome://extensions/` 重新加载。复制 Lingua 的扩展程序 ID（由浏览器显示的 32 字符 ID）。
2. 打开 PowerShell，运行 `ollama list`，确认已有 `qwen3:4b`。如果没有，运行 `ollama pull qwen3:4b`。可在插件设置中保存另一个已下载的本地模型名称。
3. 先通过系统托盘退出正在运行的 Ollama（否则端口已占用）。在 PowerShell 设置以下变量，替换 `YOUR_EXTENSION_ID` 为自己的扩展程序 ID，然后运行服务。保持终端打开：

```powershell
$env:OLLAMA_HOST = "127.0.0.1:11434"
$env:OLLAMA_ORIGINS = "chrome-extension://YOUR_EXTENSION_ID"
$env:OLLAMA_NO_CLOUD = "1"
ollama serve
```

不要绑定 `0.0.0.0`，不要配置所有扩展通配来源。`OLLAMA_NO_CLOUD` 适用于支持该设置的当前 Ollama 版本；必要时升级。若想持久配置，可用 Windows 用户环境变量并重新启动 Ollama。参考官方 FAQ：https://docs.ollama.com/faq 。

4. 点击插件 → 翻译引擎 → 精准 · Ollama，允许访问本机地址。刷新网页，鼠标指向段落轻按 Ctrl，或在弹窗输入文本。切回极速模式即可不依赖 Ollama。
5. 若提示无法连接，另开 PowerShell 运行 `ollama list` 和 `Invoke-RestMethod http://127.0.0.1:11434/api/tags`；403 检查扩展 ID 与来源设置，404 检查模型名称。真实 GPU 推理和联网词典未在开发环境验证。

### Validation

`node --test tests/*.cjs` covers 14 unit tests (including mocked streaming Ollama, permission guard, glossary, vocabulary storage). Chromium integration scripts use simulated browser/model interfaces: hover, inline, page and popup. No real Ollama model, Chrome language model or live dictionary network request was exercised in this environment.

## V2.1.0 — 截图 OCR 翻译（需要一次性初始化）

保留 V2.0.2 的功能。插件弹窗新增「框选截图翻译」和「图片 / 粘贴翻译」。

1. 解压覆盖原目录，双击 `setup-ocr.cmd`（需要网络，只下载 OCR 程序与英语语言包，不需要 Node.js、Python、Ollama 或服务器）。完成后，在 `chrome://extensions/` 重新加载 Lingua，刷新网页。
2. 点击插件的「框选截图翻译」，按住鼠标拖动选取可见网页的一块区域。松开后新标签页显示截图。选择文字语言，点击「识别图片文字」，检查并修改原文，选择目标语言，点击「翻译识别文字」。也可直接点击「图片 / 粘贴翻译」，上传图片、拖入图片，或粘贴系统截图。
3. 其他语言包可在插件目录打开 CMD 运行 `setup-ocr.cmd jpn kor chi_sim chi_tra fra deu spa`（按需选择）。组合语言需要相应的所有语言包。英语是默认 OCR 语言，OCR 的源语言需要手动指定。

依赖：Tesseract.js 6.0.1、tesseract.js-core 6.0.0、tessdata_fast 4.1.0，均使用本地安装的资源。上游项目：https://github.com/naptha/tesseract.js 和 https://github.com/tesseract-ocr/tessdata_fast 。安装程序获取并保留上游许可证。不要使用来路不明的运行库覆盖这些文件。当前构建环境无法访问 npm/CDN，发布包内仅有 OCR 库占位文件；必须先运行安装脚本才能实际识别。安装脚本的真实下载及真实 OCR 尚未在 Windows Chrome 验证。

截图仅捕获当前可见网页，自动裁剪后临时保存在扩展会话存储中，新标签页读取后即清除；图片不发送云端、不存入翻译历史。只有主动点击翻译时才会使用配置的翻译服务，云引擎需确认。浏览器内置 PDF/内部页面不支持直接框选，使用系统截图后粘贴代替。识别小字、竖排和复杂表格可能不准确。OCR 和翻译分别手动触发，识别文本超过 4000 字符请分段翻译。

## V2.1.1 — 当前网页截图自动翻译

点击插件的「框选并自动翻译」，在当前网页拖动鼠标框选，松开后自动本地 OCR、调用所选翻译引擎并显示网页内译文，不再打开新标签页。Esc 或关闭按钮隐藏结果，复制按钮可复制译文。可展开识别原文并修改后重译。图片/粘贴工作台仍可使用。OCR 语言沿用源语言选项；自动识别时 OCR 默认英语，其他语言需先选源语言并安装对应 OCR 包。已有 OCR 安装目录应保留；发布包中的占位脚本不可覆盖已安装的 `ocr/vendor/tesseract.min.js`，否则重新运行 `setup-ocr.cmd`。

新增 `offscreen` 权限用于扩展后台运行本地 OCR worker。图片不上传，不写入历史；选择云翻译时仅识别文字会发送给所选服务，可能产生费用。首次 Chrome 翻译语言包可能需要点击重译或在插件弹窗完成下载。框选仅支持普通 HTTP(S) 网页。

验证：30 项 Node 单元测试与 Chromium 模拟 OCR/翻译 UI 测试通过。真实扩展 offscreen 测试在此环境未能启动扩展 service worker（浏览器版本/环境限制），真实 OCR 模型和 Chrome 集成仍需本机验证。


## V2.1.2 — 截图浮窗文字对比度修复
修复 host 的 all:initial!important 重置导致译文颜色变黑的问题，明确设置浮窗、译文和可编辑原文的浅色字体，保留深绿色背景。升级时覆盖原目录，保留已下载的 OCR 运行库及语言包。

## V3.0.0 — PDF bilingual reader (preview)

### 升级 / 使用
- 已安装 V2.1.2：优先使用 `Lingua-v3.0.0-update.zip`，直接把压缩包中的文件覆盖到当前插件目录（含 manifest.json）。不要删除原目录或覆盖已有 OCR 运行库。完整源码包适用于新安装；如果使用完整包升级，请保留已经安装的 `ocr/vendor` 与 `ocr/lang`，不要用占位脚本替换真实 OCR 文件。
- 在插件目录双击 `setup-pdf.cmd`。脚本从 npm 官方 registry 下载固定版本的 Mozilla PDF.js（6.5.438），校验 registry 提供的 SHA-512 完整性值，再解压到 `pdfjs/`；保留原始 LICENSE。需要网络和 Windows 自带 tar.exe，无需安装 Node.js / Python。此初始化脚本与 PDF.js 本体尚未在本环境实测联网下载。
- 在 `chrome://extensions/` 重新加载 Lingua。点击插件弹窗「PDF 双语阅读器」，打开或拖入本地 PDF。左侧保留原版页面、图表和公式的渲染，右侧显示按 PDF 文本层近似分组的文字块。
- 指向左侧原文或右侧文字块，轻按并松开 Ctrl（或点击「译」），右侧显示译文，再按一次收起。点击「翻译本页」逐块翻译；「停止」不再开始新的批量请求并忽略已发出请求的迟到结果（已发送的网络请求可能仍产生费用）。可翻页、缩放、恢复原文。每页切换时译文显示重置；同一文档会话内最多缓存 300 条结果，关闭标签页后清空。
- 默认沿用当前选中的引擎与语言；阅读器内可以单独改变源/目标语言。云模式发送所需文字前会提示，整页翻译显示字符量，不会上传整个 PDF，不保存 PDF 翻译历史。
- 目前是本地 PDF 阅读器预览，不接管 Chrome 内置 PDF 阅读器，也不直接修改或导出翻译后的 PDF。暂不支持扫描 PDF 的自动 OCR、网页 PDF URL 导入、表格公式语义重建。对于双栏或复杂排版，文本顺序与段落分组可能不正确；左侧原版页面用于核对。PDF 文件上限 150 MB。
- PDF.js: https://github.com/mozilla/pdf.js (Apache-2.0). 安装脚本下载并保留上游许可证；运行时使用本地文件，无远程脚本加载。

### Tests
`node --test tests/*.test.cjs` — 33 unit tests (including PDF grouping and chunking).
`python tests/pdf_browser_test.py` — Chromium UI with simulated PDF.js and translation; tests local file selection, Ctrl toggling, cache, current-page batch, restore, page navigation, stale responses, stop, missing runtime notice. This is not a real PDF parser integration test. Real PDF rendering, Windows setup and live translation require local verification.


## V3.0.1 行内 PDF
在在线 PDF 标签页点击插件的「翻译当前 PDF」，确认读取当前网站，原标签页切换到单页 PDF 行内阅读。轻按 Ctrl 翻译指向段落，再按收起。原页面通过 PDF.js 渲染并切分为原始图像条带，在安全的文本行间隙加入译文；双栏/图表附近可能延后插入，原文不会被译文覆盖。返回原始 PDF 可恢复 Chrome 阅读器。在线读取不携带登录凭据，若网站验证、重定向或授权受限，请下载后打开本地文件。PDF.js 仍需 setup-pdf.cmd 初始化。


## 3.0.2 在线 PDF 读取修复
- 原链接默认匿名读取；失败后可主动授权同源 HTTPS 会话重试（禁止重定向）。
- PMC PDF 可点击官方存档读取，按 PMCID 查询 NLM 公开数据；仅接受唯一公开正式版，版次可能不同。另可打开 HTML 全文，使用普通网页翻译。
- PDF 来源：NIH NLM NCBI PubMed Central Article Datasets, https://registry.opendata.aws/ncbi-pmc/ 。存档权限按需请求，不上传 PDF。
- 官方存档没有公开 PDF、访问受限或有多个版本时，可返回原 PDF 手动下载。
