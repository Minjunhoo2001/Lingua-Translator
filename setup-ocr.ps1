param([Parameter(ValueFromRemainingArguments=$true)][string[]]$Languages)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
if (!$Languages) { $Languages = @('eng') }
$Allowed = @('eng','chi_sim','chi_tra','jpn','kor','fra','deu','spa')
foreach ($lang in $Languages) { if ($Allowed -notcontains $lang) { throw "Unsupported language: $lang" } }
$root = $PSScriptRoot
$vendor = Join-Path $root 'ocr\vendor'
$langDir = Join-Path $root 'ocr\lang'
New-Item -ItemType Directory -Force -Path $vendor,$langDir | Out-Null
$temp = Join-Path ([IO.Path]::GetTempPath()) ('LinguaOCR-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $temp | Out-Null
function Download($url,$dest) {
    Write-Host "Downloading $url"
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $dest -TimeoutSec 180
    if ((Get-Item $dest).Length -lt 1000) { throw "Incomplete download: $url" }
}
try {
    # Package all executable OCR assets locally. No remotely loaded scripts at runtime.
    if (!(Test-Path (Join-Path $vendor 'tesseract.min.js')) -or (Get-Item (Join-Path $vendor 'tesseract.min.js')).Length -lt 1000 -or !(Test-Path (Join-Path $vendor 'worker.min.js')) -or !(Test-Path (Join-Path $vendor 'tesseract-core-lstm.wasm.js')) -or !(Test-Path (Join-Path $vendor 'tesseract-core-lstm.wasm'))) {
        $assets = @{
            'tesseract.min.js'='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';
            'worker.min.js'='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js';
            'tesseract-core-lstm.wasm.js'='https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0/tesseract-core-lstm.wasm.js';
            'tesseract-core-lstm.wasm'='https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0/tesseract-core-lstm.wasm'
        }
        foreach ($name in $assets.Keys) { Download $assets[$name] (Join-Path $temp $name) }
        foreach ($pkg in @('tesseract.js@6.0.1','tesseract.js-core@6.0.0')) {
            $license = Join-Path $temp ($pkg.Split('@')[0] + '-LICENSE.txt')
            $success = $false
            foreach ($filename in @('LICENSE','LICENSE.md','LICENSE.txt')) {
                try { Download "https://cdn.jsdelivr.net/npm/$pkg/$filename" $license; $success = $true; break } catch { }
            }
            if (!$success) { throw "Cannot download license for $pkg" }
            Copy-Item $license $vendor -Force
        }
        foreach ($name in $assets.Keys) { if ($name -ne 'tesseract.min.js') { Copy-Item (Join-Path $temp $name) (Join-Path $vendor $name) -Force } }
        Copy-Item (Join-Path $temp 'tesseract.min.js') (Join-Path $vendor 'tesseract.min.js') -Force
    }
    foreach ($lang in $Languages) {
        $name = "$lang.traineddata"
        if (!(Test-Path (Join-Path $langDir $name))) {
            Download "https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/4.1.0/$name" (Join-Path $temp $name)
            Copy-Item (Join-Path $temp $name) (Join-Path $langDir $name) -Force
        }
    }
    if (!(Test-Path (Join-Path $langDir 'LICENSE'))) {
        Download 'https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/4.1.0/LICENSE' (Join-Path $temp 'LICENSE')
        Copy-Item (Join-Path $temp 'LICENSE') (Join-Path $langDir 'LICENSE') -Force
    }
    Write-Host 'OCR setup complete. Reload Lingua at chrome://extensions/.' -ForegroundColor Green
} finally { Remove-Item -LiteralPath $temp -Recurse -Force }
