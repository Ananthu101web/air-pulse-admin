import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Filter, Search, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { subscribeToAlerts } from '../services/firebaseService';

const SEVERITY_CONFIG = {
  dangerous: { label: 'Dangerous', color: 'bg-red-500/10 text-red-400 border-red-500/20',    icon: <AlertTriangle size={14} /> },
  cooking:   { label: 'Cooking',   color: 'bg-orange-500/10 text-orange-400 border-orange-500/20', icon: <AlertCircle size={14} /> },
  normal:    { label: 'Normal',    color: 'bg-green-500/10 text-green-400 border-green-500/20',   icon: <Info size={14} /> },
};

const getSeverityConfig = (severity = '') => {
  const key = severity.toLowerCase();
  return SEVERITY_CONFIG[key] || { label: severity || 'Unknown', color: 'bg-surface/50 text-textMuted border-white/10', icon: <Info size={14} /> };
};

const fmt = (ts) => {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

const Alerts = () => {
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [deviceFilter, setDeviceFilter]     = useState('all');

  useEffect(() => {
    const unsub = subscribeToAlerts(data => { setAlerts(data); setLoading(false); });
    return () => unsub();
  }, []);

  const devices = [...new Set(alerts.map(a => a.deviceId).filter(Boolean))];

  const filtered = alerts.filter(a => {
    const matchSeverity = severityFilter === 'all' || (a.severity || '').toLowerCase() === severityFilter;
    const matchDevice   = deviceFilter   === 'all' || a.deviceId === deviceFilter;
    const matchSearch   = !search || 
      (a.deviceId || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.userId   || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.message  || '').toLowerCase().includes(search.toLowerCase());
    return matchSeverity && matchDevice && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-1">Alert Monitoring</h2>
        <p className="text-textMuted">Real-time alerts from all AQI devices — filtered by severity, device, or keyword.</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Alerts',   value: alerts.length,                                  color: 'text-primary' },
          { label: 'Dangerous',      value: alerts.filter(a => (a.severity||'').toLowerCase() === 'dangerous').length, color: 'text-red-400' },
          { label: 'Cooking',        value: alerts.filter(a => (a.severity||'').toLowerCase() === 'cooking').length,   color: 'text-orange-400' },
          { label: 'Normal',         value: alerts.filter(a => (a.severity||'').toLowerCase() === 'normal').length,    color: 'text-green-400' },
        ].map(s => (
          <motion.div key={s.label} whileHover={{ y: -2 }}
            className="glass rounded-xl p-4 border border-white/5">
            <p className="text-textMuted text-xs font-medium mb-1">{s.label}</p>
            <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="glass p-3 flex items-center gap-2 flex-1">
          <Search size={18} className="text-textMuted ml-1" />
          <input type="text" placeholder="Search device, user, message…" value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-white w-full placeholder-textMuted text-sm font-sans" />
          {search && <button onClick={() => setSearch('')}><X size={16} className="text-textMuted hover:text-white" /></button>}
        </div>

        <div className="glass p-3 flex items-center gap-2">
          <Filter size={18} className="text-textMuted ml-1 flex-shrink-0" />
          <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}
            className="bg-transparent border-none outline-none text-white text-sm font-sans cursor-pointer">
            <option value="all"       className="bg-[#0f0f1a]">All Severities</option>
            <option value="dangerous" className="bg-[#0f0f1a]">Dangerous</option>
            <option value="cooking"   className="bg-[#0f0f1a]">Cooking</option>
            <option value="normal"    className="bg-[#0f0f1a]">Normal</option>
          </select>
        </div>

        <div className="glass p-3 flex items-center gap-2">
          <Bell size={18} className="text-textMuted ml-1 flex-shrink-0" />
          <select value={deviceFilter} onChange={e => setDeviceFilter(e.target.value)}
            className="bg-transparent border-none outline-none text-white text-sm font-sans cursor-pointer max-w-[180px]">
            <option value="all" className="bg-[#0f0f1a]">All Devices</option>
            {devices.map(d => <option key={d} value={d} className="bg-[#0f0f1a]">{d}</option>)}
          </select>
        </div>
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center text-textMuted border border-white/5">
          <Bell size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg font-medium">No alerts found.</p>
          <p className="text-sm mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((alert, i) => {
              const cfg = getSeverityConfig(alert.severity);
              return (
                <motion.div key={alert.id || i}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }} transition={{ delay: i * 0.02 }}
                  className="glass rounded-xl px-5 py-4 border border-white/5 hover:border-white/10 transition-colors flex items-start gap-4"
                >
                  {/* Severity badge */}
                  <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium flex-shrink-0 mt-0.5 ${cfg.color}`}>
                    {cfg.icon} {cfg.label}
                  </span>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium mb-0.5 truncate">{alert.message || 'No message'}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-textMuted">
                      {alert.deviceId && <span>Device: <span className="text-primary font-medium">{alert.deviceId}</span></span>}
                      {alert.userId   && <span>User: <span className="text-white/70">{alert.userId.slice(0, 12)}…</span></span>}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <span className="text-xs text-textMuted flex-shrink-0">{fmt(alert.timestamp)}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <p className="text-xs text-textMuted text-center pt-2">Showing {filtered.length} of {alerts.length} alerts</p>
        </div>
      )}
    </div>
  );
};

export default Alerts;
