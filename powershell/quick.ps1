# quick.ps1
# Quick System Scan Module

param([switch]$OutputJson)

$ErrorActionPreference = "SilentlyContinue"

Write-Host "[PROGRESS] Starting quick scan..."

$results = [PSCustomObject]@{
    timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    summary = @{}
    drives = @()
    issues = @()
}

# 1. Drive Information
Write-Host "[PROGRESS] Scanning drives..."

$drives = Get-Volume | Where-Object { $_.DriveLetter }

foreach ($drive in $drives) {
    $percentFree = if ($drive.Size -gt 0) { ($drive.SizeRemaining / $drive.Size) * 100 } else { 0 }
    
    $status = 'OK'
    if ($percentFree -lt 10) {
        $status = 'LOW_SPACE'
        $results.issues += "Drive $($drive.DriveLetter): Low disk space ($([math]::Round($percentFree, 1))% free)"
    }
    
    $results.drives += [PSCustomObject]@{
        letter = $drive.DriveLetter
        label = $drive.FileSystemLabel
        total = $drive.Size
        free = $drive.SizeRemaining
        used = $drive.Size - $drive.SizeRemaining
        status = $status
    }
}

# 2. Memory Status
Write-Host "[PROGRESS] Checking memory..."

$os = Get-CimInstance Win32_OperatingSystem
$memUsagePercent = (($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize) * 100

if ($memUsagePercent -gt 90) {
    $results.issues += "High memory usage: $([math]::Round($memUsagePercent, 1))%"
}

# 3. CPU Usage
Write-Host "[PROGRESS] Checking CPU..."

$cpuUsage = (Get-Counter '\Processor(_Total)\% Processor Time' -ErrorAction SilentlyContinue).CounterSamples.CookedValue

if ($cpuUsage -gt 80) {
    $results.issues += "High CPU usage: $([math]::Round($cpuUsage, 1))%"
}

# 4. Startup Items Count
$startupCount = (Get-CimInstance Win32_StartupCommand -ErrorAction SilentlyContinue | Measure-Object).Count

if ($startupCount -gt 15) {
    $results.issues += "High number of startup items: $startupCount"
}

# 5. Windows Update Status
Write-Host "[PROGRESS] Checking Windows Update..."

$updateSession = New-Object -ComObject Microsoft.Update.Session -ErrorAction SilentlyContinue
if ($updateSession) {
    $updateSearcher = $updateSession.CreateUpdateSearcher()
    $searchResult = $updateSearcher.Search("IsInstalled=0")
    $pendingUpdates = $searchResult.Updates.Count
    
    if ($pendingUpdates -gt 0) {
        $results.issues += "$pendingUpdates Windows updates available"
    }
}

# Summary
$results.summary = [PSCustomObject]@{
    totalDrives = $drives.Count
    totalIssues = $results.issues.Count
    memoryUsage = [math]::Round($memUsagePercent, 1)
    cpuUsage = [math]::Round($cpuUsage, 1)
    startupItems = $startupCount
}

Write-Host "[PROGRESS] Quick scan complete!"

# Output JSON
$results | ConvertTo-Json -Depth 5
