import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Download, ShieldCheck, Activity, Cpu, Wind, Droplets } from 'lucide-react';
import { subscribeToAppConfig } from '../services/firebaseService';

const Landing = () => {
  const navigate = useNavigate();
  const [apkConfig, setApkConfig] = useState({ apkUrl: '#', apkVersion: 'v1.0.0' });

  useEffect(() => {
    const unsub = subscribeToAppConfig(cfg => {
      if (cfg && cfg.apkUrl) setApkConfig(cfg);
    });
    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden text-textMain font-sans">
      {/* Dynamic Background */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary/10 blur-[150px] mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] rounded-full bg-accent/10 blur-[150px] mix-blend-screen" />
      </div>

      {/* Header */}
      <header className="px-6 py-6 md:px-12 md:py-8 flex justify-between items-center z-10 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center glow border border-primary/30 overflow-hidden relative">
            <img src="/logo.png" alt="Air pulse Logo" className="w-full h-full object-cover"/>
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-gradient hidden sm:block">AIR PULSE</h1>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/login')}
          className="flex items-center gap-2 bg-surface hover:bg-surface/80 text-primary py-2 px-5 rounded-full transition-colors border border-primary/20 text-sm font-semibold glow whitespace-nowrap"
        >
          <ShieldCheck size={18} />
          Admin Portal
        </motion.button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center z-10 max-w-5xl mx-auto py-12">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.6 }}
           className="mb-8 relative"
        >
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full -z-10" />
             <img src="/logo.png" alt="Air pulse" className="w-40 h-40 md:w-56 md:h-56 mx-auto drop-shadow-2xl mb-8" />
        </motion.div>
       

        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight tracking-tight text-white"
        >
          Next-Gen IoT Air Quality <br className="hidden md:block"/> Monitoring System
        </motion.h2>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-lg md:text-xl text-textMuted max-w-2xl mb-12"
        >
          Track PM2.5, harmful gases, temperature, and humidity in real-time. Breathe better with our advanced ESP32-powered sensors and sleek mobile dashboard.
        </motion.p>

        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 0.5, delay: 0.6 }}
        >
            <a 
            href={apkConfig.apkUrl || '#'}
            target={apkConfig.apkUrl && apkConfig.apkUrl !== '#' ? '_blank' : undefined}
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-primary to-accent text-background font-bold py-4 px-8 rounded-full shadow-lg hover:shadow-primary/30 transition-all text-lg"
            >
            <Download size={24} />
            Download APK ({apkConfig.apkVersion || 'v1.0.0'})
            </a>
            <p className="mt-4 text-xs text-textMuted">Requires Android 8.0+</p>
        </motion.div>
      </main>

      {/* Features Grid */}
      <section className="bg-surface/30 border-t border-white/5 py-16 px-6 z-10">
        <div className="max-w-7xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-12 text-gradient">System Specifications</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { icon: <Wind className="text-primary" size={28}/>, title: "Precision PM2.5", desc: "Laser scattering sensor for highly accurate particulate matter detection." },
                    { icon: <Activity className="text-accent" size={28}/>, title: "Gas Detection", desc: "MQ135 & MQ2 sensors for monitoring CO2, Smoke, and harmful VOCs." },
                    { icon: <Droplets className="text-blue-400" size={28}/>, title: "Climate Tracking", desc: "Real-time temperature and humidity tracking for complete comfort analysis." },
                    { icon: <Cpu className="text-purple-400" size={28}/>, title: "ESP32 Powered", desc: "Low-latency WiFi connected micro-controller with Firebase Realtime sync." },
                ].map((feature, idx) => (
                    <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: idx * 0.1 }}
                        className="glass-card p-6 flex flex-col items-center text-center group"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-surface border border-white/5 flex items-center justify-center mb-4 group-hover:glow transition-all">
                             {feature.icon}
                        </div>
                        <h4 className="font-semibold text-lg text-white mb-2">{feature.title}</h4>
                        <p className="text-sm text-textMuted">{feature.desc}</p>
                    </motion.div>
                ))}
            </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 text-center text-textMuted text-sm border-t border-white/5 bg-background z-10 w-full relative">
         <p>© {new Date().getFullYear()} Air pulse. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;
