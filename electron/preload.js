const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  
  // Scanner functions
  runScan: (scanType) => ipcRenderer.invoke('run-scan', scanType),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  openPath: (path) => ipcRenderer.invoke('open-path', path),
  readScanResults: () => ipcRenderer.invoke('read-scan-results'),
  
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  
  // Progress listener
  onScanProgress: (callback) => {
    ipcRenderer.on('scan-progress', (event, data) => callback(data));
  },
  
  // Clean up listener
  removeScanProgressListener: () => {
    ipcRenderer.removeAllListeners('scan-progress');
  }
});
