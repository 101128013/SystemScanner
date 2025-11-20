import { useState } from 'react';
import { Play, Pause, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Scanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanType, setScanType] = useState<string>('quick');
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<any>(null);

  const startScan = async () => {
    setIsScanning(true);
    setProgress(0);
    
    window.electronAPI.onScanProgress(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    });

    try {
      const result = await window.electronAPI.runScan(scanType);
      setResults(result);
      setProgress(100);
    } catch (error) {
      console.error('Scan failed:', error);
    } finally {
      setIsScanning(false);
      window.electronAPI.removeScanProgressListener();
    }
  };

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">System Scanner</h1>
        <p className="text-dark-400 text-lg">Deep scan and analysis of your system</p>
      </div>

      {/* Scan Type Selection */}
      <div className="glass-effect rounded-[2rem] p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Select Scan Type</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {[
            { id: 'quick', name: 'Quick Scan', time: '~2 min', desc: 'Fast system overview' },
            { id: 'full', name: 'Full Scan', time: '~15 min', desc: 'Complete system analysis' },
            { id: 'security', name: 'Security Scan', time: '~5 min', desc: 'Security & privacy check' },
            { id: 'performance', name: 'Performance', time: '~3 min', desc: 'Resource monitoring' },
            { id: 'cleanup', name: 'Cleanup Scan', time: '~10 min', desc: 'Find junk & duplicates' },
            { id: 'network', name: 'Network Audit', time: '~2 min', desc: 'Network security check' },
          ].map((type) => (
            <motion.button
              key={type.id}
              onClick={() => setScanType(type.id)}
              className={`p-6 rounded-2xl border-2 transition-all text-left group ${
                scanType === type.id
                  ? 'border-primary-500 bg-primary-500/15 shadow-lg shadow-primary-500/20'
                  : 'border-white/10 hover:border-white/20 hover:bg-white/5'
              }`}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              disabled={isScanning}
            >
              <h3 className="font-bold text-white mb-2 text-lg">{type.name}</h3>
              <p className="text-sm text-primary-400 mb-2 font-semibold">{type.time}</p>
              <p className="text-base text-dark-400 group-hover:text-dark-300 transition-colors">{type.desc}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Scan Controls */}
      <div className="glass-effect rounded-[2rem] p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Scan Progress</h2>
          <motion.button
            onClick={startScan}
            disabled={isScanning}
            className={`px-8 py-3.5 rounded-xl font-semibold flex items-center space-x-2 transition-all ${
              isScanning
                ? 'bg-dark-700 text-dark-400 cursor-not-allowed'
                : 'gradient-primary text-white hover:shadow-lg hover:shadow-primary-500/50'
            }`}
            whileHover={!isScanning ? { scale: 1.05 } : {}}
            whileTap={!isScanning ? { scale: 0.95 } : {}}
          >
            {isScanning ? (
              <>
                <Pause className="w-5 h-5" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                <span>Start Scan</span>
              </>
            )}
          </motion.button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-3">
          <div className="relative h-3 bg-dark-800 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 gradient-primary"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="text-base font-semibold text-dark-300">{progress}% Complete</p>
        </div>
      </div>

      {/* Results */}
      {results && (
        <motion.div
          className="glass-effect rounded-[2rem] p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 rounded-xl bg-green-500/10">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-white">Scan Complete</h2>
          </div>
          <pre className="bg-dark-900/50 rounded-2xl p-6 text-sm text-dark-300 overflow-auto max-h-96 border border-white/5">
            {JSON.stringify(results, null, 2)}
          </pre>
        </motion.div>
      )}
    </div>
  );
}
