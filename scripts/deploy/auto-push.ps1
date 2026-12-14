param(
  [string]$Message = "chore: update nodechoice.blog content and build"
)

$ErrorActionPreference = "Stop"

# 禁用所有交互式凭据弹窗，确保推送绝对不会被卡住
$env:GIT_TERMINAL_PROMPT = "0"
$env:GCM_INTERACTIVE = "never"

if (-not (Test-Path ".git")) {
  Write-Error "当前目录尚未初始化 Git 仓库。"
  exit 1
}

git add -A
$status = git status --porcelain
if (-not $status) {
  Write-Host "[auto-push] 工作区无变更，跳过提交。"
} else {
  git commit -m $Message
  if ($LASTEXITCODE -ne 0) {
    Write-Error "[auto-push] git commit 失败。"
    exit $LASTEXITCODE
  }
}

Write-Host "[auto-push] 正在非阻塞推送至 origin main..."
git -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=20 push -u origin main
if ($LASTEXITCODE -ne 0) {
  Write-Error "[auto-push] 推送失败（退出码 $LASTEXITCODE）。请检查网络或 GitHub 凭据状态。"
  exit $LASTEXITCODE
}

Write-Host "[auto-push] 推送成功！"
