import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Wifi, WifiOff, Clock, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { subscribeToDevices, subscribeToLogs } from '../services/firebaseService';

const STALE_MS = 10 * 60 * 1000; // 10 minutes

const fmt = (ts) => {
  if (!ts) return '—';
  const d = new Date(ts);
  const diff = Date.now() - ts;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.round(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.round(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const logLevelConfig = {
  error: { color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: <AlertCircle size={14} /> },
  warn:  { color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', icon: <AlertCircle size={14} /> },
  info:  { color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: <Info size={14} /> },
};
const getLevelCfg = (level = 'info') => logLevelConfig[level.toLowerCase()] || logLevelConfig.info;

const Logs = () => {
  const [devices, setDevices] = useState({});
  const [logs, setLogs]       = useState([]);
  const [loadingDev, setLoadingDev] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [tab, setTab] = useState('devices'); // 'devices' | 'logs'

  useEffect(() => {
    const unsubD = subscribeToDevices(d => { setDevices(d || {}); setLoadingDev(false); });
    const unsubL = subscribeToLogs(l => { setLogs(l); setLoadingLogs(false); });
    return () => { unsubD(); unsubL(); };
  }, []);

  const deviceList = Object.entries(devices);
  const now = Date.now();
  const stale  = deviceList.filter(([, d]) => d.liveData?.timestamp && (now - d.liveData.timestamp) > STALE_MS);
  const online = deviceList.filter(([, d]) => d.liveData?.timestamp && (now - d.liveData.timestamp) <= STALE_MS);
  const noData = deviceList.filter(([, d]) => !d.liveData?.timestamp);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-1">Logs & Debug</h2>
        <p className="text-textMuted">Monitor device connectivity and system event logs.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Online',     value: online.length, color: 'text-green-400',  Icon: Wifi },
          { label: 'Stale/Lost', value: stale.length,  color: 'text-red-400',    Icon: WifiOff },
          { label: 'No Data',    value: noData.length,  color: 'text-textMuted', Icon: Clock },
        ].map(s => (
          <div key={s.label} className="glass rounded-xl p-4 border border-white/5 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg bg-surface flex items-center justify-center ${s.color}`}>
              <s.Icon size={18} />
            </div>
            <div>
              <p className="text-textMuted text-xs">{s.label}</p>
              <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-1">
        {['devices', 'logs'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-semibold capitalize rounded-t-lg transition-colors ${
              tab === t ? 'text-primary border-b-2 border-primary' : 'text-textMuted hover:text-white'
            }`}>
            {t === 'devices' ? 'Device Last Seen' : 'System Logs'}
          </button>
        ))}
      </div>

      {/* Device Last Seen Tab */}
      {tab === 'devices' && (
        loadingDev ? (
          <div className="h-40 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : deviceList.length === 0 ? (
          <p className="text-textMuted text-center py-12">No devices registered.</p>
        ) : (
          <div className="glass rounded-2xl overflow-hidden border border-white/5">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface/50 text-textMuted text-xs font-semibold uppercase tracking-wider border-b border-white/10">
                    <th className="p-5 pl-6">Device</th>
                    <th className="p-5">Status</th>
                    <th className="p-5">Last Seen</th>
                    <th className="p-5 pr-6">Live AQI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <AnimatePresence>
                    {deviceList.map(([id, d], i) => {
                      const ts = d.liveData?.timestamp;
                      const diff = ts ? now - ts : null;
                      const isOnline = diff !== null && diff <= STALE_MS;
                      const isStale  = diff !== null && diff > STALE_MS;
                      return (
                        <motion.tr key={id}
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                          className="hover:bg-white/5 transition-colors">
                          <td className="p-5 pl-6">
                            <p className="text-white font-semibold text-sm">{d.deviceName || id}</p>
                            <p className="text-textMuted text-xs">{id}</p>
                          </td>
                          <td className="p-5">
                            {isOnline ? (
                              <span className="flex items-center gap-1.5 text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full font-medium w-fit">
                                <CheckCircle size={12} /> Online
                              </span>
                            ) : isStale ? (
                              <span className="flex items-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full font-medium w-fit">
                                <WifiOff size={12} /> Lost Connection
                              </span>
                            ) : (
                              <span className="text-xs text-textMuted">No data</span>
                            )}
                          </td>
                          <td className="p-5">
                            <span className={`text-sm ${isStale ? 'text-red-400' : 'text-white'}`}>{fmt(ts)}</span>
                            {isStale && diff && (
                              <p className="text-xs text-textMuted">{Math.round(diff / 60000)}m offline</p>
                            )}
                          </td>
                          <td className="p-5 pr-6">
                            <span className={`font-bold text-sm ${d.liveData?.aqi !== undefined ? 'text-white' : 'text-textMuted'}`}>
                              {d.liveData?.aqi !== undefined ? d.liveData.aqi : '—'}
                            </span>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* System Logs Tab */}
      {tab === 'logs' && (
        loadingLogs ? (
          <div className="h-40 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="glass rounded-2xl p-14 text-center text-textMuted border border-white/5">
            <Terminal size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium">No system logs found.</p>
            <p className="text-xs mt-1">Logs appear when the backend writes to <code className="text-primary">/logs</code> in Firebase.</p>
          </div>
        ) : (
          <div className="glass rounded-2xl overflow-hidden border border-white/5 font-mono text-sm">
            <div className="px-5 py-3 border-b border-white/5 flex items-center gap-2">
              <Terminal size={16} className="text-primary" />
              <span className="text-textMuted text-xs">{logs.length} log entries — newest first</span>
            </div>
            <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
              {logs.map((log, i) => {
                const cfg = getLevelCfg(log.level);
                return (
                  <motion.div key={log.id || i}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="flex items-start gap-3 px-5 py-3 hover:bg-white/5 transition-colors">
                    <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded border font-medium flex-shrink-0 mt-0.5 ${cfg.color}`}>
                      {cfg.icon} {(log.level || 'info').toUpperCase()}
                    </span>
                    <span className="text-white/80 flex-1 text-xs leading-relaxed break-all">{log.message}</span>
                    <span className="text-textMuted text-xs flex-shrink-0">{fmt(log.timestamp)}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default Logs;
