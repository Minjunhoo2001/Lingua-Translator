$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$version = '6.5.438'
$dest = Join-Path $PSScriptRoot 'pdfjs'
$temp = Join-Path ([IO.Path]::GetTempPath()) ('LinguaPDF-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $temp | Out-Null
try {
    $meta = Invoke-RestMethod -Uri "https://registry.npmjs.org/pdfjs-dist/$version" -TimeoutSec 90
    $url = "https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-$version.tgz"
    if ($meta.dist.tarball -ne $url -or $meta.dist.integrity -notmatch '^sha512-') { throw 'Unexpected package metadata.' }
    Write-Host "Downloading Mozilla PDF.js $version from npm registry..."
    $archive = Join-Path $temp 'pdfjs.tgz'
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $archive -TimeoutSec 240
    $sha = [System.Security.Cryptography.SHA512]::Create()
    try { $digest = 'sha512-' + [Convert]::ToBase64String($sha.ComputeHash([IO.File]::ReadAllBytes($archive))) } finally { $sha.Dispose() }
    if ($digest -cne $meta.dist.integrity) { throw 'PDF.js package integrity check failed.' }
    & tar.exe -xzf $archive -C $temp
    if ($LASTEXITCODE -ne 0) { throw 'Cannot extract PDF.js package. Windows tar.exe is required.' }
    $pkg = Join-Path $temp 'package'
    foreach ($name in @('build\pdf.mjs','build\pdf.worker.mjs','LICENSE')) { if (!(Test-Path (Join-Path $pkg $name))) { throw "Missing PDF.js file: $name" } }
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    foreach ($name in @('build','cmaps','standard_fonts','wasm','iccs','image_decoders','LICENSE','package.json')) {
        $item=Join-Path $pkg $name
        if (Test-Path $item) { Copy-Item -LiteralPath $item -Destination $dest -Recurse -Force }
    }
    Write-Host 'PDF.js installed. Reload Lingua in chrome://extensions/ and reopen the PDF reader.' -ForegroundColor Green
} finally { Remove-Item -LiteralPath $temp -Recurse -Force }
