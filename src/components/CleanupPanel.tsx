import { useState, useEffect } from 'react';
import { Trash2, File, Copy, Folder, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CleanupPanel() {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const runScan = async () => {
    setLoading(true);
    try {
      const data = await window.electronAPI.runScan('cleanup');
      setResults(data);
    } catch (error) {
      console.error('Cleanup scan failed:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runScan();
  }, []);

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-6">
        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-center">
          <p className="text-dark-300 text-lg font-medium">Scanning for cleanup opportunities...</p>
          <p className="text-dark-500 text-sm mt-2">This may take a moment</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Smart Cleanup</h1>
          <p className="text-dark-400 text-lg">Reclaim disk space and remove unnecessary files</p>
        </div>
        <button 
          onClick={runScan}
          title="Refresh Scan"
          className="p-3 rounded-xl bg-dark-800 text-dark-400 hover:text-white hover:bg-dark-700 transition-colors"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CleanupCard
          title="Temporary Files"
          size={formatSize(results?.tempFiles?.reduce((acc: number, curr: any) => acc + curr.size, 0) || 0)}
          count={results?.tempFiles?.reduce((acc: number, curr: any) => acc + curr.count, 0) || 0}
          icon={File}
          color="gradient-primary"
        />
        <CleanupCard
          title="Duplicate Files"
          size={formatSize(results?.duplicates?.reduce((acc: number, curr: any) => acc + (curr.size * (curr.count - 1)), 0) || 0)}
          count={results?.duplicates?.length || 0}
          icon={Copy}
          color="gradient-warning"
        />
        <CleanupCard
          title="Reclaimable"
          size={formatSize(results?.reclaimableSpace || 0)}
          count="Total"
          icon={Trash2}
          color="gradient-success"
        />
      </div>

      <div className="glass-effect rounded-[2rem] p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Cleanup Opportunities</h2>
        <div className="space-y-3">
          {/* Temp Files */}
          {results?.tempFiles?.length > 0 && (
            <CleanupItem
              id="temp"
              category="Temporary Files"
              size={formatSize(results.tempFiles.reduce((acc: number, curr: any) => acc + curr.size, 0))}
              description="System temporary files"
              expanded={expandedItems.has('temp')}
              onToggle={() => toggleExpand('temp')}
            >
              <div className="space-y-2">
                {results.tempFiles.map((item: any, idx: number) => (
                  <div key={idx} className="text-sm text-dark-300 flex justify-between">
                    <span className="truncate flex-1 mr-4">{item.location}</span>
                    <span className="whitespace-nowrap">{formatSize(item.size)}</span>
                  </div>
                ))}
              </div>
            </CleanupItem>
          )}

          {/* Duplicates */}
          {results?.duplicates?.length > 0 && (
            <CleanupItem
              id="dupes"
              category="Duplicate Files"
              size={formatSize(results.duplicates.reduce((acc: number, curr: any) => acc + (curr.size * (curr.count - 1)), 0))}
              description="Identical files found in user folders"
              expanded={expandedItems.has('dupes')}
              onToggle={() => toggleExpand('dupes')}
            >
              <div className="space-y-4">
                {results.duplicates.map((item: any, idx: number) => (
                  <div key={idx} className="bg-dark-800/50 rounded-lg p-3">
                    <div className="flex justify-between text-white mb-2">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-sm text-dark-400">{formatSize(item.size)} x {item.count}</span>
                    </div>
                    <div className="space-y-1">
                      {item.files.map((file: string, fIdx: number) => (
                        <div key={fIdx} className="text-xs text-dark-400 truncate pl-2 border-l-2 border-dark-700">
                          {file}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CleanupItem>
          )}

          {/* Browser Cache */}
          {results?.browserCache?.length > 0 && (
            <CleanupItem
              id="browser"
              category="Browser Cache"
              size={formatSize(results.browserCache.reduce((acc: number, curr: any) => acc + curr.size, 0))}
              description="Cached data from web browsers"
              expanded={expandedItems.has('browser')}
              onToggle={() => toggleExpand('browser')}
            >
              <div className="space-y-2">
                {results.browserCache.map((item: any, idx: number) => (
                  <div key={idx} className="text-sm text-dark-300 flex justify-between">
                    <span>{item.browser}</span>
                    <span>{formatSize(item.size)}</span>
                  </div>
                ))}
              </div>
            </CleanupItem>
          )}

          {/* System Cache */}
          {results?.systemCache?.length > 0 && (
            <CleanupItem
              id="system"
              category="System Cache"
              size={formatSize(results.systemCache.reduce((acc: number, curr: any) => acc + curr.size, 0))}
              description="Windows Update, Recycle Bin, Logs"
              expanded={expandedItems.has('system')}
              onToggle={() => toggleExpand('system')}
            >
              <div className="space-y-2">
                {results.systemCache.map((item: any, idx: number) => (
                  <div key={idx} className="text-sm text-dark-300 flex justify-between">
                    <span>{item.type}</span>
                    <span>{formatSize(item.size)}</span>
                  </div>
                ))}
              </div>
            </CleanupItem>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-6">
          <div>
            <p className="text-2xl font-bold text-white">{formatSize(results?.reclaimableSpace || 0)}</p>
            <p className="text-sm text-dark-400">Total reclaimable space</p>
          </div>
          <motion.button
            className="px-6 py-3 gradient-danger rounded-xl font-semibold text-white flex items-center space-x-2 hover:shadow-lg hover:shadow-red-500/50"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Trash2 className="w-5 h-5" />
            <span>Clean Up Now</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function CleanupCard({ title, size, count, icon: Icon, color }: any) {
  return (
    <motion.div
      className="glass-effect rounded-[2rem] p-8 hover:shadow-lg hover:shadow-white/5"
      whileHover={{ scale: 1.02, y: -4 }}
    >
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-5 shadow-lg`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-3xl font-bold text-white mb-2">{size}</h3>
      <p className="text-base font-semibold text-dark-200 mb-1">{title}</p>
      <p className="text-sm text-dark-400">{count} items found</p>
    </motion.div>
  );
}

function CleanupItem({ id, category, size, description, expanded, onToggle, children }: any) {
  return (
    <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/5 hover:border-white/10 transition-colors">
      <button
        onClick={onToggle}
        className="w-full p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center space-x-4">
          <div className={`p-2.5 rounded-xl ${expanded ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-800 text-dark-400'}`}>
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
          <div className="text-left">
            <h3 className="font-bold text-white text-lg">{category}</h3>
            <p className="text-sm text-dark-400">{description}</p>
          </div>
        </div>
        <span className="font-mono text-primary-400 font-semibold">{size}</span>
      </button>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/5"
          >
            <div className="p-6 bg-dark-900/50">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
