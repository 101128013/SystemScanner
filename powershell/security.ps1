# security.ps1
# Security & Privacy Scanner Module

param([switch]$OutputJson)

$ErrorActionPreference = "SilentlyContinue"

Write-Host "[PROGRESS] Starting security scan..."

$results = [PSCustomObject]@{
    timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    exposedCredentials = @()
    browserData = @()
    usbDevices = @()
    networkShares = @()
}

# 1. Scan for Exposed Credentials
Write-Host "[PROGRESS] Scanning for exposed credentials..."

$credentialPatterns = @{
    'API_KEY' = 'api[_-]?key\s*[=:]\s*[''"]?([a-zA-Z0-9_-]{20,})'
    'PASSWORD' = 'password\s*[=:]\s*[''"]([^''"]+)[''"]'
    'AWS_KEY' = 'AKIA[0-9A-Z]{16}'
    'PRIVATE_KEY' = '-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----'
}

$searchPaths = @(
    "$env:USERPROFILE\Documents",
    "$env:USERPROFILE\Desktop",
    "$env:USERPROFILE\.ssh"
)

foreach ($path in $searchPaths) {
    if (Test-Path $path) {
        $files = Get-ChildItem -Path $path -Include *.txt,*.config,*.json,*.env,*.yml,*.yaml -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 100
        
        foreach ($file in $files) {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            if ($content) {
                foreach ($type in $credentialPatterns.Keys) {
                    if ($content -match $credentialPatterns[$type]) {
                        $results.exposedCredentials += [PSCustomObject]@{
                            file = $file.FullName
                            type = $type
                            severity = 'high'
                        }
                        break
                    }
                }
            }
        }
    }
}

# 2. Browser Data Analysis
Write-Host "[PROGRESS] Analyzing browser data..."

$browsers = @{
    'Chrome' = "$env:LOCALAPPDATA\Google\Chrome\User Data\Default"
    'Edge' = "$env:LOCALAPPDATA\Microsoft\Edge\User Data\Default"
    'Firefox' = "$env:APPDATA\Mozilla\Firefox\Profiles"
}

foreach ($browser in $browsers.Keys) {
    $path = $browsers[$browser]
    if (Test-Path $path) {
        # Check for Login Data (passwords)
        $loginData = Join-Path $path "Login Data"
        $cookies = Join-Path $path "Cookies"
        $history = Join-Path $path "History"
        
        $passwordCount = if (Test-Path $loginData) { (Get-Item $loginData).Length / 1KB } else { 0 }
        $cookieCount = if (Test-Path $cookies) { (Get-Item $cookies).Length / 1KB } else { 0 }
        $historyCount = if (Test-Path $history) { (Get-Item $history).Length / 1KB } else { 0 }
        
        $results.browserData += [PSCustomObject]@{
            browser = $browser
            passwords = [math]::Round($passwordCount, 0)
            cookies = [math]::Round($cookieCount, 0)
            history = [math]::Round($historyCount, 0)
        }
    }
}

# 3. USB Device History
Write-Host "[PROGRESS] Scanning USB device history..."

$usbReg = "HKLM:\SYSTEM\CurrentControlSet\Enum\USBSTOR"
if (Test-Path $usbReg) {
    $devices = Get-ChildItem $usbReg -ErrorAction SilentlyContinue
    
    foreach ($device in $devices | Select-Object -First 20) {
        $props = Get-ItemProperty $device.PSPath -ErrorAction SilentlyContinue
        if ($props) {
            $results.usbDevices += [PSCustomObject]@{
                name = $device.PSChildName
                lastConnected = if ($props.LastWriteTime) { $props.LastWriteTime } else { "Unknown" }
                serialNumber = if ($props.SerialNumber) { $props.SerialNumber } else { "N/A" }
            }
        }
    }
}

# 4. Network Shares
Write-Host "[PROGRESS] Enumerating network shares..."

$shares = Get-SmbShare -ErrorAction SilentlyContinue | Where-Object { $_.ShareType -ne 'Admin' }
foreach ($share in $shares) {
    $results.networkShares += [PSCustomObject]@{
        path = $share.Path
        type = $share.ShareType
        name = $share.Name
    }
}

# 5. Windows Defender Status
Write-Host "[PROGRESS] Checking Windows Defender status..."

$defender = Get-MpComputerStatus -ErrorAction SilentlyContinue
if ($defender) {
    $results | Add-Member -NotePropertyName 'defenderStatus' -NotePropertyValue ([PSCustomObject]@{
        antivirusEnabled = $defender.AntivirusEnabled
        lastQuickScan = $defender.QuickScanEndTime
        lastFullScan = $defender.FullScanEndTime
        threatCount = (Get-MpThreat -ErrorAction SilentlyContinue | Measure-Object).Count
    })
}

Write-Host "[PROGRESS] Security scan complete!"

# Output JSON
$results | ConvertTo-Json -Depth 5
