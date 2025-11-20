import { useState, useEffect } from 'react';
import { 
  Cpu, 
  HardDrive, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SystemInfo } from '../types';

interface DashboardProps {
  systemInfo: SystemInfo | null;
}

export default function Dashboard({ systemInfo }: DashboardProps) {
  const [cpuUsage, setCpuUsage] = useState(45);
  const [memUsage, setMemUsage] = useState(62);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setCpuUsage(Math.random() * 100);
      setMemUsage(60 + Math.random() * 30);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ 
    title, 
    value, 
    unit, 
    icon: Icon, 
    color, 
    trend 
  }: { 
    title: string; 
    value: string | number; 
    unit?: string; 
    icon: any; 
    color: string; 
    trend?: string;
  }) => (
    <motion.div
      className="glass-effect rounded-[2rem] p-8 relative overflow-hidden group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, translateY: -5 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <div className={`absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500`}>
        <Icon className="w-32 h-32 text-white" />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
          <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center shadow-lg`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
          {trend && (
            <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <span className="text-xs font-bold text-green-400 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1.5" />
                {trend}
              </span>
            </div>
          )}
        </div>
        
        <div className="space-y-1">
          <h3 className="text-4xl font-bold text-white tracking-tight">
            {value}<span className="text-xl text-dark-400 font-medium ml-1">{unit}</span>
          </h3>
          <p className="text-sm font-medium text-dark-400 uppercase tracking-wider">{title}</p>
        </div>
      </div>
    </motion.div>
  );

  const ProgressRing = ({ 
    value, 
    color, 
    label 
  }: { 
    value: number; 
    color: string; 
    label: string;
  }) => {
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-32 h-32">
          <svg className="transform -rotate-90 w-32 h-32">
            <circle
              cx="64"
              cy="64"
              r={radius}
              stroke="currentColor"
              strokeWidth="10"
              fill="transparent"
              className="text-dark-800"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              stroke="currentColor"
              strokeWidth="10"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className={color}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-3xl font-bold text-white">{Math.round(value)}%</span>
          </div>
        </div>
        <p className="text-sm font-medium text-dark-400 mt-3 uppercase tracking-wide">{label}</p>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">System Overview</h1>
        <p className="text-dark-400 text-lg">Real-time monitoring and system health</p>
      </div>

      {/* System Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="CPU Cores"
          value={systemInfo?.cpu.threads || 8}
          icon={Cpu}
          color="gradient-primary"
          trend="+12%"
        />
        <StatCard
          title="Total Memory"
          value={systemInfo?.memory.total ? (systemInfo.memory.total / 1024 / 1024 / 1024).toFixed(1) : '16'}
          unit="GB"
          icon={Activity}
          color="gradient-success"
        />
        <StatCard
          title="Active Processes"
          value="247"
          icon={HardDrive}
          color="gradient-warning"
        />
        <StatCard
          title="System Uptime"
          value="14.2"
          unit="hrs"
          icon={Clock}
          color="bg-gradient-to-br from-purple-500 to-purple-700"
        />
      </div>

      {/* Real-time Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="glass-effect rounded-[2rem] p-8 lg:col-span-2">
          <h2 className="text-2xl font-bold text-white mb-8">Resource Usage</h2>
          <div className="flex justify-around items-center">
            <ProgressRing value={cpuUsage} color="text-primary-500" label="CPU Usage" />
            <ProgressRing value={memUsage} color="text-green-500" label="Memory" />
            <ProgressRing value={35} color="text-yellow-500" label="Disk I/O" />
          </div>
        </div>

        <div className="glass-effect rounded-[2rem] p-8">
          <h2 className="text-2xl font-bold text-white mb-6">System Health</h2>
          <div className="space-y-4">
            <HealthItem 
              label="Security Status" 
              status="good" 
              value="No threats detected"
            />
            <HealthItem 
              label="Disk Health" 
              status="good" 
              value="All drives healthy"
            />
            <HealthItem 
              label="Updates" 
              status="warning" 
              value="3 updates available"
            />
            <HealthItem 
              label="Performance" 
              status="good" 
              value="Optimal"
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-effect rounded-[2rem] p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickActionButton label="Run Scan" icon={Activity} />
          <QuickActionButton label="Security Check" icon={Shield} />
          <QuickActionButton label="Clean Up" icon={Trash2} />
          <QuickActionButton label="Optimize" icon={TrendingUp} />
        </div>
      </div>
    </div>
  );
}

function HealthItem({ 
  label, 
  status, 
  value 
}: { 
  label: string; 
  status: 'good' | 'warning' | 'error'; 
  value: string;
}) {
  const statusColors = {
    good: 'text-green-500 bg-green-500/10',
    warning: 'text-yellow-500 bg-yellow-500/10',
    error: 'text-red-500 bg-red-500/10',
  };

  const StatusIcon = status === 'good' ? CheckCircle : AlertTriangle;

  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-full ${statusColors[status]}`}>
          <StatusIcon className="w-4 h-4" />
        </div>
        <span className="text-base font-medium text-dark-200">{label}</span>
      </div>
      <span className="text-sm text-dark-400">{value}</span>
    </div>
  );
}

function QuickActionButton({ label, icon: Icon }: { label: string; icon: any }) {
  return (
    <motion.button
      className="glass-effect-strong rounded-2xl p-6 hover:bg-white/10 transition-all flex flex-col items-center justify-center space-y-3 group"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="p-3 rounded-xl bg-white/5 group-hover:bg-primary-500/20 transition-colors">
        <Icon className="w-6 h-6 text-white group-hover:text-primary-400 transition-colors" />
      </div>
      <span className="font-medium text-dark-200 group-hover:text-white transition-colors">{label}</span>
    </motion.button>
  );
}