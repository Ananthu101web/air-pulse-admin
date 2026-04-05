import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Server, Users, Bell, BarChart2,
  Terminal, Download, Send
} from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard',      path: '/dashboard',      icon: <LayoutDashboard size={20} /> },
    { name: 'Devices',        path: '/devices',        icon: <Server size={20} /> },
    { name: 'Users',          path: '/users',          icon: <Users size={20} /> },
    { name: 'Alerts',         path: '/alerts',         icon: <Bell size={20} /> },
    { name: 'Analytics',      path: '/analytics',      icon: <BarChart2 size={20} /> },
    { name: 'Logs',           path: '/logs',           icon: <Terminal size={20} /> },
    { name: 'Notifications',  path: '/notifications',  icon: <Send size={20} /> },
    { name: 'APK Manager',    path: '/apk-manager',    icon: <Download size={20} /> },
  ];

  return (
    <div className="w-64 flex-shrink-0 border-r border-white/5 bg-surface/30 hidden md:block backdrop-blur-sm min-h-[calc(100vh-4rem)]">
      <div className="p-4 py-6 flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                isActive
                  ? 'bg-primary/10 text-primary border border-primary/20 glow'
                  : 'text-textMuted hover:bg-white/5 hover:text-textMain'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {item.icon}
                <span>{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 w-1 h-8 bg-primary rounded-r-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
