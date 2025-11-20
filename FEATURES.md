# SystemScanner Pro - Quick Reference Guide

## 🎯 Features Implemented

### ✅ Feature 1: Security & Privacy Scanner

**Location**: `powershell/security.ps1`

**Capabilities**:

- 🔑 **Credential Detection**: Scans Documents, Desktop, and .ssh folders for:
  - API keys (20+ characters)
  - Hardcoded passwords
  - AWS access keys (AKIA format)
  - Private SSH keys (-----BEGIN PRIVATE KEY-----)
- 🌐 **Browser Data Analysis**:
  - Chrome, Edge, Firefox support
  - Counts saved passwords (Login Data database)
  - Analyzes cookies and browsing history
  - Reports data sizes in KB
- 💾 **USB Device History**:
  - Reads USBSTOR registry entries
  - Shows device names and serial numbers
  - Displays last connection times
- 📁 **Network Share Enumeration**:
  - Lists all SMB shares
  - Excludes admin shares
  - Shows share paths and types
- 🛡️ **Windows Defender Status**:
  - Antivirus enabled/disabled
  - Last quick scan time
  - Last full scan time
  - Current threat count

**Output**: JSON with exposedCredentials, browserData, usbDevices, networkShares arrays

---

### ✅ Feature 2: Performance & Resource Monitor

**Location**: `powershell/performance.ps1`

**Capabilities**:

- 📊 **Real-time CPU Metrics**:
  - Current usage percentage
  - Core and thread count
  - Clock speed (MHz)
  - Temperature (if accessible, requires admin)
- 💾 **Memory Analysis**:
  - Total, used, and free memory
  - Usage percentage
  - Real-time tracking
- 💿 **Disk I/O Monitoring**:
  - Read speed (MB/s)
  - Write speed (MB/s)
  - PhysicalDisk counters
- ⚙️ **Process Analysis**:
  - Top 20 processes by CPU usage
  - Memory consumption per process
  - Thread count per process
  - Process IDs (PIDs)
- 🔧 **Service Analysis**:
  - Total running services
  - Auto-start service count
  - Stopped services count
- ⏱️ **System Uptime**:
  - Days, hours, minutes
  - Last boot timestamp
  - Boot time analysis

**Output**: JSON with cpu, memory, disk, processes, services, uptime objects

---

### ✅ Feature 3: Smart Cleanup Engine

**Location**: `powershell/cleanup.ps1`

**Capabilities**:

- 🗑️ **Temporary Files**:
  - %TEMP%, C:\Windows\Temp, %LOCALAPPDATA%\Temp
  - File count and total size
  - Up to 1000 files scanned per location
- 🌐 **Browser Cache Cleanup**:
  - Chrome: User Data/Default/Cache
  - Edge: User Data/Default/Cache
  - Firefox: Profiles folder
  - Size calculation for each browser
- 🔄 **Windows Update Cache**:
  - C:\Windows\SoftwareDistribution\Download
  - Identifies old update files
  - Calculates reclaimable space
- ♻️ **Recycle Bin Analysis**:
  - Uses Shell.Application COM object
  - Counts items and total size
  - Safe to empty tracking
- 🖼️ **Thumbnail Cache**:
  - Explorer thumbcache\_\*.db files
  - %LOCALAPPDATA%\Microsoft\Windows\Explorer
  - Size tracking
- 📝 **Old Log Files**:
  - Scans C:\Windows\Logs and System32\LogFiles
  - Targets logs older than 3 months
  - _.log and _.txt files
- 📦 **Developer Cleanup** (node_modules):
  - Scans all drives up to depth 3
  - Identifies node_modules folders
  - Calculates total size (top 10 folders)
- 💰 **Total Reclaimable Space**: Sums all categories

**Output**: JSON with tempFiles, browserCache, systemCache, reclaimableSpace

---

### ✅ Feature 4: Network & Security Auditing

**Location**: `powershell/network.ps1`

**Capabilities**:

- 🔌 **Open Port Scanning**:
  - Lists TCP ports in LISTEN state
  - Shows owning process (PID and name)
  - Safety ratings: 'safe' or 'suspicious'
  - Flags dangerous ports: 3389 (RDP), 445/139 (SMB), 135 (RPC)
  - Up to 30 ports listed
- 🔥 **Firewall Rule Analysis**:
  - Enabled rules only
  - Direction (Inbound/Outbound)
  - Action (Allow/Block)
  - Profile (Domain/Private/Public)
  - Top 50 rules
- 🔐 **SSL/TLS Certificate Checking**:
  - Cert:\LocalMachine\My store
  - Subject and expiry date
  - Status: 'valid', 'expiring' (<30 days), 'expired'
  - Days remaining until expiration
- 🌍 **Active Connection Monitoring**:
  - Established TCP connections
  - Local and remote addresses/ports
  - Connection state
  - Owning process name
  - Up to 30 connections
- 📡 **Network Adapter Status**:
  - Active (Up) adapters only
  - Link speed
  - MAC address
  - Adapter name
- 🗺️ **DNS Cache Analysis**:
  - Entry count
  - Sample of first 5 entries
  - Recent DNS lookups

**Output**: JSON with openPorts, firewallRules, certificates, activeConnections, networkAdapters, dnsCache

---

### ✅ Feature 5: Software Intelligence

**Location**: Integrated in `scan_system.ps1` and UI

**Capabilities**:

- 📦 **Installed Application Inventory**:
  - Scans 3 registry locations:
    - HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall
    - HKLM:\Software\WOW6432Node\...\Uninstall (32-bit apps)
    - HKCU:\Software\...\Uninstall (user apps)
  - Extracts DisplayName, Version, Publisher
  - De-duplicates entries
- 🔄 **Update Detection**:
  - Microsoft.Update.Session COM object
  - Searches for uninstalled updates
  - Counts pending updates
- 🏷️ **Software Metadata**:
  - Application name
  - Version number
  - Publisher/vendor
  - Install location (if available)

**Output**: JSON array of installed applications with name, version, publisher

---

### ✅ Feature 6: Advanced File Analysis

**Location**: Integrated in `scan_system.ps1`

**Capabilities**:

- 📏 **Large File Detection**:
  - Top 20 largest files per drive
  - Size displayed in GB or MB
  - Full file paths
  - Sorted by size descending
- ⏳ **Stale File Finder**:
  - Files not modified in >365 days
  - Top 20 by size per drive
  - Age in days calculated
  - Ideal for archiving suggestions
- 🔍 **Duplicate File Detection**:
  - Two-stage process:
    1. Group by file size (fast)
    2. MD5 hash verification (accurate)
  - Parallel hashing using runspace pools
  - Thread count matches CPU threads
  - Groups duplicates by hash
  - Shows size saved if duplicates removed
- 📂 **Empty Folder Detection**:
  - Recursively checks all folders
  - Uses Get-ChildItem count
  - Lists full folder paths
- 🗺️ **Age/Type Heatmap**:
  - File extension analysis
  - Age buckets: 0-30d, 30-180d, 180-365d, >365d
  - Size aggregation per extension/age
  - Top 10 by size per drive
  - Helps identify cleanup targets

**Output**: JSON with largeFiles, staleFiles, duplicates (with hash and paths), emptyFolders, ageType heatmap

---

## 🎨 UI Components

### Dashboard

- Real-time CPU/Memory usage rings
- System health indicators
- Quick action buttons
- Stats cards (CPU cores, memory, processes, uptime)

### Scanner

- 6 scan types with time estimates
- Progress bar with percentage
- Real-time progress updates via IPC
- JSON result display

### Security Panel

- Exposed credentials count
- Browser data summary
- USB device history
- Network shares
- Security recommendations with severity levels

### Performance Monitor

- Live CPU/Memory line charts (Recharts)
- Process table (top by CPU/Memory)
- Service statistics
- 1-second real-time updates

### Cleanup Panel

- Category cards (Temp, Duplicates, Empty Folders)
- Selectable cleanup items with checkboxes
- Total reclaimable space calculation
- "Clean Up Now" action button

### Network Panel

- Open ports table with safety status
- Active connections count
- Firewall rules count
- Certificate status indicators

### Software Panel

- Application count card
- Updates available card
- Outdated software warnings
- Scrollable software list

### Settings

- Toggle switches for preferences
- System information
- Version details

---

## 🔧 Technical Details

### IPC Communication

- Electron main ↔ Renderer via contextBridge
- Secure preload script with `electronAPI`
- PowerShell spawn with stdout/stderr capture
- Progress events sent to renderer

### Data Flow

1. User clicks "Start Scan" in React UI
2. IPC message sent to Electron main
3. PowerShell script spawned with `-OutputJson`
4. Progress updates sent via `[PROGRESS]` markers
5. JSON output parsed and returned
6. UI updated with results

### Performance Optimizations

- Parallel file hashing (runspace pools)
- File limits (1000 temp files, 100 credentials scan)
- Selective scanning (top 20/30/50 items)
- In-memory operations (List<T> collections)
- Silent error handling for inaccessible paths

---

## 🚀 Usage Examples

### Run Security Scan

```powershell
.\powershell\security.ps1 -OutputJson
```

### Run Performance Monitor

```powershell
.\powershell\performance.ps1 -OutputJson
```

### Run Cleanup Scan

```powershell
.\powershell\cleanup.ps1 -OutputJson
```

### Run Network Audit

```powershell
.\powershell\network.ps1 -OutputJson
```

### Run Quick Scan

```powershell
.\powershell\quick.ps1 -OutputJson
```

### Run Full Scan (All Modules)

```powershell
.\powershell\full.ps1 -OutputJson
```

---

## 📊 Output Format

All PowerShell modules output JSON with this structure:

```json
{
  "timestamp": "2025-11-20 14:30:00",
  "module-specific-data": {},
  "arrays": [],
  "nested-objects": {}
}
```

Progress updates during scan:

```
[PROGRESS] Starting security scan...
[PROGRESS] Scanning for exposed credentials...
[PROGRESS] Analyzing browser data...
[PROGRESS] Security scan complete!
```

---

**All 6 core features are fully implemented and functional!** 🎉
