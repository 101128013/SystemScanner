# scan_system.ps1
# ADVANCED SYSTEM SCANNER - HIGH PERFORMANCE EDITION

$LogFile = "$PSScriptRoot\SystemScanReport.txt"
$StateFile = "$PSScriptRoot\SystemScanState.json"
$CleanupPlanFile = "$PSScriptRoot\CleanupPlan.ps1"
$ErrorActionPreference = "SilentlyContinue"

# --- Helper Functions ---

function Log-Message {
    param([string]$Message)
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $Line = "[$Timestamp] $Message"
    Write-Host $Line -ForegroundColor Cyan
    Add-Content -Path $LogFile -Value $Line
}

function Log-Warning {
    param([string]$Message)
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $Line = "[$Timestamp] [WARNING] $Message"
    Write-Host $Line -ForegroundColor Yellow
    Add-Content -Path $LogFile -Value $Line
}

function Update-Title {
    param([string]$Text)
    $host.ui.RawUI.WindowTitle = "System Scanner (High Perf) - $Text"
}

function Get-SystemSpecs {
    Log-Message "`n=== SYSTEM SPECIFICATIONS ==="
    try {
        $cpu = Get-CimInstance Win32_Processor | Select-Object -First 1 Name, NumberOfCores, NumberOfLogicalProcessors
        $ram = Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum
        $gpu = Get-CimInstance Win32_VideoController | Select-Object -First 1 Name, DriverVersion
        
        $ramGB = [math]::Round($ram.Sum / 1GB, 2)
        
        Log-Message "CPU: $($cpu.Name) ($($cpu.NumberOfCores) Cores, $($cpu.NumberOfLogicalProcessors) Threads)"
        Log-Message "RAM: $ramGB GB Detected (High Memory Mode Enabled)"
        Log-Message "GPU: $($gpu.Name)"
        
        return $cpu.NumberOfLogicalProcessors
    } catch {
        Log-Warning "Could not retrieve full specs. Continuing..."
        return 4 # Default threads
    }
}

function Get-AgeBucket {
    param([datetime]$Date)
    $now = Get-Date
    $ageDays = (New-TimeSpan -Start $Date -End $now).Days
    if ($ageDays -lt 30) { return '0-30d' }
    elseif ($ageDays -lt 180) { return '30-180d' }
    elseif ($ageDays -lt 365) { return '180-365d' }
    else { return '>365d' }
}

# --- Parallel Hashing Helper (Compatible with PS 5.1 & 7) ---
function Get-FileHashParallel {
    param($FileList, $ThreadCount)
    
    $ScriptBlock = {
        param($path)
        try {
            $h = Get-FileHash -Path $path -Algorithm MD5 -ErrorAction SilentlyContinue
            if ($h) { return [PSCustomObject]@{ Path = $path; Hash = $h.Hash; Size = (Get-Item $path).Length } }
        } catch {}
    }

    $RunspacePool = [runspacefactory]::CreateRunspacePool(1, $ThreadCount)
    $RunspacePool.Open()
    $Jobs = @()

    foreach ($file in $FileList) {
        $PowerShell = [powershell]::Create()
        $PowerShell.RunspacePool = $RunspacePool
        $PowerShell.AddScript($ScriptBlock).AddArgument($file.FullName) | Out-Null
        
        $Jobs += [PSCustomObject]@{
            Pipe = $PowerShell
            Result = $PowerShell.BeginInvoke()
        }
    }

    $Results = @()
    $Total = $Jobs.Count
    $Done = 0
    
    foreach ($Job in $Jobs) {
        $Done++
        if ($Done % 100 -eq 0) { 
            [Console]::Write("`rHashing Progress: $Done / $Total") 
        }
        $Results += $Job.Pipe.EndInvoke($Job.Result)
        $Job.Pipe.Dispose()
    }
    [Console]::Write("`rHashing Progress: Complete!      `n")
    
    $RunspacePool.Close()
    $RunspacePool.Dispose()
    
    return $Results
}

# --- Main Execution ---

Clear-Host
Update-Title "Initializing..."
"System Scan Report - Started at $(Get-Date)" | Out-File -FilePath $LogFile -Encoding UTF8
Log-Message "Starting ADVANCED system scan..."

$threads = Get-SystemSpecs
Log-Message "Optimization: Using $threads threads for parallel processing."

# 1. Scan Partitions
Update-Title "Scanning Partitions..."
Log-Message "`n=== PARTITION AND DRIVE ANALYSIS ==="
try {
    $volumes = Get-Volume -ErrorAction Stop
    foreach ($vol in $volumes) {
        $status = "OK"
        if ($vol.Size -gt 0) {
            $percentFree = ($vol.SizeRemaining / $vol.Size) * 100
            if ($percentFree -eq 100) { $status = "POTENTIALLY UNUSED (100% Free)" }
            elseif ($percentFree -lt 5) { $status = "LOW DISK SPACE" }
        } elseif ($vol.Size -eq 0 -and $vol.FileSystem -eq $null) {
             $status = "EMPTY/UNFORMATTED"
        }
        
        $sizeGB = if ($vol.Size) { [math]::Round($vol.Size/1GB, 2) } else { 0 }
        $freeGB = if ($vol.SizeRemaining) { [math]::Round($vol.SizeRemaining/1GB, 2) } else { 0 }
        
        $info = "Drive: $($vol.DriveLetter) | Label: $($vol.FileSystemLabel) | Size: $sizeGB GB | Free: $freeGB GB | Status: $status"
        Log-Message $info
    }
} catch {
    Log-Warning "Get-Volume failed. Falling back to Get-PSDrive."
    $drives = Get-PSDrive -PSProvider FileSystem
    foreach ($d in $drives) {
        $sizeGB = [math]::Round($d.Used/1GB + $d.Free/1GB, 2)
        $freeGB = [math]::Round($d.Free/1GB, 2)
        Log-Message "Drive: $($d.Name) | Size: $sizeGB GB | Free: $freeGB GB"
    }
}

# 2. Scan for Temp Files
Update-Title "Scanning Temp Files..."
Log-Message "`n=== TEMPORARY FILES LOCATIONS ==="
$tempFolders = @($env:TEMP, "C:\Windows\Temp")
foreach ($folder in $tempFolders) {
    if (Test-Path $folder) {
        Log-Message "Scanning temp folder: $folder"
        $files = Get-ChildItem -Path $folder -Recurse -File -Force -ErrorAction SilentlyContinue
        if ($files) {
            $size = ($files | Measure-Object -Property Length -Sum).Sum / 1MB
            Log-Message "  -> File Count: $($files.Count) | Total Size: $([math]::Round($size, 2)) MB"
            Log-Message "  -> Location: $folder"
        } else {
            Log-Message "  -> Empty or Inaccessible"
        }
    }
}

# 3. Scan Startup Items
Update-Title "Scanning Startup Items..."
Log-Message "`n=== STARTUP PROGRAMS ==="
try {
    $startup = Get-CimInstance Win32_StartupCommand | Select-Object Name, Command, Location, User
    foreach ($item in $startup) {
        Log-Message "  -> [$($item.Name)] ($($item.User))"
        Log-Message "     Command: $($item.Command)"
    }
} catch {
    Log-Warning "Could not retrieve startup items."
}

# 4. Installed Software Inventory
Update-Title "Scanning Installed Software..."
Log-Message "`n=== INSTALLED SOFTWARE INVENTORY ==="
$uninstallKeys = @(
    "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall",
    "HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall",
    "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall"
)

$installedApps = @()
foreach ($key in $uninstallKeys) {
    if (Test-Path $key) {
        $entries = Get-ChildItem $key -ErrorAction SilentlyContinue
        foreach ($entry in $entries) {
            $props = Get-ItemProperty $entry.PSPath
            if ($props.DisplayName) {
                $installedApps += [PSCustomObject]@{
                    Name = $props.DisplayName
                    Version = $props.DisplayVersion
                    Publisher = $props.Publisher
                }
            }
        }
    }
}
$uniqueApps = $installedApps | Sort-Object Name -Unique
foreach ($app in $uniqueApps) {
    $ver = if ($app.Version) { " (v$($app.Version))" } else { "" }
    $pub = if ($app.Publisher) { " - $($app.Publisher)" } else { "" }
    Log-Message "  -> $($app.Name)$ver$pub"
}

# 5. Event Log Error Summary (Last 24h)
Update-Title "Scanning Event Logs..."
Log-Message "`n=== SYSTEM ERRORS (LAST 24 HOURS) ==="
try {
    $errors = Get-WinEvent -FilterHashtable @{
        LogName = 'System', 'Application'
        Level = 1, 2 # Critical, Error
        StartTime = (Get-Date).AddHours(-24)
    } -ErrorAction SilentlyContinue
    
    if ($errors) {
        $groupedErrors = $errors | Group-Object ProviderName
        foreach ($group in $groupedErrors) {
            Log-Message "  -> Source: $($group.Name) | Count: $($group.Count)"
            # Show last error message from this source
            $lastMsg = $group.Group[0].Message -replace "`n", " " -replace "`r", ""
            if ($lastMsg.Length -gt 100) { $lastMsg = $lastMsg.Substring(0, 97) + "..." }
            Log-Message "     Last Error: $lastMsg"
        }
    } else {
        Log-Message "  -> No critical errors found in the last 24 hours."
    }
} catch {
    Log-Warning "Could not query Event Logs (Run as Admin required for full access)."
}

# 6. Scan for Duplicates and Empty Folders + Advanced Analysis
$DriveSummaries = @()
$LargeStaleCandidates = @()
$DuplicateSets = @()
$AgeTypeStats = @()

$drives = Get-PSDrive -PSProvider FileSystem
foreach ($drive in $drives) {
    $root = $drive.Root
    
    Update-Title "Scanning Drive $root - Gathering Files..."
    Log-Message "`n=== SCANNING DRIVE $root ==="
    Log-Message "Gathering file list for $root (High Memory Mode)..."
    
    # High Memory Optimization: Load everything into a List
    $fileList = New-Object System.Collections.Generic.List[System.IO.FileInfo]
    $folderList = New-Object System.Collections.Generic.List[System.IO.DirectoryInfo]
    
    # Fast Enumeration
    try {
        $items = Get-ChildItem -Path $root -Recurse -Force -ErrorAction SilentlyContinue
        foreach ($item in $items) {
            if ($item.PSIsContainer) { $folderList.Add($item) }
            else { $fileList.Add($item) }
        }
    } catch {
        Log-Warning "Error accessing some files on $root"
    }
    
    if ($fileList.Count -eq 0) {
        Log-Warning "No files found on $root."
        continue
    }

    $totalBytes = ($fileList | Measure-Object Length -Sum).Sum
    $driveSummary = [PSCustomObject]@{
        Root       = $root
        FileCount  = $fileList.Count
        FolderCount = $folderList.Count
        TotalBytes = $totalBytes
        Timestamp  = (Get-Date)
    }

    Log-Message "Found $($fileList.Count) files and $($folderList.Count) folders."

    # Age/Type heatmap per drive (Top 10 by size)
    Update-Title "Scanning Drive $root - Age/Type Heatmap..."
    $heatData = $fileList | ForEach-Object {
        $ext = $_.Extension
        if ([string]::IsNullOrWhiteSpace($ext)) { $ext = '<none>' }
        [PSCustomObject]@{
            Extension = $ext.ToLowerInvariant()
            AgeBucket = Get-AgeBucket -Date $_.LastWriteTime
            Bytes     = $_.Length
        }
    }

    $ageTypeGroups = $heatData | Group-Object Extension, AgeBucket
    $AgeTypeStats += $ageTypeGroups | ForEach-Object {
        [PSCustomObject]@{
            Drive     = $root
            Extension = $_.Group[0].Extension
            AgeBucket = $_.Group[0].AgeBucket
            TotalMB   = [math]::Round(($_.Group | Measure-Object Bytes -Sum).Sum / 1MB, 2)
        }
    }

    Log-Message "--- Age/Type Disk Usage Heatmap for $root (Top 10 by size) ---"
    $topHeat = $AgeTypeStats | Where-Object { $_.Drive -eq $root } |
        Sort-Object TotalMB -Descending | Select-Object -First 10
    foreach ($h in $topHeat) {
        Log-Message "  [$($h.AgeBucket)] $($h.Extension) -> $($h.TotalMB) MB"
    }

    # Top 20 Largest Files
    Update-Title "Scanning Drive $root - Analyzing Large Files..."
    Log-Message "--- Top 20 Largest Files on $root ---"
    $largeFiles = $fileList | Sort-Object Length -Descending | Select-Object -First 20
    foreach ($file in $largeFiles) {
        $sizeGB = [math]::Round($file.Length / 1GB, 2)
        if ($sizeGB -lt 1) {
            $sizeMB = [math]::Round($file.Length / 1MB, 2)
            Log-Message "  [$sizeMB MB] $($file.FullName)"
        } else {
            Log-Message "  [$sizeGB GB] $($file.FullName)"
        }
    }

    # Stale File Finder (> 1 Year)
    Update-Title "Scanning Drive $root - Analyzing Stale Files..."
    Log-Message "--- Top 20 Largest Stale Files (Not modified in > 1 year) on $root ---"
    $cutoffDate = (Get-Date).AddYears(-1)
    $staleFiles = $fileList | Where-Object { $_.LastWriteTime -lt $cutoffDate } | Sort-Object Length -Descending | Select-Object -First 20
    
    if ($staleFiles) {
        foreach ($file in $staleFiles) {
            $sizeMB = [math]::Round($file.Length / 1MB, 2)
            $days = (New-TimeSpan -Start $file.LastWriteTime -End (Get-Date)).Days
            Log-Message "  [$sizeMB MB] $($file.FullName) (Age: $days days)"

            # capture for cleanup/archive planning
            $LargeStaleCandidates += [PSCustomObject]@{
                Path  = $file.FullName
                Bytes = $file.Length
                Days  = $days
                Drive = $root
            }
        }
    } else {
        Log-Message "  No stale files found."
    }

    # Check Empty Folders
    Update-Title "Scanning Drive $root - Checking Empty Folders..."
    Log-Message "--- Empty Folders in $root ---"
    $emptyCount = 0
    foreach ($folder in $folderList) {
        try {
            if ((Get-ChildItem -Path $folder.FullName -Force -ErrorAction SilentlyContinue | Measure-Object).Count -eq 0) {
                Log-Message "Empty Folder: $($folder.FullName)"
                $emptyCount++
            }
        } catch {}
    }
    if ($emptyCount -eq 0) { Log-Message "No empty folders found." }

    # Check Duplicates
    Update-Title "Scanning Drive $root - Analyzing Duplicates..."
    Log-Message "--- Duplicate Files in $root ---"
    
    Log-Message "Grouping files by size (In-Memory)..."
    
    # Group by Size first (Fastest)
    $potentialDupes = $fileList | Group-Object Length | Where-Object { $_.Count -gt 1 -and $_.Name -ne "0" }
    
    if (-not $potentialDupes) {
        Log-Message "No files with matching sizes found."
        $DriveSummaries += $driveSummary
        continue
    }

    # Flatten the list of files that need hashing
    $filesToHash = New-Object System.Collections.Generic.List[System.IO.FileInfo]
    foreach ($group in $potentialDupes) {
        foreach ($file in $group.Group) {
            $filesToHash.Add($file)
        }
    }

    Log-Message "Hashing $($filesToHash.Count) candidate files using $threads parallel threads..."
    Update-Title "Scanning Drive $root - Hashing $($filesToHash.Count) files..."
    
    # PARALLEL HASHING
    $hashedFiles = Get-FileHashParallel -FileList $filesToHash -ThreadCount $threads
    
    # Group by Hash
    $confirmedDupes = $hashedFiles | Group-Object Hash | Where-Object { $_.Count -gt 1 }
    
    if ($confirmedDupes) {
        foreach ($d in $confirmedDupes) {
            $sizeBytes = $d.Group[0].Size
            $sizeMB = [math]::Round($sizeBytes / 1MB, 2)
            Log-Message "`nDuplicate Set (Hash: $($d.Name), Size: $sizeMB MB):"
            $filePaths = @()
            foreach ($f in $d.Group) {
                Log-Message "  - $($f.Path)"
                $filePaths += $f.Path
            }
            $DuplicateSets += [PSCustomObject]@{
                Drive  = $root
                Hash   = $d.Name
                Bytes  = $sizeBytes
                Paths  = $filePaths
            }
        }
    } else {
        Log-Message "No duplicates found after hashing."
    }

    $DriveSummaries += $driveSummary
}

Log-Message "`n=== SCAN SUMMARY & CHANGE ANALYSIS ==="

$currentState = [PSCustomObject]@{
    Timestamp  = (Get-Date)
    Drives     = $DriveSummaries
    LargeStale = $LargeStaleCandidates
    Duplicates = $DuplicateSets
    AgeType    = $AgeTypeStats
}

if (Test-Path $StateFile) {
    try {
        $prevJson = Get-Content -Path $StateFile -Raw -ErrorAction Stop
        $prevState = $prevJson | ConvertFrom-Json

        Log-Message "Comparing with previous scan from $($prevState.Timestamp)..."

        foreach ($curr in $currentState.Drives) {
            $prev = $prevState.Drives | Where-Object { $_.Root -eq $curr.Root } | Select-Object -First 1
            if ($prev) {
                $deltaGB = [math]::Round(($curr.TotalBytes - $prev.TotalBytes) / 1GB, 2)
                if ($deltaGB -gt 0) {
                    Log-Message "  Drive $($curr.Root): +$deltaGB GB since last scan."
                } elseif ($deltaGB -lt 0) {
                    Log-Message "  Drive $($curr.Root): $deltaGB GB (space freed) since last scan."
                } else {
                    Log-Message "  Drive $($curr.Root): no net size change."
                }
            } else {
                Log-Message "  Drive $($curr.Root): no previous data (new drive or first scan)."
            }
        }

        $prevDupes = if ($prevState.Duplicates) { $prevState.Duplicates.Count } else { 0 }
        $currDupes = if ($currentState.Duplicates) { $currentState.Duplicates.Count } else { 0 }
        $diffDupes = $currDupes - $prevDupes
        Log-Message "  Duplicate sets: $currDupes now (change: $diffDupes since last scan)."

    } catch {
        Log-Warning "Could not read previous state file; skipping change comparison."
    }
} else {
    Log-Message "No previous scan state file found. This will be the baseline."
}

try {
    $currentState | ConvertTo-Json -Depth 6 | Set-Content -Path $StateFile -Encoding UTF8
    Log-Message "Saved current scan state to $StateFile"
} catch {
    Log-Warning "Failed to save scan state."
}

Log-Message "`n=== CLEANUP SIMULATION & PLAN (WHAT-IF ONLY) ==="

$minStaleDays = 365
$minStaleMB   = 200
$minDuplicateMB = 50

$staleTargets = $LargeStaleCandidates | Where-Object {
    $_.Days -ge $minStaleDays -and ($_.Bytes / 1MB) -ge $minStaleMB
}
$staleBytes = ($staleTargets | Measure-Object Bytes -Sum).Sum

$duplicateTargets = @()
foreach ($set in $DuplicateSets) {
    $setMB = $set.Bytes / 1MB
    if ($setMB -ge $minDuplicateMB -and $set.Paths.Count -gt 1) {
        $toDelete = $set.Paths | Select-Object -Skip 1
        foreach ($p in $toDelete) {
            $duplicateTargets += [PSCustomObject]@{
                Path  = $p
                Bytes = $set.Bytes
                Drive = $set.Drive
            }
        }
    }
}
$dupBytes = ($duplicateTargets | Measure-Object Bytes -Sum).Sum

$totalReclaimMB = [math]::Round(($staleBytes + $dupBytes) / 1MB, 2)
$staleMB = [math]::Round($staleBytes / 1MB, 2)
$dupMB   = [math]::Round($dupBytes / 1MB, 2)

Log-Message "Potential reclaimable space with conservative rules:"
Log-Message "  Stale files (> $minStaleDays days, > $minStaleMB MB): $staleMB MB"
Log-Message "  Extra duplicates (keeping 1 per set, > $minDuplicateMB MB): $dupMB MB"
Log-Message "  TOTAL (simulated): $totalReclaimMB MB"

try {
    $planLines = @()
    $planLines += '# CleanupPlan.ps1'
    $planLines += '# Generated by scan_system.ps1 (no actions have been run yet)'
    $planLines += '# Review carefully before executing.'
    $planLines += ''
    $planLines += 'Write-Host "Executing cleanup plan..." -ForegroundColor Yellow'
    $planLines += ''

    $planLines += '# Archive / delete stale large files'
    foreach ($f in $staleTargets) {
        $safePath = $f.Path.Replace('"', '""')
        $planLines += "# Age: $($f.Days) days, Size: $([math]::Round($f.Bytes/1MB,2)) MB"
        $planLines += "# Remove-Item -LiteralPath `"$safePath`" -WhatIf"
    }

    $planLines += ''
    $planLines += '# Delete duplicate files (keeping one original in each set)'
    foreach ($d in $duplicateTargets) {
        $safePath = $d.Path.Replace('"', '""')
        $planLines += "# Duplicate candidate, Size: $([math]::Round($d.Bytes/1MB,2)) MB"
        $planLines += "# Remove-Item -LiteralPath `"$safePath`" -WhatIf"
    }

    $planLines | Set-Content -Path $CleanupPlanFile -Encoding UTF8
    Log-Message "Generated cleanup plan script (commented, what-if) at $CleanupPlanFile"
} catch {
    Log-Warning "Failed to generate cleanup plan script."
}

Log-Message "`n=== SCAN COMPLETE ==="
Log-Message "Results saved to $LogFile"
Update-Title "Scan Complete"
Write-Host "`nDone. Press any key to exit..."
$null = $host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
