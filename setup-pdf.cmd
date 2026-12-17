@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-pdf.ps1"
if errorlevel 1 echo PDF setup failed. See the error above.
pause
