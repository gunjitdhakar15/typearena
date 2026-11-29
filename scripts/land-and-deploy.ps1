<#
.SYNOPSIS
  Land the current feature branch into main and optionally deploy to Cloudflare.

.DESCRIPTION
  1. Refuses to run on a protected branch or with uncommitted changes.
  2. Switches to main, fast-forwards from origin.
  3. Merges the feature branch with --no-ff.
  4. Pushes main.
  5. Optionally runs `npm run deploy`.

  This script is intentionally conservative: it never force-pushes and never
  merges main INTO the feature branch.

.EXAMPLES
  .\scripts\land-and-deploy.ps1
  .\scripts\land-and-deploy.ps1 -Deploy
  .\scripts\land-and-deploy.ps1 -Deploy -DeleteBranch
  .\scripts\land-and-deploy.ps1 -Feature feat/assets -Deploy
#>
param(
  [string]$Feature,
  [switch]$Deploy,
  [switch]$DeleteBranch
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true

function Invoke-Git {
  param([string[]]$GitArgs)
  & git @GitArgs
  if ($LASTEXITCODE -ne 0) {
    throw "git $($GitArgs -join ' ') failed with exit code $LASTEXITCODE"
  }
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'git is not installed or not on PATH.' }

$root = (& git rev-parse --show-toplevel).Trim()
Set-Location $root

if (-not $Feature) { $Feature = (& git branch --show-current).Trim() }
if (-not $Feature) { throw 'Detached HEAD: pass -Feature <branch-name>.' }

$protected = @('main', 'master', 'sb-staging', 'sb-prod')
if ($protected -contains $Feature) {
  throw "Refusing to land protected branch '$Feature'. Run this from a feature branch."
}

$dirty = & git status --porcelain
if ($dirty) {
  throw "Working tree is not clean. Commit or stash first:`n$dirty"
}

Write-Host "Landing '$Feature' into main..."
Invoke-Git @('switch', 'main')
Invoke-Git @('pull', '--ff-only')
Invoke-Git @('merge', '--no-ff', $Feature, '-m', "Merge branch '$Feature'")
Invoke-Git @('push', 'origin', 'main')
Write-Host "Landed '$Feature' into main and pushed."

if ($Deploy) {
  Write-Host 'Deploying with npm run deploy...'
  & npm run deploy
  if ($LASTEXITCODE -ne 0) { throw 'npm run deploy failed.' }
  Write-Host 'Deploy finished.'
} else {
  Write-Host 'Deploy skipped. Run `npm run deploy` when ready.'
}

if ($DeleteBranch) {
  Invoke-Git @('branch', '-d', $Feature)
  Write-Host "Deleted local branch '$Feature'. Remote branch was left untouched."
}
