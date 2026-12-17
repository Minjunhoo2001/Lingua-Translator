# Privacy notes / 隐私说明

Lingua is a local-first extension. There is no Lingua-operated account, cloud database, telemetry service or advertising service in this release. Data handling depends on the selected translation mode.

- Chrome translation operates on-device after any required browser language-pack downloads. Ollama uses a user-operated local loopback endpoint; use a local model, not an Ollama cloud model.
- Google, Baidu and Microsoft modes send requested text and authentication data to the selected provider. Provider retention and billing policies apply. Page translation, captions and hover lookup may send multiple requests after activation. Do not send confidential text.
- Dictionary lookup sends the queried word to Free Dictionary API after an explicit click. Local speech uses installed system voices.
- History (when enabled), vocabulary (including saved context and source URL), settings and API credentials are stored in Chrome extension storage.local. API credentials are **not encrypted by Lingua**. Clear history or cloud credentials in Settings; individual words may be deleted. Vocabulary CSV exports may include source URLs and context, so review before sharing. Chrome profile access may expose stored data.
- Input drafts, captions, PDF translation and OCR results are not written to Lingua translation history by these modules. Screenshot pixels and local PDFs are processed locally; only requested text is sent when a cloud engine is selected. Online PDF reading fetches the document from its original site, optionally with session credentials on explicit retry, or from the official PMC archive when selected. It does not upload the entire PDF to a translation service.
- Site access allows translation controls on ordinary HTTP(S) pages. Optional host permissions cover translation providers, local Ollama and online PDF origins. Grant only necessary access. Diagnostics reads settings and extension-local file availability; it does not send any data or access API keys, text history or active-page URLs.

This document describes the current implementation, not a legal compliance certification. Before public distribution, the owner should review these disclosures, provider policies and Chrome Web Store requirements and supply appropriate contact information.
