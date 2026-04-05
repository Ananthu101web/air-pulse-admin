import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart2, TrendingUp, Wind, AlertTriangle } from 'lucide-react';
import { subscribeToDevices, subscribeToDeviceHistory } from '../services/firebaseService';

// Tiny SVG sparkline — pure, no deps
const Sparkline = ({ data, color = '#7c3aed', height = 60, width = 300 }) => {
  if (!data || data.length < 2) return <p className="text-textMuted text-xs italic">Not enough data</p>;
  const values = data.map(d => d.aqi || 0);
  const min = Math.min(...values);
  const max = Math.max(...values) || 1;
  const pad = 4;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / (max - min || 1)) * (height - pad * 2);
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`${pad},${height} ` + pts + ` ${width - pad},${height}`}
        fill={`url(#grad-${color.replace('#','')})`}
      />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {/* last dot */}
      {(() => { const last = pts.split(' ').pop().split(','); return <circle cx={last[0]} cy={last[1]} r="3" fill={color} />; })()}
    </svg>
  );
};

const HistoryCard = ({ deviceId, deviceName }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToDeviceHistory(deviceId, data => { setHistory(data); setLoading(false); });
    return () => unsub();
  }, [deviceId]);

  const last24h = history.slice(-48); // up to 48 readings
  const avgAqi = last24h.length ? Math.round(last24h.reduce((s, d) => s + (d.aqi || 0), 0) / last24h.length) : null;
  const maxAqi = last24h.length ? Math.max(...last24h.map(d => d.aqi || 0)) : null;

  return (
    <div className="glass rounded-2xl p-5 border border-white/5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-white font-bold text-base truncate">{deviceName || deviceId}</p>
          <p className="text-textMuted text-xs truncate">{deviceId}</p>
        </div>
        <div className="text-right flex-shrink-0 ml-2">
          {avgAqi !== null && (
            <p className={`text-2xl font-extrabold ${avgAqi > 150 ? 'text-red-400' : avgAqi > 100 ? 'text-yellow-400' : 'text-primary'}`}>{avgAqi}</p>
          )}
          <p className="text-xs text-textMuted">Avg AQI</p>
        </div>
      </div>
      {loading ? (
        <div className="h-14 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <Sparkline data={last24h} color={avgAqi > 150 ? '#f87171' : avgAqi > 100 ? '#fbbf24' : '#7c3aed'} />
      )}
      {maxAqi !== null && (
        <p className="text-xs text-textMuted mt-2">Peak: <span className="text-white font-semibold">{maxAqi}</span> · {last24h.length} readings</p>
      )}
    </div>
  );
};

const Analytics = () => {
  const [devices, setDevices] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToDevices(d => { setDevices(d || {}); setLoading(false); });
    return () => unsub();
  }, []);

  const deviceList = Object.entries(devices);
  const activeDevices = deviceList.filter(([, d]) => d.liveData?.aqi !== undefined);

  // Ranked by current AQI desc
  const ranked = [...activeDevices]
    .sort(([, a], [, b]) => (b.liveData?.aqi || 0) - (a.liveData?.aqi || 0))
    .slice(0, 5);

  const totalDevices = deviceList.length;
  const avgAqi = activeDevices.length
    ? Math.round(activeDevices.reduce((s, [, d]) => s + (d.liveData?.aqi || 0), 0) / activeDevices.length)
    : 0;
  const pollutedCount = activeDevices.filter(([, d]) => (d.liveData?.aqi || 0) > 150).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white mb-1">Analytics</h2>
        <p className="text-textMuted">Real-time AQI trends, device rankings and air quality overview.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Devices',   value: totalDevices,       icon: <Wind size={20} />,         color: 'text-primary'    },
          { label: 'Active Devices',  value: activeDevices.length, icon: <BarChart2 size={20} />,  color: 'text-green-400'  },
          { label: 'Average AQI',     value: avgAqi || '—',      icon: <TrendingUp size={20} />,   color: 'text-yellow-400' },
          { label: 'Polluted (>150)', value: pollutedCount,      icon: <AlertTriangle size={20} />, color: 'text-red-400'   },
        ].map(k => (
          <motion.div key={k.label} whileHover={{ y: -2 }}
            className="glass rounded-xl p-4 border border-white/5 flex gap-4 items-center">
            <div className={`w-10 h-10 rounded-xl bg-surface flex items-center justify-center ${k.color} flex-shrink-0`}>{k.icon}</div>
            <div>
              <p className="text-textMuted text-xs mb-0.5">{k.label}</p>
              <p className={`text-2xl font-extrabold ${k.color}`}>{k.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Top Polluters */}
      {ranked.length > 0 && (
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5">
            <h3 className="text-white font-bold text-lg">Top Polluted Devices</h3>
            <p className="text-textMuted text-xs">Ranked by current live AQI</p>
          </div>
          <div className="divide-y divide-white/5">
            {ranked.map(([id, d], i) => {
              const aqi = d.liveData?.aqi || 0;
              const pct = Math.min(100, (aqi / 300) * 100);
              const barColor = aqi > 200 ? 'bg-red-500' : aqi > 150 ? 'bg-orange-500' : aqi > 100 ? 'bg-yellow-500' : 'bg-primary';
              return (
                <motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 px-5 py-4">
                  <span className="text-textMuted text-xs w-5 text-right flex-shrink-0">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{d.deviceName || id}</p>
                    <div className="mt-1.5 h-2 rounded-full bg-white/5 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                        className={`h-full rounded-full ${barColor}`} />
                    </div>
                  </div>
                  <span className={`font-extrabold text-lg flex-shrink-0 ml-2 ${aqi > 150 ? 'text-red-400' : aqi > 100 ? 'text-yellow-400' : 'text-primary'}`}>{aqi}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* History Charts */}
      <div>
        <h3 className="text-white font-bold text-xl mb-4">AQI History (per device)</h3>
        {loading ? (
          <div className="h-40 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : deviceList.length === 0 ? (
          <p className="text-textMuted text-center py-12">No devices registered.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {deviceList.map(([id, d]) => (
              <HistoryCard key={id} deviceId={id} deviceName={d.deviceName} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
