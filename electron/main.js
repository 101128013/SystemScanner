const { app, BrowserWindow, ipcMain, shell, Tray, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let tray = null;
let scanProcess = null;

// Simple Store implementation
const storePath = path.join(app.getPath('userData'), 'settings.json');
const defaultSettings = {
  theme: {
    mode: 'dark',
    primaryColor: '#7c3aed',
    fontFamily: 'Inter',
    borderRadius: 'lg',
    windowStroke: true,
    windowStrokeColor: 'rgba(255, 255, 255, 0.08)',
    scale: 1,
  },
  system: {
    startWithWindows: false,
    minimizeToTray: false,
    closeToTray: false,
    notifications: true,
    autoScan: false,
  }
};

function loadSettings() {
  try {
    if (fs.existsSync(storePath)) {
      const data = JSON.parse(fs.readFileSync(storePath, 'utf8'));
      return { ...defaultSettings, ...data, theme: { ...defaultSettings.theme, ...data.theme }, system: { ...defaultSettings.system, ...data.system } };
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
  return defaultSettings;
}

function saveSettings(settings) {
  try {
    fs.writeFileSync(storePath, JSON.stringify(settings, null, 2));
    
    // Apply system settings
    app.setLoginItemSettings({
      openAtLogin: settings.system.startWithWindows,
      path: app.getPath('exe')
    });
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

let currentSettings = loadSettings();

function createTray() {
  if (tray) return;
  
  const iconPath = path.join(__dirname, '../public/icon.png'); // Ensure this exists or use a fallback
  // If icon doesn't exist, tray might fail. For now we assume it exists or we skip.
  // We'll use a simple check.
  
  tray = new Tray(iconPath);
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show App', click: () => mainWindow?.show() },
    { label: 'Quit', click: () => {
      app.isQuitting = true;
      app.quit();
    }}
  ]);
  
  tray.setToolTip('SystemScanner Pro');
  tray.setContextMenu(contextMenu);
  
  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
      }
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    frame: false, // Borderless window
    transparent: false, // Use solid background so content is clearly visible
    backgroundColor: '#020617', // Match dark theme background
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // Allow loading local resources
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../public/icon.png'),
  });

  // Load the app
  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load the index.html from the dist folder
    const indexPath = path.join(app.getAppPath(), 'dist/index.html');
    mainWindow.loadFile(indexPath);
    // Open DevTools in production for debugging
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('close', (event) => {
    if (!app.isQuitting && currentSettings.system.closeToTray) {
      event.preventDefault();
      mainWindow.hide();
      return false;
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (scanProcess) {
      scanProcess.kill();
    }
  });
  
  createTray();
}

app.whenReady().then(() => {
  createWindow();
  
  // Apply initial login settings
  app.setLoginItemSettings({
    openAtLogin: currentSettings.system.startWithWindows,
    path: app.getPath('exe')
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Settings IPC
ipcMain.handle('get-settings', () => currentSettings);

ipcMain.handle('save-settings', (event, newSettings) => {
  currentSettings = newSettings;
  saveSettings(newSettings);
  
  // Broadcast to all windows if needed, or just return success
  return true;
});

// Window controls
ipcMain.on('window-minimize', () => {
  if (mainWindow) {
    if (currentSettings.system.minimizeToTray) {
      mainWindow.hide();
    } else {
      mainWindow.minimize();
    }
  }
});

ipcMain.on('window-maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow) mainWindow.close();
});

// PowerShell execution
ipcMain.handle('run-scan', async (event, scanType) => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '../powershell', `${scanType}.ps1`);
    
    if (!fs.existsSync(scriptPath)) {
      reject(new Error(`Script not found: ${scriptPath}`));
      return;
    }

    const ps = spawn('powershell.exe', [
      '-NoProfile',
      '-ExecutionPolicy', 'Bypass',
      '-File', scriptPath,
      '-OutputJson'
    ]);

    let output = '';
    let errors = '';

    ps.stdout.on('data', (data) => {
      const chunk = data.toString();
      output += chunk;
      
      // Send progress updates
      const lines = chunk.split('\n');
      lines.forEach(line => {
        if (line.trim().startsWith('[PROGRESS]')) {
          event.sender.send('scan-progress', line.replace('[PROGRESS]', '').trim());
        }
      });
    });

    ps.stderr.on('data', (data) => {
      errors += data.toString();
    });

    ps.on('close', (code) => {
      if (code === 0) {
        try {
          const result = JSON.parse(output);
          resolve(result);
        } catch (e) {
          resolve({ rawOutput: output, success: true });
        }
      } else {
        reject(new Error(`PowerShell exited with code ${code}: ${errors}`));
      }
    });

    scanProcess = ps;
  });
});

// Get system info
ipcMain.handle('get-system-info', async () => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '../powershell/get-system-info.ps1');
    
    const ps = spawn('powershell.exe', [
      '-NoProfile',
      '-ExecutionPolicy', 'Bypass',
      '-File', scriptPath
    ]);

    let output = '';
    
    ps.stdout.on('data', (data) => {
      output += data.toString();
    });

    ps.on('close', (code) => {
      if (code === 0) {
        try {
          resolve(JSON.parse(output));
        } catch (e) {
          resolve({ error: 'Failed to parse system info' });
        }
      } else {
        reject(new Error('Failed to get system info'));
      }
    });
  });
});

// Open file in explorer
ipcMain.handle('open-path', async (event, filePath) => {
  shell.showItemInFolder(filePath);
});

// Read scan results
ipcMain.handle('read-scan-results', async () => {
  const resultsPath = path.join(__dirname, '../SystemScanReport.txt');
  if (fs.existsSync(resultsPath)) {
    return fs.readFileSync(resultsPath, 'utf8');
  }
  return null;
});
