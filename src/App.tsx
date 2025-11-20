import { useState, useEffect } from 'react';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import SecurityPanel from './components/SecurityPanel';
import PerformanceMonitor from './components/PerformanceMonitor';
import CleanupPanel from './components/CleanupPanel';
import NetworkPanel from './components/NetworkPanel';
import SoftwarePanel from './components/SoftwarePanel';
import Settings from './components/Settings';
import { SystemInfo, AppSettings } from './types';

type View = 'dashboard' | 'scanner' | 'security' | 'performance' | 'cleanup' | 'network' | 'software' | 'settings';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    loadSystemInfo();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await window.electronAPI.getSettings();
      setSettings(savedSettings);
      applyTheme(savedSettings.theme);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const applyTheme = (theme: AppSettings['theme']) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primaryColor);
    root.style.setProperty('--font-family', theme.fontFamily);
    root.style.setProperty('--app-scale', theme.scale.toString());
    
    const radiusMap = {
      'none': '0px',
      'sm': '0.5rem',
      'md': '1rem',
      'lg': '1.5rem',
      'full': '9999px'
    };
    root.style.setProperty('--border-radius', radiusMap[theme.borderRadius]);
    
    if (theme.windowStroke) {
      root.style.setProperty('--window-stroke', `1px solid ${theme.windowStrokeColor}`);
    } else {
      root.style.setProperty('--window-stroke', 'none');
    }
  };

  const handleSettingsChange = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    applyTheme(newSettings.theme);
    await window.electronAPI.saveSettings(newSettings);
  };

  const loadSystemInfo = async () => {
    try {
      const info = await window.electronAPI.getSystemInfo();
      setSystemInfo(info);
    } catch (error) {
      console.error('Failed to load system info:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard systemInfo={systemInfo} />;
      case 'scanner':
        return <Scanner />;
      case 'security':
        return <SecurityPanel />;
      case 'performance':
        return <PerformanceMonitor />;
      case 'cleanup':
        return <CleanupPanel />;
      case 'network':
        return <NetworkPanel />;
      case 'software':
        return <SoftwarePanel />;
      case 'settings':
        return <Settings settings={settings} onSave={handleSettingsChange} />;
      default:
        return <Dashboard systemInfo={systemInfo} />;
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-dark-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-dark-300">Loading SystemScanner Pro...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-dark-900 overflow-hidden">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar currentView={currentView} onViewChange={setCurrentView} />
        <main className="flex-1 overflow-auto p-6">
          {renderView()}
        </main>
      </div>
    </div>
  );
}

export default App;
