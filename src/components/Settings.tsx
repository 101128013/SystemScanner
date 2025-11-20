import { useState } from 'react';
import { Bell, Moon, Zap, Monitor, Type, Palette, Layout, Minus, Plus, Check } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsProps {
  settings: AppSettings | null;
  onSave: (settings: AppSettings) => void;
}

export default function Settings({ settings, onSave }: SettingsProps) {
  if (!settings) return null;

  const updateTheme = (key: keyof AppSettings['theme'], value: any) => {
    onSave({
      ...settings,
      theme: { ...settings.theme, [key]: value }
    });
  };

  const updateSystem = (key: keyof AppSettings['system'], value: any) => {
    onSave({
      ...settings,
      system: { ...settings.system, [key]: value }
    });
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-dark-400">Customize appearance and behavior</p>
      </div>

      {/* Appearance Settings */}
      <div className="glass-effect rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center">
          <Palette className="w-5 h-5 mr-2 text-primary-500" />
          Appearance
        </h2>
        
        <div className="space-y-8">
          {/* Colors */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-3">Accent Color</label>
            <div className="flex space-x-3">
              {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#7c3aed', '#ec4899'].map((color) => (
                <button
                  key={color}
                  onClick={() => updateTheme('primaryColor', color)}
                  className={`w-10 h-10 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${
                    settings.theme.primaryColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-dark-900' : ''
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                  aria-label={`Select color ${color}`}
                >
                  {settings.theme.primaryColor === color && <Check className="w-5 h-5 text-white" />}
                </button>
              ))}
            </div>
          </div>

          {/* Fonts */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-3">Font Family</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: 'Inter', value: "'Inter', sans-serif" },
                { name: 'Roboto', value: "'Roboto', sans-serif" },
                { name: 'System', value: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
                { name: 'Mono', value: "'JetBrains Mono', monospace" },
              ].map((font) => (
                <button
                  key={font.name}
                  onClick={() => updateTheme('fontFamily', font.value)}
                  className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                    settings.theme.fontFamily === font.value
                      ? 'border-primary-500 bg-primary-500/10 text-white'
                      : 'border-white/10 text-dark-400 hover:border-white/20'
                  }`}
                  style={{ fontFamily: font.value }}
                >
                  {font.name}
                </button>
              ))}
            </div>
          </div>

          {/* Shapes (Border Radius) */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-3">Corner Radius</label>
            <div className="inline-flex space-x-4 bg-dark-800/50 p-1 rounded-xl">
              {[
                { name: 'Square', value: 'none' },
                { name: 'Small', value: 'sm' },
                { name: 'Medium', value: 'md' },
                { name: 'Large', value: 'lg' },
                { name: 'Round', value: 'full' },
              ].map((shape) => (
                <button
                  key={shape.name}
                  onClick={() => updateTheme('borderRadius', shape.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    settings.theme.borderRadius === shape.value
                      ? 'bg-primary-500 text-white shadow-lg'
                      : 'text-dark-400 hover:text-white'
                  }`}
                >
                  {shape.name}
                </button>
              ))}
            </div>
          </div>

          {/* UI Scaling */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-3">Interface Scale ({Math.round(settings.theme.scale * 100)}%)</label>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => updateTheme('scale', Math.max(0.75, settings.theme.scale - 0.05))}
                className="p-2 rounded-lg bg-dark-800 hover:bg-dark-700 text-white"
                title="Decrease Scale"
                aria-label="Decrease Scale"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="0.75"
                max="1.5"
                step="0.05"
                value={settings.theme.scale}
                onChange={(e) => updateTheme('scale', parseFloat(e.target.value))}
                className="flex-1 h-2 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
                title="Interface Scale"
                aria-label="Interface Scale"
              />
              <button 
                onClick={() => updateTheme('scale', Math.min(1.5, settings.theme.scale + 0.05))}
                className="p-2 rounded-lg bg-dark-800 hover:bg-dark-700 text-white"
                title="Increase Scale"
                aria-label="Increase Scale"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Window Stroke */}
          <SettingToggle
            icon={Layout}
            title="Window Border"
            description="Show a subtle border around the application window"
            checked={settings.theme.windowStroke}
            onChange={(checked: boolean) => updateTheme('windowStroke', checked)}
          />
        </div>
      </div>

      {/* System Settings */}
      <div className="glass-effect rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center">
          <Monitor className="w-5 h-5 mr-2 text-primary-500" />
          System & Behavior
        </h2>
        <div className="space-y-4">
          <SettingToggle
            icon={Zap}
            title="Start with Windows"
            description="Launch application automatically when you log in"
            checked={settings.system.startWithWindows}
            onChange={(checked: boolean) => updateSystem('startWithWindows', checked)}
          />
          <SettingToggle
            icon={Minus}
            title="Minimize to Tray"
            description="Minimize to system tray instead of taskbar"
            checked={settings.system.minimizeToTray}
            onChange={(checked: boolean) => updateSystem('minimizeToTray', checked)}
          />
          <SettingToggle
            icon={Layout}
            title="Close to Tray"
            description="Keep running in background when closed"
            checked={settings.system.closeToTray}
            onChange={(checked: boolean) => updateSystem('closeToTray', checked)}
          />
          <SettingToggle
            icon={Bell}
            title="Notifications"
            description="Show notifications for scan completion"
            checked={settings.system.notifications}
            onChange={(checked: boolean) => updateSystem('notifications', checked)}
          />
        </div>
      </div>

      <div className="glass-effect rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">About</h2>
        <div className="space-y-2">
          <InfoRow label="Version" value="1.1.0" />
          <InfoRow label="Electron" value="31.2.0" />
          <InfoRow label="React" value="18.3.1" />
          <InfoRow label="License" value="MIT" />
        </div>
      </div>
    </div>
  );
}

function SettingToggle({ icon: Icon, title, description, checked, onChange }: any) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors">
      <div className="flex items-center space-x-4">
        <div className="p-2 rounded-lg bg-dark-800 text-primary-500">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-semibold text-white">{title}</h4>
          <p className="text-sm text-dark-400">{description}</p>
        </div>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
          title={title}
          aria-label={title}
        />
        <div className="w-11 h-6 bg-dark-700 peer-focus:outline-none rounded-full peer 
                      peer-checked:after:translate-x-full peer-checked:after:border-white 
                      after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                      after:bg-white after:border-gray-300 after:border after:rounded-full 
                      after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
      </label>
    </div>
  );
}

function InfoRow({ label, value }: any) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-dark-400">{label}</span>
      <span className="text-white font-semibold">{value}</span>
    </div>
  );
}
