# get-system-info.ps1
# Returns basic system information as JSON

param([switch]$OutputJson)

$ErrorActionPreference = "SilentlyContinue"

try {
    $cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
    $os = Get-CimInstance Win32_OperatingSystem
    $ram = Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum
    $gpu = Get-CimInstance Win32_VideoController | Select-Object -First 1

    $systemInfo = [PSCustomObject]@{
        cpu = [PSCustomObject]@{
            name    = $cpu.Name
            cores   = $cpu.NumberOfCores
            threads = $cpu.NumberOfLogicalProcessors
        }
        memory = [PSCustomObject]@{
            total     = $ram.Sum
            available = $os.FreePhysicalMemory * 1024
            used      = $ram.Sum - ($os.FreePhysicalMemory * 1024)
        }
        gpu = [PSCustomObject]@{
            name   = $gpu.Name
            driver = $gpu.DriverVersion
        }
        os = [PSCustomObject]@{
            name    = $os.Caption
            version = $os.Version
            build   = $os.BuildNumber
        }
    }

    $systemInfo | ConvertTo-Json -Depth 5
} catch {
    @{ error = $_.Exception.Message } | ConvertTo-Json
}
