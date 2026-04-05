import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Radio, Target, CheckCircle, Clock, X, Users, Server } from 'lucide-react';
import {
  subscribeToNotifications, subscribeToDevices, subscribeToUsers,
  sendBroadcastNotification, sendTargetedNotification
} from '../services/firebaseService';

const fmt = (ts) => {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

const Notifications = () => {
  const [notifications, setNotifications] = useState({ broadcast: [], targeted: [] });
  const [devices, setDevices] = useState({});
  const [users, setUsers]     = useState({});

  // Form state
  const [mode, setMode]           = useState('broadcast'); // 'broadcast' | 'targeted'
  const [targetType, setTargetType] = useState('device');  // 'device' | 'user'
  const [target, setTarget]       = useState('');
  const [title, setTitle]         = useState('');
  const [message, setMessage]     = useState('');
  const [sending, setSending]     = useState(false);
  const [feedback, setFeedback]   = useState('');

  useEffect(() => {
    const unsubN = subscribeToNotifications(n => setNotifications(n));
    const unsubD = subscribeToDevices(d => setDevices(d || {}));
    const unsubU = subscribeToUsers(u => setUsers(u || {}));
    return () => { unsubN(); unsubD(); unsubU(); };
  }, []);

  const flash = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(''), 4000); };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    if (mode === 'targeted' && !target.trim()) return;
    setSending(true);
    try {
      if (mode === 'broadcast') {
        await sendBroadcastNotification(title.trim(), message.trim());
        flash('Broadcast notification queued successfully.');
      } else {
        await sendTargetedNotification(targetType, target.trim(), title.trim(), message.trim());
        flash('Targeted notification queued successfully.');
      }
      setTitle(''); setMessage(''); setTarget('');
    } catch (err) { flash('Error: ' + err.message); }
    finally { setSending(false); }
  };

  const allSent = [
    ...notifications.broadcast.map(n => ({ ...n, kind: 'Broadcast' })),
    ...notifications.targeted.map(n => ({ ...n, kind: `→ ${n.type === 'device' ? 'Device' : 'User'}` })),
  ].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white mb-1">Notification Control</h2>
        <p className="text-textMuted">Send broadcast alerts or targeted messages to specific users/devices.</p>
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="glass border border-primary/20 text-primary px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2">
            <CheckCircle size={16} />{feedback}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compose Panel */}
        <div className="glass rounded-2xl p-6 border border-white/5">
          <h3 className="text-white font-bold text-lg mb-5">Compose Notification</h3>

          {/* Mode Toggle */}
          <div className="flex rounded-xl overflow-hidden border border-white/10 mb-5">
            {[
              { key: 'broadcast', label: 'Broadcast', icon: <Radio size={15} /> },
              { key: 'targeted',  label: 'Targeted',  icon: <Target size={15} /> },
            ].map(m => (
              <button key={m.key} onClick={() => setMode(m.key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors ${
                  mode === m.key ? 'bg-primary text-background' : 'text-textMuted hover:text-white hover:bg-white/5'
                }`}>
                {m.icon}{m.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="space-y-4">
            {/* Targeted: type + target selector */}
            {mode === 'targeted' && (
              <div className="space-y-3">
                <div className="flex rounded-xl overflow-hidden border border-white/10">
                  {[
                    { key: 'device', label: 'Device', icon: <Server size={14} /> },
                    { key: 'user',   label: 'User',   icon: <Users size={14} /> },
                  ].map(t => (
                    <button key={t.key} type="button" onClick={() => { setTargetType(t.key); setTarget(''); }}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${
                        targetType === t.key ? 'bg-white/10 text-white' : 'text-textMuted hover:bg-white/5 hover:text-white'
                      }`}>
                      {t.icon}{t.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">
                    {targetType === 'device' ? 'Device ID' : 'User UID'}
                  </label>
                  <select value={target} onChange={e => setTarget(e.target.value)} required
                    className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 px-4 text-white outline-none focus:border-primary/50 text-sm font-sans cursor-pointer">
                    <option value="" className="bg-[#0f0f1a]">— Select {targetType === 'device' ? 'device' : 'user'} —</option>
                    {targetType === 'device'
                      ? Object.keys(devices).map(id => <option key={id} value={id} className="bg-[#0f0f1a]">{devices[id].deviceName || id}</option>)
                      : Object.keys(users).map(uid => <option key={uid} value={uid} className="bg-[#0f0f1a]">{uid.slice(0, 24)}…</option>)
                    }
                  </select>
                </div>
              </div>
            )}

            {mode === 'broadcast' && (
              <p className="text-xs text-textMuted bg-primary/5 border border-primary/10 px-3 py-2 rounded-lg">
                📢 Broadcast will be sent to <strong className="text-primary">all app users</strong>. The backend processes this from <code>/notifications/broadcast</code>.
              </p>
            )}

            {/* Title */}
            <div>
              <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">Notification Title</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Air Quality Alert" required
                className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-textMuted/50 outline-none focus:border-primary/50 text-sm" />
            </div>

            {/* Message */}
            <div>
              <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">Message</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} placeholder="Enter the notification body…" required
                className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-textMuted/50 outline-none focus:border-primary/50 text-sm resize-none" />
            </div>

            <motion.button type="submit" disabled={sending}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-50 transition-colors">
              {sending ? (
                <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />Sending…</>
              ) : (
                <><Send size={16} />Send Notification</>
              )}
            </motion.button>
          </form>
        </div>

        {/* History Panel */}
        <div className="glass rounded-2xl border border-white/5 flex flex-col">
          <div className="px-5 py-4 border-b border-white/5">
            <h3 className="text-white font-bold text-lg">Notification History</h3>
            <p className="text-textMuted text-xs">{allSent.length} total sent</p>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-white/5 max-h-[480px]">
            {allSent.length === 0 ? (
              <div className="p-10 text-center text-textMuted">
                <Send size={36} className="mx-auto mb-3 opacity-20" />
                <p className="text-sm">No notifications sent yet.</p>
              </div>
            ) : allSent.map((n, i) => (
              <motion.div key={n.id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="px-5 py-4 hover:bg-white/5 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${
                        n.kind === 'Broadcast'
                          ? 'bg-primary/10 text-primary border-primary/20'
                          : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                      }`}>{n.kind}</span>
                      <p className="text-white text-sm font-semibold truncate">{n.title}</p>
                    </div>
                    <p className="text-textMuted text-xs truncate">{n.message}</p>
                    {n.target && <p className="text-xs text-primary/70 mt-0.5 truncate">Target: {n.target}</p>}
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <span className={`text-xs flex items-center gap-1 ${n.sent ? 'text-green-400' : 'text-yellow-400'}`}>
                      {n.sent ? <CheckCircle size={12} /> : <Clock size={12} />}
                      {n.sent ? 'Sent' : 'Pending'}
                    </span>
                    <p className="text-xs text-textMuted mt-0.5">{fmt(n.timestamp)}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
