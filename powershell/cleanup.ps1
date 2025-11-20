# cleanup.ps1
# Smart Cleanup Engine Module

param([switch]$OutputJson)

$ErrorActionPreference = "SilentlyContinue"

Write-Host "[PROGRESS] Starting cleanup scan..."

$results = [PSCustomObject]@{
    timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    tempFiles = @()
    duplicates = @()
    browserCache = @()
    systemCache = @()
    reclaimableSpace = 0
}

# 1. Temporary Files
Write-Host "[PROGRESS] Scanning temporary files..."

$tempFolders = @(
    $env:TEMP,
    "C:\Windows\Temp",
    "$env:LOCALAPPDATA\Temp"
)

foreach ($folder in $tempFolders) {
    if (Test-Path $folder) {
        $files = Get-ChildItem -Path $folder -File -Recurse -Force -ErrorAction SilentlyContinue | Select-Object -First 1000
        if ($files) {
            $totalSize = ($files | Measure-Object -Property Length -Sum).Sum
            
            $results.tempFiles += [PSCustomObject]@{
                location = $folder
                count = $files.Count
                size = $totalSize
            }
            
            $results.reclaimableSpace += $totalSize
        }
    }
}

# 2. Browser Cache
Write-Host "[PROGRESS] Scanning browser cache..."

$browserCaches = @{
    'Chrome' = "$env:LOCALAPPDATA\Google\Chrome\User Data\Default\Cache"
    'Edge' = "$env:LOCALAPPDATA\Microsoft\Edge\User Data\Default\Cache"
    'Firefox' = "$env:LOCALAPPDATA\Mozilla\Firefox\Profiles"
}

foreach ($browser in $browserCaches.Keys) {
    $path = $browserCaches[$browser]
    if (Test-Path $path) {
        $cacheSize = (Get-ChildItem $path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
        
        $results.browserCache += [PSCustomObject]@{
            browser = $browser
            size = $cacheSize
            path = $path
        }
        
        $results.reclaimableSpace += $cacheSize
    }
}

# 3. Windows Update Cache
Write-Host "[PROGRESS] Checking Windows Update cache..."

$windowsUpdateCache = "C:\Windows\SoftwareDistribution\Download"
if (Test-Path $windowsUpdateCache) {
    $updateSize = (Get-ChildItem $windowsUpdateCache -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    
    $results.systemCache += [PSCustomObject]@{
        type = "Windows Update"
        size = $updateSize
        path = $windowsUpdateCache
    }
    
    $results.reclaimableSpace += $updateSize
}

# 4. Recycle Bin
Write-Host "[PROGRESS] Checking Recycle Bin..."

$recycleBin = (New-Object -ComObject Shell.Application).NameSpace(0x0a)
if ($recycleBin) {
    $binSize = 0
    foreach ($item in $recycleBin.Items()) {
        $binSize += $item.Size
    }
    
    $results.systemCache += [PSCustomObject]@{
        type = "Recycle Bin"
        size = $binSize
        items = $recycleBin.Items().Count
    }
    
    $results.reclaimableSpace += $binSize
}

# 5. Thumbnail Cache
Write-Host "[PROGRESS] Checking thumbnail cache..."

$thumbCache = "$env:LOCALAPPDATA\Microsoft\Windows\Explorer"
if (Test-Path $thumbCache) {
    $thumbSize = (Get-ChildItem $thumbCache -Filter "thumbcache_*.db" -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    
    $results.systemCache += [PSCustomObject]@{
        type = "Thumbnail Cache"
        size = $thumbSize
        path = $thumbCache
    }
    
    $results.reclaimableSpace += $thumbSize
}

# 6. Log Files
Write-Host "[PROGRESS] Scanning log files..."

$logPaths = @("C:\Windows\Logs", "C:\Windows\System32\LogFiles")
$totalLogSize = 0

foreach ($logPath in $logPaths) {
    if (Test-Path $logPath) {
        $logSize = (Get-ChildItem $logPath -Include *.log,*.txt -Recurse -File -ErrorAction SilentlyContinue | 
                    Where-Object { $_.LastWriteTime -lt (Get-Date).AddMonths(-3) } | 
                    Measure-Object -Property Length -Sum).Sum
        $totalLogSize += $logSize
    }
}

if ($totalLogSize -gt 0) {
    $results.systemCache += [PSCustomObject]@{
        type = "Old Log Files"
        size = $totalLogSize
    }
    
    $results.reclaimableSpace += $totalLogSize
}

# 7. Node Modules (Developer cleanup)
Write-Host "[PROGRESS] Scanning for node_modules..."

$drives = Get-PSDrive -PSProvider FileSystem | Where-Object { $_.Root -match '^[A-Z]:\\$' }
$nodeModulesSize = 0

foreach ($drive in $drives) {
    $nodeModules = Get-ChildItem -Path $drive.Root -Filter "node_modules" -Directory -Recurse -Depth 3 -ErrorAction SilentlyContinue | Select-Object -First 10
    
    foreach ($nm in $nodeModules) {
        $nmSize = (Get-ChildItem $nm.FullName -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
        $nodeModulesSize += $nmSize
    }
}

if ($nodeModulesSize -gt 0) {
    $results | Add-Member -NotePropertyName 'developerCache' -NotePropertyValue ([PSCustomObject]@{
        type = "node_modules"
        size = $nodeModulesSize
    })
    
    $results.reclaimableSpace += $nodeModulesSize
}

# 8. Duplicate Files (Limited scan in user folders)
Write-Host "[PROGRESS] Scanning for duplicate files..."

$dupSearchPaths = @(
    "$env:USERPROFILE\Documents",
    "$env:USERPROFILE\Pictures",
    "$env:USERPROFILE\Downloads"
)

$allFiles = @()
foreach ($path in $dupSearchPaths) {
    if (Test-Path $path) {
        $allFiles += Get-ChildItem -Path $path -File -Recurse -ErrorAction SilentlyContinue | 
                     Where-Object { $_.Length -gt 1MB } | 
                     Select-Object Name, Length, FullName
    }
}

$grouped = $allFiles | Group-Object -Property Name, Length | Where-Object { $_.Count -gt 1 }

foreach ($group in $grouped) {
    # Simple check based on name and size. For production, hash check is better but slower.
    $files = $group.Group | Select-Object FullName, Length
    $results.duplicates += [PSCustomObject]@{
        name = $group.Values[0]
        size = $group.Values[1]
        count = $files.Count
        files = $files.FullName
    }
    # Add size of duplicates (minus one original) to reclaimable
    $results.reclaimableSpace += ($group.Values[1] * ($files.Count - 1))
}

Write-Host "[PROGRESS] Cleanup scan complete!"

# Output JSON
$results | ConvertTo-Json -Depth 5
