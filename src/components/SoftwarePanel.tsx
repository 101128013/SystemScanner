import { Package, Download, AlertTriangle } from 'lucide-react';

export default function SoftwarePanel() {
  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Software Management</h1>
        <p className="text-dark-400 text-lg">Track installed applications and updates</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-effect rounded-[2rem] p-8 hover:shadow-lg hover:shadow-white/5">
          <div className="p-3 rounded-xl bg-primary-500/10 mb-5 w-fit">
            <Package className="w-7 h-7 text-primary-400" />
          </div>
          <h3 className="text-3xl font-bold text-white mb-2">234</h3>
          <p className="text-base font-medium text-dark-400">Installed Applications</p>
        </div>
        <div className="glass-effect rounded-[2rem] p-8 hover:shadow-lg hover:shadow-white/5">
          <div className="p-3 rounded-xl bg-green-500/10 mb-5 w-fit">
            <Download className="w-7 h-7 text-green-400" />
          </div>
          <h3 className="text-3xl font-bold text-white mb-2">12</h3>
          <p className="text-base font-medium text-dark-400">Updates Available</p>
        </div>
        <div className="glass-effect rounded-[2rem] p-8 hover:shadow-lg hover:shadow-white/5">
          <div className="p-3 rounded-xl bg-yellow-500/10 mb-5 w-fit">
            <AlertTriangle className="w-7 h-7 text-yellow-400" />
          </div>
          <h3 className="text-3xl font-bold text-white mb-2">5</h3>
          <p className="text-base font-medium text-dark-400">Outdated Software</p>
        </div>
      </div>

      <div className="glass-effect rounded-[2rem] p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Installed Software</h2>
        <div className="space-y-3 max-h-96 overflow-auto">
          {[
            { name: 'Google Chrome', version: '120.0.6099.71', publisher: 'Google LLC' },
            { name: 'Microsoft Edge', version: '120.0.2210.77', publisher: 'Microsoft' },
            { name: 'Discord', version: '1.0.9023', publisher: 'Discord Inc.' },
            { name: 'Visual Studio Code', version: '1.85.1', publisher: 'Microsoft' },
            { name: 'Spotify', version: '1.2.26.1187', publisher: 'Spotify AB' },
          ].map((app, i) => (
            <div key={i} className="p-4 rounded-2xl hover:bg-white/5 transition-colors border border-white/5 hover:border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-white text-base">{app.name}</h4>
                  <p className="text-sm text-dark-400 mt-1">{app.publisher}</p>
                </div>
                <span className="text-sm text-dark-300 font-mono">{app.version}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
