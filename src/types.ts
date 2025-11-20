export interface SystemInfo {
  cpu: {
    name: string;
    cores: number;
    threads: number;
  };
  memory: {
    total: number;
    available: number;
    used: number;
  };
  gpu: {
    name: string;
    driver: string;
  };
  os: {
    name: string;
    version: string;
    build: string;
  };
}

export interface DriveInfo {
  letter: string;
  label: string;
  total: number;
  free: number;
  used: number;
  status: string;
}

export interface FileInfo {
  path: string;
  size: number;
  modified: string;
  age: number;
}

export interface DuplicateSet {
  hash: string;
  size: number;
  files: string[];
  drive: string;
}

export interface ScanResult {
  timestamp: string;
  drives: DriveInfo[];
  tempFiles: {
    location: string;
    count: number;
    size: number;
  }[];
  startupItems: {
    name: string;
    command: string;
    location: string;
  }[];
  installedSoftware: {
    name: string;
    version: string;
    publisher: string;
  }[];
  largeFiles: FileInfo[];
  staleFiles: FileInfo[];
  duplicates: DuplicateSet[];
  emptyFolders: string[];
  reclaimableSpace: number;
}

export interface SecurityScan {
  exposedCredentials: {
    file: string;
    type: string;
    severity: 'high' | 'medium' | 'low';
  }[];
  browserData: {
    browser: string;
    passwords: number;
    cookies: number;
    history: number;
  }[];
  usbDevices: {
    name: string;
    lastConnected: string;
    serialNumber: string;
  }[];
  networkShares: {
    path: string;
    type: string;
  }[];
}

export interface PerformanceMetrics {
  timestamp: string;
  cpu: {
    usage: number;
    temperature?: number;
  };
  memory: {
    usage: number;
    available: number;
  };
  disk: {
    readSpeed: number;
    writeSpeed: number;
  };
  processes: {
    name: string;
    pid: number;
    cpu: number;
    memory: number;
  }[];
}

export interface NetworkAudit {
  openPorts: {
    port: number;
    protocol: string;
    service: string;
    status: 'safe' | 'suspicious' | 'dangerous';
  }[];
  firewallRules: {
    name: string;
    direction: string;
    action: string;
  }[];
  certificates: {
    subject: string;
    expiry: string;
    status: 'valid' | 'expiring' | 'expired';
  }[];
}

export type ScanType = 
  | 'quick' 
  | 'full' 
  | 'security' 
  | 'performance' 
  | 'cleanup' 
  | 'network';

export interface AppSettings {
  theme: {
    mode: 'dark' | 'light';
    primaryColor: string;
    fontFamily: string;
    borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
    windowStroke: boolean;
    windowStrokeColor: string;
    scale: number;
  };
  system: {
    startWithWindows: boolean;
    minimizeToTray: boolean;
    closeToTray: boolean;
    notifications: boolean;
    autoScan: boolean;
  };
}
