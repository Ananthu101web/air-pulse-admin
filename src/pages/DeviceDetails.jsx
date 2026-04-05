import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Wind, Activity, Droplets, Thermometer, AlertCircle } from 'lucide-react';
import { subscribeToDevice } from '../services/firebaseService';

// Placeholder for a simple animated bar chart instead of a heavy library
const MiniChart = ({ value, max, colorClass, label }) => {
  const percentage = Math.min((value / max) * 100, 100);
  
  return (
    <div className="flex flex-col gap-2 mt-4">
      <div className="flex justify-between items-center text-xs text-textMuted">
        <span>0</span>
        <span className="font-semibold text-white">{value} {label}</span>
        <span>{max}</span>
      </div>
      <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, type: 'spring' }}
          className={`h-full rounded-full ${colorClass}`}
        />
      </div>
    </div>
  );
};

const DeviceDetails = () => {
  const { deviceId } = useParams();
  const navigate = useNavigate();
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToDevice(deviceId, (data) => {
      setDevice(data);
      setLoading(false);
    });
    return () => unsub();
  }, [deviceId]);

  if (loading) {
    return (
      <div className="w-full h-[60vh] flex items-center justify-center">
         <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-white mb-4">Device Not Found</h2>
        <p className="text-textMuted mb-8">The device {deviceId} does not exist or has been deleted.</p>
        <button 
          onClick={() => navigate('/devices')}
          className="bg-primary text-background px-6 py-2 rounded-xl font-medium"
        >
          Back to Devices
        </button>
      </div>
    );
  }

  const { liveData, status, ownerUid } = device;
  const aqi = liveData?.aqi || 0;
  
  const getAqiStatus = (val) => {
    if (val <= 50) return { text: 'Good', color: 'text-green-400', bg: 'bg-green-400' };
    if (val <= 100) return { text: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-400' };
    if (val <= 150) return { text: 'Unhealthy for Sensitive Groups', color: 'text-orange-400', bg: 'bg-orange-400' };
    if (val <= 200) return { text: 'Unhealthy', color: 'text-red-400', bg: 'bg-red-400' };
    if (val <= 300) return { text: 'Very Unhealthy', color: 'text-purple-400', bg: 'bg-purple-400' };
    return { text: 'Hazardous', color: 'text-rose-600', bg: 'bg-rose-600' };
  };

  const aqiInfo = getAqiStatus(aqi);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <button 
        onClick={() => navigate('/devices')}
        className="flex items-center gap-2 text-textMuted hover:text-primary transition-colors text-sm font-medium mb-4"
      >
        <ArrowLeft size={16} />
        Back to Devices
      </button>

      {/* Header Profile */}
      <div className="glass p-6 md:p-8 flex flex-col md:flex-row relative overflow-hidden justify-between items-start md:items-center gap-6">
         <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-3xl rounded-full pointer-events-none" />
         
         <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h2 className="text-3xl font-bold text-white break-all">{deviceId}</h2>
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium whitespace-nowrap ${
                    status === 'assigned' 
                    ? 'bg-primary/10 text-primary border-primary/20' 
                    : 'bg-surface text-textMuted border-white/10'
                }`}>
                    {status.toUpperCase()}
                </span>
            </div>
            <p className="text-textMuted text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Live Receiving Data
            </p>
            {ownerUid && (
                <p className="text-xs text-textMuted mt-4 opacity-70">Owned by: {ownerUid}</p>
            )}
         </div>

         {/* AQI Overview Circle */}
         <div className="flex flex-col items-center justify-center p-6 bg-surface/50 rounded-2xl border border-white/5 shadow-inner min-w-[200px]">
             <div className="text-xs font-bold text-textMuted tracking-widest uppercase mb-2">Overall AQI</div>
             <div className={`text-5xl font-black ${aqiInfo.color} drop-shadow-lg mb-2`}>{aqi}</div>
             <div className={`text-xs font-semibold px-3 py-1 rounded-full bg-surface border border-white/5 ${aqiInfo.color}`}>
                 {aqiInfo.text}
             </div>
         </div>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* PM 2.5 */}
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
        >
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-textMuted font-medium text-sm flex items-center gap-2">
                        <Wind size={16} /> Particulate Matter
                    </h3>
                    <div className="text-3xl font-bold text-white mt-1">{liveData?.pm25 || 0} <span className="text-sm text-textMuted font-normal">µg/m³</span></div>
                </div>
                <div className="p-2 bg-surface rounded-lg text-primary"><Wind size={20}/></div>
            </div>
            <MiniChart value={liveData?.pm25 || 0} max={500} colorClass="bg-primary" label="µg/m³" />
        </motion.div>

        {/* Temperature */}
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
        >
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-textMuted font-medium text-sm flex items-center gap-2">
                        <Thermometer size={16} /> Temperature
                    </h3>
                    <div className="text-3xl font-bold text-white mt-1">{liveData?.temperature || 0} <span className="text-sm text-textMuted font-normal">°C</span></div>
                </div>
                <div className="p-2 bg-surface rounded-lg text-orange-400"><Thermometer size={20}/></div>
            </div>
            <MiniChart value={liveData?.temperature || 0} max={60} colorClass="bg-orange-400" label="°C" />
        </motion.div>

        {/* Humidity */}
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
        >
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-textMuted font-medium text-sm flex items-center gap-2">
                        <Droplets size={16} /> Humidity
                    </h3>
                    <div className="text-3xl font-bold text-white mt-1">{liveData?.humidity || 0} <span className="text-sm text-textMuted font-normal">%</span></div>
                </div>
                <div className="p-2 bg-surface rounded-lg text-blue-400"><Droplets size={20}/></div>
            </div>
            <MiniChart value={liveData?.humidity || 0} max={100} colorClass="bg-blue-400" label="%" />
        </motion.div>
      </div>

      {/* Gas Sensors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {/* MQ135 */}
         <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass p-6"
        >
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <AlertCircle size={20} className="text-accent" /> MQ135 Sensor (Air Quality)
            </h3>
            <div className="flex items-end gap-4 mb-4">
                <div className="text-4xl font-bold text-white">{liveData?.mq135 || 0}</div>
                <div className="text-textMuted mb-1 pb-1">ppm (estimated)</div>
            </div>
            <p className="text-sm text-textMuted mb-6">Detects NH3, NOx, alcohol, Benzene, smoke, CO2, etc.</p>
            <MiniChart value={liveData?.mq135 || 0} max={1000} colorClass="bg-accent" label="ppm" />
        </motion.div>

        {/* MQ2 */}
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass p-6"
        >
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <AlertCircle size={20} className="text-rose-400" /> MQ2 Sensor (Combustible Gas)
            </h3>
            <div className="flex items-end gap-4 mb-4">
                <div className="text-4xl font-bold text-white">{liveData?.mq2 || 0}</div>
                <div className="text-textMuted mb-1 pb-1">ppm (estimated)</div>
            </div>
            <p className="text-sm text-textMuted mb-6">Detects LPG, i-butane, propane, methane, alcohol, Hydrogen, smoke.</p>
            <MiniChart value={liveData?.mq2 || 0} max={1000} colorClass="bg-rose-400" label="ppm" />
        </motion.div>
      </div>

      <div className="text-center text-xs text-textMuted pt-8 opacity-50">
          Last Updated: {liveData?.timestamp ? new Date(liveData.timestamp).toLocaleString() : 'Never'}
      </div>
    </div>
  );
};

export default DeviceDetails;
