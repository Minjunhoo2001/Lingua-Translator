# Publish to GitHub / 发布到 GitHub

## 1. Prepare source only

Use the **full RC2 source package** in a separate directory, not your installed browser extension or Chrome profile. This package includes the OCR placeholder, not a functioning downloaded runtime. Do not copy credentials or downloaded PDFs into the repository. Keep the repository private until ownership, third-party notices, and release readiness are verified. The current main branch uses PolyForm Noncommercial 1.0.0.

## 2. Create an empty repository

Suggested name: `Lingua-Translator`. Suggested description: `A multilingual Chrome extension for inline web and PDF translation, bilingual subtitles, screenshot OCR, and vocabulary.` Do not initialize the repository with a README, license, or gitignore since the source already contains project files. Copy the URL shown by GitHub.

## 3. Push from PowerShell (run in the extracted source folder)

```powershell
git init -b main
git add .
git status --short
git diff --cached --stat
# Inspect staged contents before proceeding; stop if any secrets appear.
git commit -m "Prepare Lingua v4.0.0-rc2 portfolio release"
git remote add origin https://github.com/YOUR_USERNAME/Lingua-Translator.git
git push -u origin main
```

If a remote or repository already exists, inspect `git remote -v` and history first; do not force push.

## 4. Create a prerelease

GitHub → Releases → Draft a new release. Tag `v4.0.0-rc2` on `main`. Mark as pre-release. Attach the source archive and (for existing RC1 users) the incremental archive if desired. Use `RELEASE_NOTES.md` for the body. Do not upload the installed browser directory or the local browser profile.

The included GitHub Actions workflow runs syntax, unit and source checks on push; inspect Actions for actual results. It does not claim to run live model tests.

## 5. Before public release

Review the chosen PolyForm Noncommercial 1.0.0 license, ownership and third-party notices before making the repository public. Test real OCR/PDF, provider APIs and the Windows setup on your own device. Fix or investigate the offscreen integration timeout. See `RELEASE_CHECKLIST.md`. For Chrome Web Store, bundle executable dependencies locally and review current store policies. RC2 is not store-ready.
