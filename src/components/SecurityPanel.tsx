import { Key, Eye, Usb, Network } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SecurityPanel() {
  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Security & Privacy</h1>
        <p className="text-dark-400 text-lg">Monitor sensitive data and security risks</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SecurityCard
          title="Exposed Credentials"
          icon={Key}
          status="warning"
          count={3}
          description="Files containing potential credentials detected"
          color="gradient-warning"
        />
        <SecurityCard
          title="Browser Data"
          icon={Eye}
          status="info"
          count={245}
          description="Saved passwords and cookies found"
          color="gradient-primary"
        />
        <SecurityCard
          title="USB Device History"
          icon={Usb}
          status="safe"
          count={12}
          description="Devices connected in last 30 days"
          color="gradient-success"
        />
        <SecurityCard
          title="Network Shares"
          icon={Network}
          status="safe"
          count={5}
          description="Active network connections"
          color="gradient-primary"
        />
      </div>

      <div className="glass-effect rounded-[2rem] p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Security Recommendations</h2>
        <div className="space-y-4">
          <RecommendationItem
            severity="high"
            title="Update Windows Defender definitions"
            description="Last updated 3 days ago"
          />
          <RecommendationItem
            severity="medium"
            title="Review startup applications"
            description="7 applications with auto-start enabled"
          />
          <RecommendationItem
            severity="low"
            title="Clear browser cache"
            description="1.2 GB of cached data"
          />
        </div>
      </div>
    </div>
  );
}

function SecurityCard({ title, icon: Icon, count, description, color }: any) {
  return (
    <motion.div
      className="glass-effect rounded-[2rem] p-8 group hover:shadow-lg hover:shadow-white/5"
      whileHover={{ scale: 1.02, y: -4 }}
    >
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-5 shadow-lg`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-3xl font-bold text-white mb-1">{count}</h3>
      <p className="text-base font-semibold text-dark-200 mb-2">{title}</p>
      <p className="text-sm text-dark-400">{description}</p>
    </motion.div>
  );
}

function RecommendationItem({ severity, title, description }: any) {
  const colors = {
    high: 'border-l-red-500 bg-red-500/10',
    medium: 'border-l-yellow-500 bg-yellow-500/10',
    low: 'border-l-blue-500 bg-blue-500/10',
  };

  return (
    <div className={`border-l-4 ${colors[severity as keyof typeof colors]} p-5 rounded-r-2xl`}>
      <h4 className="font-semibold text-white mb-1 text-base">{title}</h4>
      <p className="text-sm text-dark-400">{description}</p>
    </div>
  );
}
