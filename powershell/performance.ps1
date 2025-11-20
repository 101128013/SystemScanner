# performance.ps1
# Performance & Resource Monitor Module

param([switch]$OutputJson)

$ErrorActionPreference = "SilentlyContinue"

Write-Host "[PROGRESS] Starting performance analysis..."

$results = [PSCustomObject]@{
    timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    cpu = @{}
    memory = @{}
    disk = @{}
    processes = @()
    services = @()
}

# 1. CPU Metrics
Write-Host "[PROGRESS] Analyzing CPU performance..."

$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$cpuLoad = (Get-Counter '\Processor(_Total)\% Processor Time' -ErrorAction SilentlyContinue).CounterSamples.CookedValue

$results.cpu = [PSCustomObject]@{
    usage = [math]::Round($cpuLoad, 2)
    cores = $cpu.NumberOfCores
    threads = $cpu.NumberOfLogicalProcessors
    speed = $cpu.MaxClockSpeed
}

# Try to get CPU temperature (requires admin)
$temp = Get-CimInstance MSAcpi_ThermalZoneTemperature -Namespace root/wmi -ErrorAction SilentlyContinue | Select-Object -First 1
if ($temp) {
    $tempC = ($temp.CurrentTemperature / 10) - 273.15
    $results.cpu | Add-Member -NotePropertyName 'temperature' -NotePropertyValue ([math]::Round($tempC, 1))
}

# 2. Memory Metrics
Write-Host "[PROGRESS] Analyzing memory usage..."

$os = Get-CimInstance Win32_OperatingSystem
$totalMem = $os.TotalVisibleMemorySize * 1KB
$freeMem = $os.FreePhysicalMemory * 1KB
$usedMem = $totalMem - $freeMem

$results.memory = [PSCustomObject]@{
    total = $totalMem
    used = $usedMem
    free = $freeMem
    usage = [math]::Round(($usedMem / $totalMem) * 100, 2)
}

# 3. Disk I/O
Write-Host "[PROGRESS] Measuring disk I/O..."

$diskReads = (Get-Counter '\PhysicalDisk(_Total)\Disk Read Bytes/sec' -ErrorAction SilentlyContinue).CounterSamples.CookedValue
$diskWrites = (Get-Counter '\PhysicalDisk(_Total)\Disk Write Bytes/sec' -ErrorAction SilentlyContinue).CounterSamples.CookedValue

$results.disk = [PSCustomObject]@{
    readSpeed = [math]::Round($diskReads / 1MB, 2)
    writeSpeed = [math]::Round($diskWrites / 1MB, 2)
}

# 4. Top Processes by CPU/Memory
Write-Host "[PROGRESS] Analyzing top processes..."

$processes = Get-Process | Where-Object { $_.CPU -gt 0 } | Sort-Object CPU -Descending | Select-Object -First 20

foreach ($proc in $processes) {
    $results.processes += [PSCustomObject]@{
        name = $proc.ProcessName
        pid = $proc.Id
        cpu = [math]::Round($proc.CPU, 2)
        memory = [math]::Round($proc.WorkingSet / 1MB, 2)
        threads = $proc.Threads.Count
    }
}

# 5. Service Analysis
Write-Host "[PROGRESS] Analyzing services..."

$services = Get-Service | Where-Object { $_.Status -eq 'Running' }
$autoStartServices = $services | Where-Object { $_.StartType -eq 'Automatic' }

$results.services = [PSCustomObject]@{
    total = $services.Count
    autoStart = $autoStartServices.Count
    stopped = (Get-Service | Where-Object { $_.Status -eq 'Stopped' }).Count
}

# 6. Boot Time
$bootTime = (Get-CimInstance Win32_OperatingSystem).LastBootUpTime
$uptime = (Get-Date) - $bootTime

$results | Add-Member -NotePropertyName 'uptime' -NotePropertyValue ([PSCustomObject]@{
    days = $uptime.Days
    hours = $uptime.Hours
    minutes = $uptime.Minutes
    lastBoot = $bootTime.ToString("yyyy-MM-dd HH:mm:ss")
})

Write-Host "[PROGRESS] Performance analysis complete!"

# Output JSON
$results | ConvertTo-Json -Depth 5
