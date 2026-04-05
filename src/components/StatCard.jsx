import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon, colorClass = "text-primary", delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-card p-6 flex items-start justify-between group"
    >
      <div>
        <p className="text-sm font-medium text-textMuted mb-2">{title}</p>
        <h3 className="text-3xl font-bold text-textMain">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl bg-surface border border-white/5 group-hover:glow transition-all duration-300 ${colorClass}`}>
        {icon}
      </div>
    </motion.div>
  );
};

export default StatCard;
