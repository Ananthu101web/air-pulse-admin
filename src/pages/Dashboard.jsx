import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Server, Users, AlertTriangle } from 'lucide-react';
import StatCard from '../components/StatCard';
import DeviceCard from '../components/DeviceCard';
import { subscribeToDevices, subscribeToUsers } from '../services/firebaseService';

const Dashboard = () => {
  const [devices, setDevices] = useState({});
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let devicesLoaded = false;
    let usersLoaded = false;

    const checkLoading = () => {
        if(devicesLoaded && usersLoaded) setLoading(false);
    }

    const unsubDevices = subscribeToDevices((data) => {
      setDevices(data || {});
      devicesLoaded = true;
      checkLoading();
    });

    const unsubUsers = subscribeToUsers((data) => {
      setUsers(data || {});
      usersLoaded = true;
      checkLoading();
    });

    return () => {
      unsubDevices();
      unsubUsers();
    };
  }, []);

  const deviceEntries = Object.entries(devices);
  const totalDevices = deviceEntries.length;
  const assignedDevices = deviceEntries.filter(([_, d]) => d.status === 'assigned').length;
  const unassignedDevices = totalDevices - assignedDevices;
  const totalUsers = Object.keys(users).length;
  
  // High AQI warning count
  const highAqiCount = deviceEntries.filter(([_, d]) => (d.liveData?.aqi || 0) > 100).length;

  if (loading) {
      return (
          <div className="w-full h-64 flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
      )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h2>
          <p className="text-textMuted">Monitor your Air pulse device network and system health.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Devices" 
          value={totalDevices} 
          icon={<Server size={24} />} 
          colorClass="text-accent"
          delay={0.1}
        />
        <StatCard 
          title="Assigned Devices" 
          value={assignedDevices} 
          icon={<Activity size={24} />} 
          colorClass="text-primary"
          delay={0.2}
        />
        <StatCard 
          title="Total Users" 
          value={totalUsers} 
          icon={<Users size={24} />} 
          colorClass="text-purple-400"
          delay={0.3}
        />
        <StatCard 
          title="High AQI Alerts" 
          value={highAqiCount} 
          icon={<AlertTriangle size={24} />} 
          colorClass={highAqiCount > 0 ? "text-red-400" : "text-green-400"}
          delay={0.4}
        />
      </div>

      <div className="mt-12">
        <h3 className="text-xl font-bold text-white mb-6 border-b border-white/5 pb-4">Active Devices Network</h3>
        {deviceEntries.length > 0 ? (
           <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ duration: 0.5, delay: 0.5 }}
           className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
         >
           {deviceEntries.slice(0, 8).map(([id, device], index) => (
             <DeviceCard key={id} id={id} device={device} />
           ))}
         </motion.div>
        ) : (
            <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
                <Server size={48} className="text-textMuted mb-4 opacity-50" />
                <h4 className="text-lg font-medium text-white mb-2">No Devices Found</h4>
                <p className="text-textMuted text-sm">Create a new device in the Devices tab to get started.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
