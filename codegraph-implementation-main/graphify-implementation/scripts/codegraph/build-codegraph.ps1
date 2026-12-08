# Builds/updates the code graph with graphify (AST only, no LLM key needed).
# Output: graphify-out/graph.json, GRAPH_REPORT.md
param(
    [string]$RepoPath = (Resolve-Path "$PSScriptRoot\..\..").Path,
    [string]$GraphifyVersion = "0.9.101"
)

$ErrorActionPreference = "Stop"
$venv = Join-Path $RepoPath ".graphify-venv"
$graphify = Join-Path $venv "Scripts\graphify.exe"

if (-not (Test-Path $graphify)) {
    if (-not (Test-Path $venv)) { python -m venv $venv }
    & "$venv\Scripts\python.exe" -m pip install -q "graphifyy==$GraphifyVersion"
}

Push-Location $RepoPath
try {
    # 'update' extracts all files on first run and only changed files (via manifest/cache) afterwards.
    & $graphify update . --no-cluster
    & $graphify cluster-only . --no-label --no-viz
}
finally { Pop-Location }

Write-Host "Graph: $RepoPath\graphify-out\graph.json"
