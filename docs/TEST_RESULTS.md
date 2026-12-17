# RC2 test results

- JavaScript and ES module syntax checks: passed.
- Node unit tests: 34/34 passed.
- Manifest/source reference validator: passed.
- Chromium mock browser scripts: 10/10 passed (guide, popup, page, hover, inline, input, word hover, YouTube, screenshot OCR, PDF).
- Actual popup screenshot with mocked translation: captured; assertion passed.
- Real extension offscreen transport test: failed. The missing fixture directory was fixed, but the Service Worker startup wait still timed out in this environment. Root cause not established. Prior RC1 reported the same timeout.
- Real PDF.js, OCR models, live provider APIs, Windows setup scripts, and GitHub-hosted CI were not tested in RC2. No store submission.
