# full.ps1
# Comprehensive Full System Scan

param([switch]$OutputJson)

$ErrorActionPreference = "SilentlyContinue"

Write-Host "[PROGRESS] Starting full system scan..."

# This combines all modules for a complete scan
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

$results = [PSCustomObject]@{
    timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    scanType = "Full"
    systemInfo = @{}
    security = @{}
    performance = @{}
    cleanup = @{}
    network = @{}
}

# 1. System Info
Write-Host "[PROGRESS] Gathering system information..."
$systemScript = Join-Path $scriptPath "get-system-info.ps1"
if (Test-Path $systemScript) {
    $systemJson = & $systemScript -OutputJson
    $results.systemInfo = $systemJson | ConvertFrom-Json
}

# 2. Security Scan
Write-Host "[PROGRESS] Running security scan..."
$securityScript = Join-Path $scriptPath "security.ps1"
if (Test-Path $securityScript) {
    $securityJson = & $securityScript -OutputJson
    $results.security = $securityJson | ConvertFrom-Json
}

# 3. Performance Analysis
Write-Host "[PROGRESS] Analyzing performance..."
$perfScript = Join-Path $scriptPath "performance.ps1"
if (Test-Path $perfScript) {
    $perfJson = & $perfScript -OutputJson
    $results.performance = $perfJson | ConvertFrom-Json
}

# 4. Cleanup Opportunities
Write-Host "[PROGRESS] Scanning for cleanup opportunities..."
$cleanupScript = Join-Path $scriptPath "cleanup.ps1"
if (Test-Path $cleanupScript) {
    $cleanupJson = & $cleanupScript -OutputJson
    $results.cleanup = $cleanupJson | ConvertFrom-Json
}

# 5. Network Audit
Write-Host "[PROGRESS] Auditing network..."
$networkScript = Join-Path $scriptPath "network.ps1"
if (Test-Path $networkScript) {
    $networkJson = & $networkScript -OutputJson
    $results.network = $networkJson | ConvertFrom-Json
}

Write-Host "[PROGRESS] Full scan complete!"

# Output JSON
$results | ConvertTo-Json -Depth 6
