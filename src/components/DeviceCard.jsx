import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Wind, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DeviceCard = ({ device, id }) => {
  const navigate = useNavigate();
  const { status, liveData } = device;
  const isAssigned = status === 'assigned';
  const aqi = liveData?.aqi || 0;

  const getAqiColor = (val) => {
    if (val <= 50) return 'text-green-400';
    if (val <= 100) return 'text-yellow-400';
    if (val <= 150) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="glass-card p-5 cursor-pointer flex flex-col justify-between"
      onClick={() => navigate(`/devices/${id}`)}
    >
      <div className="flex justify-between items-start mb-4 gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-lg text-white font-sans truncate" title={id}>{id}</h4>
          <div className="flex items-center gap-1 mt-1">
             {isAssigned ? (
               <span className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20"><CheckCircle2 size={12}/> Assigned</span>
             ) : (
                <span className="flex items-center gap-1 text-xs text-textMuted bg-surface px-2 py-0.5 rounded-full border border-white/10">Unassigned</span>
             )}
          </div>
        </div>
        <div className={`text-2xl font-bold flex flex-col items-end ${getAqiColor(aqi)}`}>
           {aqi}
           <span className="text-[10px] text-textMuted font-medium uppercase tracking-wider">AQI</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/5">
        <div className="flex items-center gap-2">
            <Wind size={16} className="text-textMuted" />
            <div className="flex flex-col">
               <span className="text-xs text-textMuted">PM2.5</span>
               <span className="text-sm font-semibold text-white">{liveData?.pm25 || 0}</span>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-textMuted" />
            <div className="flex flex-col">
               <span className="text-xs text-textMuted">Gas (MQ135)</span>
               <span className="text-sm font-semibold text-white">{liveData?.mq135 || 0}</span>
            </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DeviceCard;
