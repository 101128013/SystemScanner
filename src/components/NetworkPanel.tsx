import { Wifi, Shield, Lock, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NetworkPanel() {
  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Network Security</h1>
        <p className="text-dark-400 text-lg">Monitor network connections and security</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <NetworkCard title="Open Ports" value="12" icon={Globe} />
        <NetworkCard title="Active Connections" value="47" icon={Wifi} />
        <NetworkCard title="Firewall Rules" value="156" icon={Shield} />
        <NetworkCard title="Blocked IPs" value="8" icon={Lock} />
      </div>

      <div className="glass-effect rounded-[2rem] p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Open Ports</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">Port</th>
                <th className="text-left py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">Protocol</th>
                <th className="text-left py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">Service</th>
                <th className="text-left py-4 text-sm font-semibold text-dark-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {[
                { port: 80, protocol: 'TCP', service: 'HTTP', status: 'safe' },
                { port: 443, protocol: 'TCP', service: 'HTTPS', status: 'safe' },
                { port: 3389, protocol: 'TCP', service: 'RDP', status: 'suspicious' },
                { port: 8080, protocol: 'TCP', service: 'HTTP-Alt', status: 'safe' },
              ].map((item) => (
                <tr key={item.port} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4 text-white font-medium">{item.port}</td>
                  <td className="py-4 text-dark-300">{item.protocol}</td>
                  <td className="py-4 text-dark-300">{item.service}</td>
                  <td className="py-4">
                    <span
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        item.status === 'safe'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function NetworkCard({ title, value, icon: Icon }: any) {
  return (
    <motion.div
      className="glass-effect rounded-[2rem] p-8 hover:shadow-lg hover:shadow-white/5"
      whileHover={{ scale: 1.02, y: -4 }}
    >
      <div className="p-3 rounded-xl bg-primary-500/10 mb-4 w-fit">
        <Icon className="w-6 h-6 text-primary-400" />
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-base font-medium text-dark-400 mt-1">{title}</p>
    </motion.div>
  );
}
