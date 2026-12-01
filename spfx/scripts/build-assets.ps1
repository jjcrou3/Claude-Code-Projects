# Regenerates the web part's board code from ..\dashboard\index.html.
# Thin wrapper kept for Windows users; the real work is in build-assets.js (it also runs automatically before every gulp build).
$ErrorActionPreference = 'Stop'
node (Join-Path $PSScriptRoot 'build-assets.js')
if ($LASTEXITCODE -ne 0) { throw "build-assets.js failed with exit code $LASTEXITCODE" }
