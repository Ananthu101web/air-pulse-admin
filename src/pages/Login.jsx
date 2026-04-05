import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import { loginAdmin } from '../services/firebaseService';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await loginAdmin(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to sign in. Please check your credentials.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/10 blur-[150px] mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-accent/10 blur-[150px] mix-blend-screen pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md glass p-8 md:p-10 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-full bg-surface flex items-center justify-center glow border border-primary/30 overflow-hidden mb-6">
            <img src="/logo.png" alt="Air pulse Logo" className="w-full h-full object-cover"/>
          </div>
          <h1 className="text-3xl font-bold tracking-wider text-gradient mb-2">AIR PULSE</h1>
          <p className="text-textMuted text-sm">Admin Dashboard Portal</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-6"
          >
            <AlertCircle size={16} className="flex-shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-5 flex flex-col">
          <div className="space-y-1 relative">
            <label className="text-xs font-semibold text-textMuted uppercase tracking-wider ml-1">Admin Email</label>
            <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-textMain placeholder-textMuted/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-sans"
                  placeholder="admin@airpulse.com"
                  required
                />
            </div>
          </div>

          <div className="space-y-1 relative">
            <label className="text-xs font-semibold text-textMuted uppercase tracking-wider ml-1">Password</label>
             <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-textMain placeholder-textMuted/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-sans"
                  placeholder="••••••••"
                  required
                />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-primary to-accent text-background font-bold py-3 rounded-xl shadow-lg mt-4 disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-primary/20 transition-all"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </motion.button>
        </form>
        
         <div className="mt-8 text-center">
            <button onClick={() => navigate('/')} className="text-sm text-textMuted hover:text-primary transition-colors">
              &larr; Back to Main Site
            </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
