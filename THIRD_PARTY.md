# Third-party dependencies

The full source package has a small placeholder for OCR and does not include functional downloaded runtimes. The setup scripts download assets locally; these components retain their own licenses. Review the actual included license notices before redistribution.

| Component | Pinned version | Upstream | Distribution |
|---|---|---|---|
| Tesseract.js | 6.0.1 | https://github.com/naptha/tesseract.js | optional setup download |
| Tesseract.js-core | 6.0.0 | https://github.com/naptha/tesseract.js-core | optional setup download |
| tessdata_fast | 4.1.0 | https://github.com/tesseract-ocr/tessdata_fast | optional setup download |
| PDF.js / pdfjs-dist | 6.5.438 | https://github.com/mozilla/pdf.js | optional setup download; npm integrity check |

Upstream projects generally use Apache-2.0; inspect the package notices for exact license terms and bundled assets. The scripts retrieve license files. The availability and authenticity of the pinned downloads have not been independently checked in this build environment. The OCR downloader checks file size, not a pinned cryptographic digest; improve verification before public release. Chrome Translator and translation APIs are external platform services, not bundled code. Lingua’s original project code is licensed under PolyForm Noncommercial 1.0.0 (see [LICENSE](LICENSE)); third-party components are excluded from that project license and retain their own applicable terms.
