# network.ps1
# Network & Security Auditing Module

param([switch]$OutputJson)

$ErrorActionPreference = "SilentlyContinue"

Write-Host "[PROGRESS] Starting network audit..."

$results = [PSCustomObject]@{
    timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    openPorts = @()
    firewallRules = @()
    certificates = @()
    activeConnections = @()
}

# 1. Open Ports Scan
Write-Host "[PROGRESS] Scanning open ports..."

$listeningPorts = Get-NetTCPConnection | Where-Object { $_.State -eq 'Listen' } | Select-Object -Unique LocalPort, OwningProcess

foreach ($port in $listeningPorts | Select-Object -First 30) {
    $process = Get-Process -Id $port.OwningProcess -ErrorAction SilentlyContinue
    
    # Determine safety level
    $status = 'safe'
    $serviceName = if ($process) { $process.ProcessName } else { 'Unknown' }
    
    # Flag suspicious ports
    if ($port.LocalPort -in @(3389, 445, 139, 135)) {
        $status = 'suspicious'
    }
    
    $results.openPorts += [PSCustomObject]@{
        port = $port.LocalPort
        protocol = 'TCP'
        service = $serviceName
        status = $status
        pid = $port.OwningProcess
    }
}

# 2. Firewall Rules Analysis
Write-Host "[PROGRESS] Analyzing firewall rules..."

$firewallRules = Get-NetFirewallRule | Where-Object { $_.Enabled -eq $true } | Select-Object -First 50

foreach ($rule in $firewallRules) {
    $results.firewallRules += [PSCustomObject]@{
        name = $rule.DisplayName
        direction = $rule.Direction
        action = $rule.Action
        profile = $rule.Profile
    }
}

# 3. SSL/TLS Certificates
Write-Host "[PROGRESS] Checking SSL certificates..."

$certs = Get-ChildItem Cert:\LocalMachine\My -ErrorAction SilentlyContinue | Select-Object -First 20

foreach ($cert in $certs) {
    $daysUntilExpiry = ($cert.NotAfter - (Get-Date)).Days
    
    $status = 'valid'
    if ($daysUntilExpiry -lt 0) {
        $status = 'expired'
    } elseif ($daysUntilExpiry -lt 30) {
        $status = 'expiring'
    }
    
    $results.certificates += [PSCustomObject]@{
        subject = $cert.Subject
        expiry = $cert.NotAfter.ToString("yyyy-MM-dd")
        status = $status
        daysRemaining = $daysUntilExpiry
    }
}

# 4. Active Network Connections
Write-Host "[PROGRESS] Analyzing active connections..."

$connections = Get-NetTCPConnection | Where-Object { $_.State -eq 'Established' } | Select-Object -First 30

foreach ($conn in $connections) {
    $process = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
    
    $results.activeConnections += [PSCustomObject]@{
        localAddress = $conn.LocalAddress
        localPort = $conn.LocalPort
        remoteAddress = $conn.RemoteAddress
        remotePort = $conn.RemotePort
        state = $conn.State
        process = if ($process) { $process.ProcessName } else { 'Unknown' }
    }
}

# 5. Network Adapters
Write-Host "[PROGRESS] Checking network adapters..."

$adapters = Get-NetAdapter | Where-Object { $_.Status -eq 'Up' }

$results | Add-Member -NotePropertyName 'networkAdapters' -NotePropertyValue @(
    foreach ($adapter in $adapters) {
        [PSCustomObject]@{
            name = $adapter.Name
            status = $adapter.Status
            speed = "$($adapter.LinkSpeed)"
            macAddress = $adapter.MacAddress
        }
    }
)

# 6. DNS Cache
Write-Host "[PROGRESS] Analyzing DNS cache..."

$dnsCache = Get-DnsClientCache -ErrorAction SilentlyContinue | Select-Object -First 20

$results | Add-Member -NotePropertyName 'dnsCache' -NotePropertyValue ([PSCustomObject]@{
    entries = $dnsCache.Count
    sample = @($dnsCache | Select-Object -First 5 | ForEach-Object { $_.Entry })
})

Write-Host "[PROGRESS] Network audit complete!"

# Output JSON
$results | ConvertTo-Json -Depth 5
