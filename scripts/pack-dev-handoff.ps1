# 外发开发交付包：文档 + web 原型 + 可选 20261204 快照
# 用法: .\scripts\pack-dev-handoff.ps1 [-OutDir <path>] [-IncludeSnapshot] [-SnapshotSource <path>]

param(
    [string] $OutDir = "",
    [switch] $IncludeSnapshot,
    [switch] $NoSnapshot,
    [string] $SnapshotSource = "D:\My\dsy\dzw-px-source-20261204-1722"
)

# 默认：本机存在旧快照则一并打入（可用 -NoSnapshot 关闭）
if (-not $PSBoundParameters.ContainsKey("IncludeSnapshot") -and -not $NoSnapshot) {
    if (Test-Path $SnapshotSource) { $IncludeSnapshot = $true }
}

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Stamp = Get-Date -Format "yyyyMMdd"
if ([string]::IsNullOrWhiteSpace($OutDir)) {
    $OutDir = Join-Path (Split-Path $RepoRoot -Parent) "dzw-px-dev-handoff-$Stamp"
}
$OutDir = [System.IO.Path]::GetFullPath($OutDir)

function Copy-TreeFiltered {
    param(
        [string] $Source,
        [string] $Dest,
        [string[]] $ExcludeDirNames = @("node_modules", "dist", ".git", "__pycache__", ".vite")
    )
    if (-not (Test-Path $Source)) {
        Write-Warning "Skip missing: $Source"
        return
    }
    New-Item -ItemType Directory -Force -Path $Dest | Out-Null
    Get-ChildItem -LiteralPath $Source -Force | ForEach-Object {
        if ($ExcludeDirNames -contains $_.Name) { return }
        $target = Join-Path $Dest $_.Name
        if ($_.PSIsContainer) {
            Copy-TreeFiltered -Source $_.FullName -Dest $target -ExcludeDirNames $ExcludeDirNames
        } else {
            Copy-Item -LiteralPath $_.FullName -Destination $target -Force
        }
    }
}

if (Test-Path $OutDir) {
    Write-Host "Removing existing output: $OutDir"
    Remove-Item -LiteralPath $OutDir -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

Write-Host "Output: $OutDir"

# Web prototype
Copy-TreeFiltered -Source (Join-Path $RepoRoot "web") -Dest (Join-Path $OutDir "web")

# Docs (full tree; excludes __pycache__ via filter)
Copy-TreeFiltered -Source (Join-Path $RepoRoot "docs") -Dest (Join-Path $OutDir "docs")

# Root markers
foreach ($f in @("README.md", "AGENTS.md")) {
    $p = Join-Path $RepoRoot $f
    if (Test-Path $p) { Copy-Item -LiteralPath $p -Destination (Join-Path $OutDir $f) -Force }
}

# Cursor rules + course skills only
$cursorOut = Join-Path $OutDir ".cursor"
New-Item -ItemType Directory -Force -Path (Join-Path $cursorOut "rules") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $cursorOut "skills") | Out-Null
$ruleDir = Join-Path $RepoRoot ".cursor\rules"
if (Test-Path $ruleDir) {
    Get-ChildItem $ruleDir -Filter "*.mdc" | ForEach-Object {
        Copy-Item $_.FullName (Join-Path $cursorOut "rules\$($_.Name)") -Force
    }
}
foreach ($skill in @("sop-course-script", "sop-course-web-publish")) {
    $src = Join-Path $RepoRoot ".cursor\skills\$skill"
    if (Test-Path $src) {
        Copy-TreeFiltered -Source $src -Dest (Join-Path $cursorOut "skills\$skill")
    }
}

# Optional snapshot
$snapIncluded = $false
if ($IncludeSnapshot -and (Test-Path $SnapshotSource)) {
    $snapDest = Join-Path $OutDir "reference\snapshot-20261204"
    Write-Host "Including snapshot from $SnapshotSource"
    Copy-TreeFiltered -Source $SnapshotSource -Dest $snapDest -ExcludeDirNames @("node_modules", "dist", ".git", "__pycache__")
    $snapIncluded = $true
} elseif ($IncludeSnapshot) {
    Write-Warning "Snapshot not found at $SnapshotSource — skipped. Copy manually or fix -SnapshotSource."
}

# Entry README for external dev
$readme = @"
# 迪兹瓦仿真培训 · 外发开发包

打包日期：$Stamp  
来源仓库：dzw-px（孪生三维仿真培训原型 + 产品设计文档）

## 启动原型（必做）

``````powershell
cd web
npm install
npm run dev
``````

- 学员：<http://127.0.0.1:5176/login>（gang / 1234）  
- 管理：<http://127.0.0.1:5176/admin/login>（admin / 1234）

## 文档阅读顺序

1. ``docs/外发开发交付清单.md`` — 本包内容与范围  
2. ``docs/原型对照_相对20261204快照.md`` — **相对 2026-12-04 旧原型的变更**（挂课、交互）  
3. ``docs/产品设计_仿真培训/00_README.md`` — 本期产品验收范围  
4. ``AGENTS.md`` — 课程真源路径、``validate_all`` 命令  

旧版对照快照：$(if ($snapIncluded) { "``reference/snapshot-20261204/``" } else { "未打入本包；以《原型对照》为准" })

## 目录说明

| 路径 | 用途 |
|:---|:---|
| ``web/`` | 现行 React 原型（学员 / 管理 / 三维实训） |
| ``docs/产品设计_仿真培训/`` | PRD、逻辑模型、验收标准 |
| ``docs/旋回破碎机*/`` | 各课 entity、脚本、人读 md/xlsx |
| ``docs/runtime-config-gap.md`` | 仍未完全课包驱动的代码点 |
| ``.cursor/skills/sop-course-*`` | 挂课与脚本管线说明 |

## 校验（改操作链后）

``````powershell
cd ..
python docs\validate_all.py
``````

（在交付包根目录执行；需本机 Python 3。）

## 注意

- 原型含考试、培训计划等页面，**本期产品不验收**；以产品设计 ``00_README`` 为准。  
- 视觉 Token 已复制在 ``web/public/css/``，无需单独拉取 dzw-aq 仓库。  
"@
Set-Content -LiteralPath (Join-Path $OutDir "外发开发_README.md") -Value $readme -Encoding utf8

Write-Host "Done. Zip this folder and send to developers:"
Write-Host $OutDir