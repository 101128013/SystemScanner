import { useState, useEffect } from 'react';
import { Cpu, MemoryStick } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function PerformanceMonitor() {
  const [cpuData, setCpuData] = useState<any[]>([]);
  const [memData, setMemData] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const timestamp = new Date().toLocaleTimeString();
      const newCpuPoint = { time: timestamp, value: Math.random() * 100 };
      const newMemPoint = { time: timestamp, value: 60 + Math.random() * 30 };

      setCpuData((prev) => [...prev.slice(-19), newCpuPoint]);
      setMemData((prev) => [...prev.slice(-19), newMemPoint]);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Performance Monitor</h1>
        <p className="text-dark-400 text-lg">Real-time system resource tracking</p>
      </div>

      {/* Real-time Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-effect rounded-[2rem] p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 rounded-xl bg-primary-500/10">
              <Cpu className="w-6 h-6 text-primary-500" />
            </div>
            <h2 className="text-2xl font-bold text-white">CPU Usage</h2>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={cpuData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.5} />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
              />
              <Line type="monotone" dataKey="value" stroke="var(--primary-color)" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-effect rounded-[2rem] p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 rounded-xl bg-green-500/10">
              <MemoryStick className="w-6 h-6 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-white">Memory Usage</h2>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={memData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.5} />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
              />
              <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Process List */}
      <div className="glass-effect rounded-[2rem] p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Top Processes</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">Process</th>
                <th className="text-right py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">PID</th>
                <th className="text-right py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">CPU %</th>
                <th className="text-right py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">Memory</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Chrome.exe', pid: 4532, cpu: 12.3, memory: '1.2 GB' },
                { name: 'System', pid: 4, cpu: 8.1, memory: '245 MB' },
                { name: 'Discord.exe', pid: 7821, cpu: 5.2, memory: '890 MB' },
                { name: 'Code.exe', pid: 3421, cpu: 4.8, memory: '780 MB' },
              ].map((proc) => (
                <tr key={proc.pid} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4 text-white font-medium">{proc.name}</td>
                  <td className="py-4 text-right text-dark-300">{proc.pid}</td>
                  <td className="py-4 text-right text-dark-300">{proc.cpu}%</td>
                  <td className="py-4 text-right text-dark-300">{proc.memory}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
