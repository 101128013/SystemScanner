# Troubleshooting Guide - SystemScanner Pro

## Common Issues and Solutions

### 🔴 Installation Issues

#### Issue: "npm install" fails

**Solution**:

```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
Remove-Item -Recurse -Force node_modules, package-lock.json

# Reinstall
npm install
```

#### Issue: "Node.js not found"

**Solution**:

1. Download Node.js from https://nodejs.org (LTS version recommended)
2. Install with default options
3. Restart PowerShell/Command Prompt
4. Verify: `node --version`

---

### 🔴 Runtime Issues

#### Issue: App window is blank or white

**Solution**:

```powershell
# Check if Vite dev server is running
# Look for "Local: http://localhost:5173" in console

# If not, run in separate terminal:
npm run dev:vite

# Then in another terminal:
npm run dev:electron
```

#### Issue: "Cannot find module 'react'" errors

**Solution**:

```powershell
# TypeScript errors will resolve after installing dependencies
npm install

# If persists, check tsconfig.json exists
# Restart VS Code if using it
```

#### Issue: PowerShell scripts don't run

**Solution**:

```powershell
# Check execution policy
Get-ExecutionPolicy

# If Restricted, set to RemoteSigned (requires admin)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Or run with bypass:
powershell -ExecutionPolicy Bypass -File .\powershell\security.ps1
```

---

### 🔴 Scanning Issues

#### Issue: Security scan returns empty results

**Cause**: Limited file access or no matching patterns

**Solution**:

1. Run as Administrator for full access
2. Check that search paths exist (Documents, Desktop, .ssh)
3. Review credential patterns in `powershell/security.ps1`

#### Issue: Performance monitor shows no data

**Cause**: Performance counters not accessible

**Solution**:

```powershell
# Rebuild performance counters (requires admin)
cd C:\Windows\System32
lodctr /R

# Verify counters work
Get-Counter '\Processor(_Total)\% Processor Time'
```

#### Issue: Network scan shows no open ports

**Cause**: May require admin privileges

**Solution**:

1. Right-click app and "Run as Administrator"
2. Check Windows Firewall isn't blocking
3. Verify services are running: `Get-NetTCPConnection`

#### Issue: Cleanup scan finds no files

**Cause**: Temp folders already clean or inaccessible

**Solution**:

1. Check %TEMP% folder has files
2. Run as Administrator for C:\Windows\Temp access
3. Review paths in `powershell/cleanup.ps1`

---

### 🔴 UI Issues

#### Issue: Window title bar missing

**Expected**: This is by design! The app uses a borderless window with custom title bar.

**Controls**:

- **Minimize**: Click minus icon (top right)
- **Maximize**: Click square icon (top right)
- **Close**: Click X icon (top right)
- **Move**: Drag the title bar area

#### Issue: Charts not displaying

**Cause**: Recharts not loaded or data format incorrect

**Solution**:

1. Check browser console (F12) for errors
2. Verify `recharts` package installed: `npm list recharts`
3. Reinstall if missing: `npm install recharts`

#### Issue: Animations laggy or stuttering

**Cause**: Hardware acceleration disabled or low-end GPU

**Solution**:

1. Update graphics drivers
2. Close other heavy applications
3. Reduce window size (uses less rendering power)

---

### 🔴 Build Issues

#### Issue: "npm run build" fails

**Solution**:

```powershell
# Clean build directories
Remove-Item -Recurse -Force dist, release

# Rebuild
npm run build

# Check for TypeScript errors
npx tsc --noEmit
```

#### Issue: Built app won't start

**Cause**: Missing dependencies or incorrect paths

**Solution**:

1. Check `electron/main.js` paths are correct
2. Verify `dist` folder exists and has files
3. Test in dev mode first: `npm run dev`
4. Review electron-builder logs in console

---

### 🔴 Data Issues

#### Issue: Scan results not persisting

**Cause**: `SystemScanState.json` not being created

**Solution**:

1. Check write permissions in app directory
2. Run as Administrator
3. Verify `$StateFile` path in `scan_system.ps1`

#### Issue: JSON parse errors

**Cause**: PowerShell output contains non-JSON text

**Solution**:

1. Review PowerShell script output
2. Ensure `-OutputJson` parameter is used
3. Check for Write-Host outside of [PROGRESS] markers
4. Validate JSON: `Get-Content result.json | ConvertFrom-Json`

---

### 🔴 Performance Issues

#### Issue: Scans take too long

**Solutions**:

1. **Reduce scan scope**: Edit PowerShell scripts to scan fewer items
2. **Increase thread count**: More CPU threads = faster hashing
3. **Skip large drives**: Comment out drive scans in scripts
4. **Use Quick Scan**: Much faster than Full Scan

#### Issue: High memory usage

**Cause**: Large file lists loaded into memory

**Solution**:

1. Reduce file limits in PowerShell scripts
2. Close other applications
3. Use 64-bit PowerShell (pwsh) if available
4. Reduce `Select-Object -First` values

---

### 🔴 Permission Issues

#### Issue: "Access Denied" errors during scan

**Cause**: Insufficient permissions for system folders

**Solution**:

1. **Right-click START.bat** → "Run as Administrator"
2. Or from PowerShell (admin): `npm run dev`
3. Accept UAC prompt when it appears
4. Some folders may still be inaccessible (expected)

#### Issue: Registry access denied

**Cause**: HKLM registry requires admin rights

**Solution**:

1. Run as Administrator
2. Or scan only HKCU (current user) registry keys
3. Edit `scan_system.ps1` to skip HKLM scans

---

### 🔴 Electron-Specific Issues

#### Issue: DevTools won't open

**Solution**:

```javascript
// In electron/main.js, add:
mainWindow.webContents.openDevTools({ mode: "detach" });
```

#### Issue: IPC communication fails

**Cause**: preload.js not loaded or context bridge broken

**Solution**:

1. Check `webPreferences.preload` path in main.js
2. Verify `contextBridge.exposeInMainWorld` in preload.js
3. Check browser console for `window.electronAPI` availability
4. Restart app after changes

#### Issue: Window controls don't work

**Cause**: IPC handlers not registered

**Solution**:

1. Verify `ipcMain.on` handlers in electron/main.js
2. Check `window.electronAPI` methods in preload.js
3. Look for errors in Electron console (terminal output)

---

## 🐛 Debugging Tips

### Enable Verbose Logging

```powershell
# In PowerShell scripts, change:
$ErrorActionPreference = "SilentlyContinue"

# To:
$ErrorActionPreference = "Continue"
$VerbosePreference = "Continue"
```

### Check Electron Logs

```powershell
# Terminal output shows Electron main process logs
# Browser DevTools (F12) shows renderer process logs
```

### Test PowerShell Scripts Independently

```powershell
# Test without Electron
.\powershell\security.ps1 -OutputJson | ConvertFrom-Json

# Check for errors
.\powershell\performance.ps1 -OutputJson -ErrorAction Continue
```

### Validate JSON Output

```powershell
# Save to file and validate
.\powershell\cleanup.ps1 -OutputJson > test.json
Get-Content test.json | ConvertFrom-Json | Format-List
```

---

## 📊 Performance Benchmarks

Expected scan times (modern PC, SSD):

- **Quick Scan**: 1-3 minutes
- **Security Scan**: 2-5 minutes
- **Performance Scan**: <1 minute
- **Cleanup Scan**: 5-10 minutes
- **Network Scan**: 1-2 minutes
- **Full Scan**: 15-20 minutes

If significantly slower:

1. Check HDD vs SSD (HDD is 10x slower)
2. Scan fewer files (reduce limits)
3. Close antivirus temporarily (it scans files too)
4. Check CPU usage in Task Manager

---

## 🆘 Still Having Issues?

### Collect Diagnostic Information

```powershell
# System info
systeminfo | Select-String "OS"

# Node/npm versions
node --version
npm --version

# PowerShell version
$PSVersionTable

# Check permissions
whoami /groups | Select-String "Admin"
```

### Create Minimal Test Case

```powershell
# Test just one module
.\powershell\quick.ps1 -OutputJson

# If this works, issue is in app integration
# If this fails, issue is in PowerShell script
```

### Check File Integrity

```powershell
# Verify all files exist
Test-Path .\electron\main.js
Test-Path .\powershell\security.ps1
Test-Path .\src\App.tsx
Test-Path .\package.json
```

---

## ✅ Quick Fixes Checklist

Before asking for help, try these:

- [ ] Run `npm install` to ensure dependencies are installed
- [ ] Restart VS Code or IDE
- [ ] Clear npm cache: `npm cache clean --force`
- [ ] Run as Administrator
- [ ] Check execution policy: `Get-ExecutionPolicy`
- [ ] Verify Node.js version: `node --version` (should be 18+)
- [ ] Test PowerShell scripts directly
- [ ] Check browser console (F12) for errors
- [ ] Review terminal output for Electron errors
- [ ] Restart computer (clears temp issues)

---

## 📞 Getting Help

If none of these solutions work:

1. **Check the README.md** for setup instructions
2. **Review FEATURES.md** for detailed usage
3. **Read PROJECT_SUMMARY.md** for architecture overview
4. **Open an issue** on GitHub (if applicable)
5. **Include**:
   - Error messages (full text)
   - Steps to reproduce
   - System info (OS, Node version, PowerShell version)
   - Screenshots if UI issue

---

**Most issues are resolved by running as Administrator and ensuring all dependencies are installed!** 🔧
