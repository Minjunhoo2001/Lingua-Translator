@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-ocr.ps1" %*
if errorlevel 1 echo OCR setup failed. See the error above.
pause
