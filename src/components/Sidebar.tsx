import { 
  LayoutDashboard, 
  Scan, 
  Shield, 
  Activity, 
  Trash2, 
  Network, 
  Package, 
  Settings as SettingsIcon 
} from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: any) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'scanner', label: 'Scanner', icon: Scan },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'performance', label: 'Performance', icon: Activity },
  { id: 'cleanup', label: 'Cleanup', icon: Trash2 },
  { id: 'network', label: 'Network', icon: Network },
  { id: 'software', label: 'Software', icon: Package },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <aside className="w-72 bg-dark-950/40 backdrop-blur-xl border-r border-white/5 flex flex-col py-6">
      <div className="px-6 mb-8">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Scan className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">SystemScanner</h1>
            <p className="text-xs text-primary-400 font-medium">Pro Edition</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <motion.button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center space-x-4 px-5 py-3.5 rounded-2xl transition-all relative group ${
                isActive
                  ? 'text-white shadow-md'
                  : 'text-dark-400 hover:text-dark-100 hover:bg-white/5'
              }`}
              whileHover={{ scale: 1.02, x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 gradient-primary rounded-2xl"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <Icon className={`w-5 h-5 relative z-10 transition-colors ${isActive ? 'text-white' : 'group-hover:text-primary-400'}`} />
              <span className="relative z-10 font-medium text-sm tracking-wide">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>
      
      <div className="p-6 mt-auto">
        <div className="glass-effect rounded-2xl p-5 border border-white/5 bg-gradient-to-b from-white/5 to-transparent">
          <p className="text-xs font-medium text-dark-300 mb-2">System Status</p>
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-green-400 font-semibold">Protected</span>
          </div>
          <div className="h-1 w-full bg-dark-800 rounded-full overflow-hidden">
            <div className="h-full w-3/4 bg-primary-500 rounded-full" />
          </div>
        </div>
      </div>
    </aside>
  );
}
