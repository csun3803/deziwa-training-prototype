# 一键启动仿真培训原型并打开浏览器
$ErrorActionPreference = "Stop"
$Port = 5175
$Root = $PSScriptRoot

# 清理占用端口的旧 Python http.server
Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

Set-Location $Root
$proc = Start-Process -FilePath "python" -ArgumentList "-m","http.server",$Port -WorkingDirectory $Root -PassThru -WindowStyle Minimized

Start-Sleep -Seconds 1
$url = "http://127.0.0.1:$Port/index.html#/login"
try {
  Invoke-WebRequest -Uri "http://127.0.0.1:$Port/index.html" -UseBasicParsing -TimeoutSec 5 | Out-Null
} catch {
  Write-Host "服务启动失败，请确认已安装 Python。" -ForegroundColor Red
  exit 1
}

Start-Process $url
Write-Host "已启动 PID $($proc.Id)，浏览器打开：$url"
Write-Host "演示账号 gang / 1234  |  关闭方式：关闭最小化终端或结束该 Python 进程"
