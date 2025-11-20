declare global {
  interface Window {
    electronAPI: {
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      runScan: (scanType: string) => Promise<any>;
      getSystemInfo: () => Promise<any>;
      openPath: (path: string) => Promise<void>;
      readScanResults: () => Promise<string | null>;
      getSettings: () => Promise<any>;
      saveSettings: (settings: any) => Promise<boolean>;
      onScanProgress: (callback: (data: string) => void) => void;
      removeScanProgressListener: () => void;
    };
  }
}

export {};
