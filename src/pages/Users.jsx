import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Smartphone, Search, Activity, ShieldOff, Shield, Unlink, AlertCircle } from 'lucide-react';
import { subscribeToUsers, subscribeToDevices, blockUser, unblockUser, resetUserDevice } from '../services/firebaseService';

const Users = () => {
  const [users, setUsers]     = useState({});
  const [devices, setDevices] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback]  = useState('');
  const [actionUid, setActionUid] = useState(null); // uid currently processing

  useEffect(() => {
    let uLoaded = false, dLoaded = false;
    const check = () => { if (uLoaded && dLoaded) setLoading(false); };
    const unsubU = subscribeToUsers(d => { setUsers(d || {}); uLoaded = true; check(); });
    const unsubD = subscribeToDevices(d => { setDevices(d || {}); dLoaded = true; check(); });
    return () => { unsubU(); unsubD(); };
  }, []);

  const flash = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(''), 3500); };

  const handleBlock = async (uid, isBlocked) => {
    setActionUid(uid);
    try {
      if (isBlocked) await unblockUser(uid);
      else await blockUser(uid);
      flash(`User ${isBlocked ? 'unblocked' : 'blocked'} successfully.`);
    } catch (err) { flash('Error: ' + err.message); }
    finally { setActionUid(null); }
  };

  const handleResetDevice = async (uid, deviceId) => {
    if (!window.confirm(`Unlink device "${deviceId}" from user ${uid.slice(0, 8)}…? The device will become unassigned.`)) return;
    setActionUid(uid);
    try {
      await resetUserDevice(uid, deviceId);
      flash('Device mapping reset successfully.');
    } catch (err) { flash('Error: ' + err.message); }
    finally { setActionUid(null); }
  };

  const filtered = Object.entries(users).filter(([uid, u]) =>
    uid.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.deviceId || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">User Management</h2>
          <p className="text-textMuted">View registered users, block/unblock access, and manage device links.</p>
        </div>
        <div className="glass p-3 flex flex-1 max-w-sm items-center gap-3">
          <Search size={20} className="text-textMuted ml-2" />
          <input type="text" placeholder="Search by UID or Device ID…" value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none text-white w-full placeholder-textMuted font-sans" />
        </div>
      </div>

      {/* Feedback Toast */}
      <AnimatePresence>
        {feedback && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="glass border border-primary/20 text-primary px-4 py-3 rounded-xl text-sm font-medium">
            {feedback}
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="w-full h-64 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden border border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface/50 border-b border-white/10 text-textMuted text-xs font-semibold uppercase tracking-wider">
                  <th className="p-5 pl-6">User UID</th>
                  <th className="p-5">Linked Device</th>
                  <th className="p-5">Live AQI</th>
                  <th className="p-5">Status</th>
                  <th className="p-5 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? filtered.map(([uid, user], idx) => {
                  const deviceId  = user.deviceId;
                  const devData   = deviceId ? devices[deviceId] : null;
                  const aqi       = devData?.liveData?.aqi;
                  const isBlocked = user.blocked === true;
                  const isBusy    = actionUid === uid;

                  return (
                    <motion.tr key={uid}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className={`border-b border-white/5 transition-colors ${isBlocked ? 'bg-red-500/5' : 'hover:bg-white/5'}`}
                    >
                      {/* UID */}
                      <td className="p-5 pl-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isBlocked ? 'bg-red-500/10 text-red-400' : 'bg-primary/10 text-primary'}`}>
                            {isBlocked ? <AlertCircle size={16} /> : <User size={16} />}
                          </div>
                          <span className="text-white font-medium text-sm truncate max-w-[180px]" title={uid}>{uid}</span>
                        </div>
                      </td>

                      {/* Device */}
                      <td className="p-5">
                        {deviceId ? (
                          <div className="flex items-center gap-2 text-primary">
                            <Smartphone size={15} className="flex-shrink-0" />
                            <span className="font-semibold text-sm truncate max-w-[140px]" title={deviceId}>{deviceId}</span>
                          </div>
                        ) : (
                          <span className="text-textMuted italic text-sm">No device linked</span>
                        )}
                      </td>

                      {/* AQI */}
                      <td className="p-5">
                        {aqi !== undefined ? (
                          <div className="flex items-center gap-2">
                            <Activity size={15} className={aqi > 100 ? 'text-red-400' : 'text-primary'} />
                            <span className={`font-bold text-sm ${aqi > 150 ? 'text-red-400' : aqi > 100 ? 'text-yellow-400' : 'text-primary'}`}>{aqi}</span>
                          </div>
                        ) : <span className="text-textMuted text-sm">—</span>}
                      </td>

                      {/* Status badge */}
                      <td className="p-5">
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
                          isBlocked
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-green-500/10 text-green-400 border-green-500/20'
                        }`}>
                          {isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-5 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Reset device mapping */}
                          {deviceId && (
                            <button onClick={() => handleResetDevice(uid, deviceId)} disabled={isBusy}
                              title="Unlink device from user"
                              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 transition-colors disabled:opacity-50">
                              <Unlink size={13} /> Unlink
                            </button>
                          )}
                          {/* Block / Unblock */}
                          <button onClick={() => handleBlock(uid, isBlocked)} disabled={isBusy}
                            title={isBlocked ? 'Unblock user' : 'Block user'}
                            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                              isBlocked
                                ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                                : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                            }`}>
                            {isBusy ? (
                              <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                            ) : isBlocked ? (
                              <><Shield size={13} /> Unblock</>
                            ) : (
                              <><ShieldOff size={13} /> Block</>
                            )}
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={5} className="p-14 text-center text-textMuted">
                      <User size={40} className="mx-auto mb-4 opacity-20" />
                      <p>No users found{searchTerm ? ` matching "${searchTerm}"` : ''}.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
