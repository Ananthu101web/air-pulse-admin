import React from 'react';
import { motion } from 'framer-motion';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logoutAdmin } from '../services/firebaseService';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutAdmin();
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <nav className="h-16 glass sticky top-0 z-50 flex items-center justify-between px-6 mb-8 rounded-none border-t-0 border-x-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center glow border border-primary/30 overflow-hidden relative">
            <img src="/logo.png" alt="Air pulse Logo" className="w-full h-full object-cover"/>
        </div>
        <h1 className="text-xl font-bold tracking-wider text-gradient">AIR PULSE <span className="text-sm font-normal text-textMuted tracking-normal hidden sm:inline-block">Admin Dashboard</span></h1>
      </div>
      
      {currentUser && (
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 bg-surface rounded-full py-1.5 px-3 border border-white/5">
            <User size={16} className="text-primary" />
            <span className="text-sm text-textMain">{currentUser.email}</span>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-1.5 px-3 rounded-full transition-colors border border-red-500/20 text-sm font-medium"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </motion.button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
