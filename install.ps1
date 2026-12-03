<#
.SYNOPSIS
  Install Firefly Studio Skills on Windows (PowerShell) for Claude Code,
  GitHub Copilot, OpenAI Codex, OpenCode, Cursor, or universal ~/.agents/skills.

.EXAMPLE
  .\install.ps1 -Doctor
  .\install.ps1 -Target claude
  .\install.ps1 -Target copilot -Scope project
  .\install.ps1 -Target all -Scope user
  .\install.ps1 -Target all -Uninstall
#>

[CmdletBinding()]
param(
  [ValidateSet('claude', 'copilot', 'codex', 'opencode', 'cursor', 'agents', 'all')]
  [string]$Target = 'all',

  [ValidateSet('user', 'project')]
  [string]$Scope = 'user',

  [switch]$Uninstall,
  [switch]$Doctor
)

$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SkillsSrc = Join-Path $ScriptDir 'skills'
$AgentsSrc = Join-Path $ScriptDir 'agents'
$SkillDirs = Get-ChildItem -Path $SkillsSrc -Directory -Filter 'firefly-*'

function Get-InstalledSkillCount([string]$DestDir) {
  if (-not (Test-Path $DestDir)) { return 0 }
  $count = 0
  foreach ($s in $SkillDirs) {
    if (Test-Path (Join-Path $DestDir $s.Name)) { $count++ }
  }
  return $count
}

function Invoke-Doctor {
  $expected = $SkillDirs.Count
  Write-Host '=== Firefly Studio Skills Doctor (Windows) ==='
  Write-Host ''
  Write-Host 'Prerequisites (for Playwright MCP):'
  if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host "  [OK] node $(node --version)"
  } else {
    Write-Host '  [MISSING] node (install Node.js 18+ to use @playwright/mcp)'
  }
  if (Get-Command npx -ErrorAction SilentlyContinue) {
    Write-Host "  [OK] npx $(npx --version)"
  } else {
    Write-Host '  [MISSING] npx (bundled with Node.js / npm)'
  }

  $profileDir = Join-Path $env:USERPROFILE '.firefly-browser-profile'
  if (Test-Path $profileDir) {
    Write-Host "  [OK] Persistent browser profile exists: $profileDir"
  } else {
    Write-Host "  [INFO] No $profileDir yet (created automatically on first Playwright MCP run)"
  }

  Write-Host ''
  Write-Host 'Optional (local video/image + audio assembly):'
  if ((Get-Command ffmpeg -ErrorAction SilentlyContinue) -and (Get-Command ffprobe -ErrorAction SilentlyContinue)) {
    Write-Host "  [OK] $((ffmpeg -hide_banner -version 2>$null | Select-Object -First 1))"
    $encoders = (ffmpeg -hide_banner -encoders 2>$null) -join "`n"
    foreach ($enc in @('libx264', 'aac')) {
      if ($encoders -match "(?m)^ [A-Z.]{6} $enc ") {
        Write-Host "  [OK] encoder $enc"
      } else {
        Write-Host "  [MISSING] encoder $enc (basic assembly will fall back to the Firefly Timeline)"
      }
    }
  } else {
    Write-Host '  [INFO] ffmpeg/ffprobe not found; assembly uses the Firefly Timeline (install: winget install Gyan.FFmpeg)'
  }

  Write-Host ''
  Write-Host "Installed skills (expected $expected firefly-* skills):"
  $locations = @(
    @{ Label = 'Claude Code (user)';             Path = Join-Path $env:USERPROFILE '.claude\skills' },
    @{ Label = 'GitHub Copilot / Agents (user)'; Path = Join-Path $env:USERPROFILE '.agents\skills' },
    @{ Label = 'OpenAI Codex (user)';            Path = Join-Path $env:USERPROFILE '.codex\skills' },
    @{ Label = 'OpenCode (user)';                Path = Join-Path $env:USERPROFILE '.config\opencode\skills' },
    @{ Label = 'Cursor (user)';                  Path = Join-Path $env:USERPROFILE '.cursor\skills' },
    @{ Label = 'Claude Code (project)';          Path = '.\.claude\skills' },
    @{ Label = 'GitHub Copilot (project)';       Path = '.\.github\skills' },
    @{ Label = 'Universal Agents (project)';     Path = '.\.agents\skills' },
    @{ Label = 'OpenCode (project)';             Path = '.\.opencode\skills' },
    @{ Label = 'Cursor (project)';               Path = '.\.cursor\skills' }
  )

  foreach ($loc in $locations) {
    $count = Get-InstalledSkillCount $loc.Path
    if ($count -eq $expected) {
      Write-Host "  [INSTALLED] $($loc.Label): $count/$expected ($($loc.Path))"
    } elseif ($count -gt 0) {
      Write-Host "  [PARTIAL]   $($loc.Label): $count/$expected ($($loc.Path))"
    } else {
      Write-Host "  [not found] $($loc.Label): 0/$expected ($($loc.Path))"
    }
  }
}

function Install-SkillsDir([string]$Dest, [string]$Label) {
  if ($Uninstall) {
    foreach ($s in $SkillDirs) {
      $targetPath = Join-Path $Dest $s.Name
      if (Test-Path $targetPath) {
        Remove-Item -Recurse -Force $targetPath
        Write-Host "Removed ${Label}: $targetPath"
      }
    }
    return
  }

  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  foreach ($s in $SkillDirs) {
    $targetPath = Join-Path $Dest $s.Name
    if (Test-Path $targetPath) { Remove-Item -Recurse -Force $targetPath }
    Copy-Item -Recurse -Force $s.FullName $targetPath
  }
  Write-Host "Installed $($SkillDirs.Count) Firefly skills -> ${Label}: $Dest"
}

function Install-AgentFile([string]$Dest, [string]$Label) {
  $file = 'firefly-studio-operator.agent.md'
  $targetPath = Join-Path $Dest $file

  if ($Uninstall) {
    if (Test-Path $targetPath) {
      Remove-Item -Force $targetPath
      Write-Host "Removed agent ${Label}: $targetPath"
    }
    return
  }

  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  Copy-Item -Force (Join-Path $AgentsSrc $file) $targetPath
  Write-Host "Installed operator agent -> ${Label}: $targetPath"
}

function Invoke-Target([string]$Name) {
  switch ($Name) {
    'claude' {
      if ($Scope -eq 'project') {
        Install-SkillsDir '.\.claude\skills' 'Claude Code (project)'
        Install-AgentFile '.\.claude\agents' 'Claude Code (project)'
      } else {
        Install-SkillsDir (Join-Path $env:USERPROFILE '.claude\skills') 'Claude Code (user)'
        Install-AgentFile (Join-Path $env:USERPROFILE '.claude\agents') 'Claude Code (user)'
      }
    }
    'copilot' {
      if ($Scope -eq 'project') {
        Install-SkillsDir '.\.github\skills' 'GitHub Copilot (project)'
        Install-AgentFile '.\.github\agents' 'GitHub Copilot (project)'
      } else {
        Install-SkillsDir (Join-Path $env:USERPROFILE '.agents\skills') 'GitHub Copilot / Agents (user)'
      }
    }
    'codex' {
      if ($Scope -eq 'project') {
        Install-SkillsDir '.\.agents\skills' 'OpenAI Codex (project)'
      } else {
        Install-SkillsDir (Join-Path $env:USERPROFILE '.codex\skills') 'OpenAI Codex (user)'
      }
    }
    'opencode' {
      if ($Scope -eq 'project') {
        Install-SkillsDir '.\.opencode\skills' 'OpenCode (project)'
      } else {
        Install-SkillsDir (Join-Path $env:USERPROFILE '.config\opencode\skills') 'OpenCode (user)'
      }
    }
    'cursor' {
      if ($Scope -eq 'project') {
        Install-SkillsDir '.\.cursor\skills' 'Cursor (project)'
      } else {
        Install-SkillsDir (Join-Path $env:USERPROFILE '.cursor\skills') 'Cursor (user)'
      }
    }
    'agents' {
      if ($Scope -eq 'project') {
        Install-SkillsDir '.\.agents\skills' 'Universal Agents (project)'
      } else {
        Install-SkillsDir (Join-Path $env:USERPROFILE '.agents\skills') 'Universal Agents (user)'
      }
    }
    'all' {
      Invoke-Target 'claude'
      Invoke-Target 'copilot'
      Invoke-Target 'codex'
      Invoke-Target 'opencode'
      Invoke-Target 'cursor'
    }
  }
}

if ($Doctor) {
  Invoke-Doctor
  exit 0
}

Invoke-Target $Target
