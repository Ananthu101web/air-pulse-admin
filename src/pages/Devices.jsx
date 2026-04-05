import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Trash2, UserCheck, UserX, Edit3, X, Check,
  Link2, Unlink, Power, PowerOff
} from 'lucide-react';
import {
  subscribeToDevices, subscribeToUsers,
  createDevice, deleteDevice,
  updateDeviceName, deactivateDevice, activateDevice,
  assignDeviceToUser, unassignDevice
} from '../services/firebaseService';

const statusColors = {
  assigned:   'bg-green-500/10 text-green-400 border-green-500/20',
  unassigned: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  inactive:   'bg-red-500/10 text-red-400 border-red-500/20',
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      className="glass max-w-md w-full p-6 shadow-2xl border border-white/10 rounded-2xl"
    >
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <button onClick={onClose} className="p-1.5 text-textMuted hover:text-white rounded-lg hover:bg-white/5 transition-colors">
          <X size={18} />
        </button>
      </div>
      {children}
    </motion.div>
  </div>
);

const Devices = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState({});
  const [users, setUsers]   = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [registerModal, setRegisterModal] = useState(false);
  const [renameModal, setRenameModal]     = useState(null); // deviceId
  const [assignModal, setAssignModal]     = useState(null); // deviceId
  const [newDeviceId, setNewDeviceId]     = useState('');
  const [newName, setNewName]             = useState('');
  const [assignUid, setAssignUid]         = useState('');
  const [submitting, setSubmitting]       = useState(false);
  const [feedback, setFeedback]           = useState('');

  useEffect(() => {
    let devLoaded = false, usersLoaded = false;
    const checkDone = () => { if (devLoaded && usersLoaded) setLoading(false); };
    const unsubDevices = subscribeToDevices(d => { setDevices(d || {}); devLoaded = true; checkDone(); });
    const unsubUsers   = subscribeToUsers(u => { setUsers(u || {}); usersLoaded = true; checkDone(); });
    return () => { unsubDevices(); unsubUsers(); };
  }, []);

  const flash = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(''), 3000); };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newDeviceId.trim()) return;
    setSubmitting(true);
    try {
      await createDevice(newDeviceId.trim());
      setRegisterModal(false);
      setNewDeviceId('');
      flash('Device registered successfully.');
    } catch (err) { flash('Error: ' + err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete device ${id}? This cannot be undone.`)) return;
    try { await deleteDevice(id); flash(`Device ${id} deleted.`); }
    catch (err) { flash('Error: ' + err.message); }
  };

  const handleRename = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSubmitting(true);
    try {
      await updateDeviceName(renameModal, newName.trim());
      setRenameModal(null); setNewName('');
      flash('Device name updated.');
    } catch (err) { flash('Error: ' + err.message); }
    finally { setSubmitting(false); }
  };

  const handleToggleActive = async (id, currentStatus, e) => {
    e.stopPropagation();
    try {
      if (currentStatus === 'inactive') await activateDevice(id);
      else await deactivateDevice(id);
    } catch (err) { flash('Error: ' + err.message); }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignUid.trim()) return;
    setSubmitting(true);
    try {
      await assignDeviceToUser(assignModal, assignUid.trim());
      setAssignModal(null); setAssignUid('');
      flash('Device assigned to user.');
    } catch (err) { flash('Error: ' + err.message); }
    finally { setSubmitting(false); }
  };

  const handleUnassign = async (id, ownerUid, e) => {
    e.stopPropagation();
    if (!window.confirm(`Unassign device ${id} from its user?`)) return;
    try {
      await unassignDevice(id, ownerUid);
      flash('Device unassigned.');
    } catch (err) { flash('Error: ' + err.message); }
  };

  const filtered = Object.entries(devices).filter(([id, d]) =>
    id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (d.deviceName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Device Management</h2>
          <p className="text-textMuted">Register, assign, rename, and control ESP32 AQI devices.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={() => setRegisterModal(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primaryHover text-background font-bold py-2.5 px-6 rounded-xl transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={20} /><span>Register Device</span>
        </motion.button>
      </div>

      {/* Feedback Toast */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="glass border border-primary/20 text-primary px-4 py-3 rounded-xl text-sm font-medium"
          >
            {feedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search */}
      <div className="glass p-4 flex items-center gap-3">
        <Search size={20} className="text-textMuted ml-2" />
        <input
          type="text" placeholder="Search by Device ID or Name..."
          value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-white w-full placeholder-textMuted font-sans"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="w-full h-64 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence>
            {filtered.map(([id, device]) => {
              const status = device.status || 'unassigned';
              const name   = device.deviceName || id;
              const aqi    = device.liveData?.aqi;
              return (
                <motion.div
                  key={id} layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => navigate(`/devices/${id}`)}
                  className="glass rounded-2xl p-5 border border-white/5 hover:border-primary/20 transition-all cursor-pointer group flex flex-col gap-3"
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <p className="font-bold text-white text-base truncate" title={name}>{name}</p>
                      <p className="text-xs text-textMuted truncate" title={id}>{id}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ml-2 ${statusColors[status] || statusColors.unassigned}`}>
                      {status}
                    </span>
                  </div>

                  {/* AQI */}
                  <div className="flex items-center gap-2">
                    <span className="text-textMuted text-xs">AQI</span>
                    <span className={`text-2xl font-extrabold ${aqi !== undefined ? (aqi > 150 ? 'text-red-400' : aqi > 100 ? 'text-yellow-400' : 'text-primary') : 'text-textMuted'}`}>
                      {aqi !== undefined ? aqi : '—'}
                    </span>
                  </div>

                  {/* Owner */}
                  {device.ownerUid && (
                    <p className="text-xs text-textMuted truncate" title={device.ownerUid}>
                      👤 {device.ownerUid}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap mt-auto pt-2 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Rename */}
                    <button
                      onClick={e => { e.stopPropagation(); setNewName(name); setRenameModal(id); }}
                      title="Rename device"
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-white/5 text-textMuted hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <Edit3 size={13} /> Rename
                    </button>

                    {/* Assign / Unassign */}
                    {device.ownerUid ? (
                      <button
                        onClick={e => handleUnassign(id, device.ownerUid, e)}
                        title="Unassign from user"
                        className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 transition-colors"
                      >
                        <Unlink size={13} /> Unassign
                      </button>
                    ) : (
                      <button
                        onClick={e => { e.stopPropagation(); setAssignUid(''); setAssignModal(id); }}
                        title="Assign to user"
                        className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                      >
                        <Link2 size={13} /> Assign
                      </button>
                    )}

                    {/* Activate / Deactivate */}
                    <button
                      onClick={e => handleToggleActive(id, status, e)}
                      title={status === 'inactive' ? 'Activate device' : 'Deactivate device'}
                      className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-colors ${
                        status === 'inactive'
                          ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20'
                      }`}
                    >
                      {status === 'inactive' ? <><Power size={13} /> Activate</> : <><PowerOff size={13} /> Deactivate</>}
                    </button>

                    {/* Delete */}
                    <button
                      onClick={e => handleDelete(id, e)}
                      title="Delete device"
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors ml-auto"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filtered.length === 0 && !loading && (
            <div className="col-span-full py-16 text-center text-textMuted">
              No devices found{searchTerm ? ` matching "${searchTerm}"` : ''}.
            </div>
          )}
        </div>
      )}

      {/* ─── Modals ─── */}
      <AnimatePresence>
        {registerModal && (
          <Modal title="Register New Device" onClose={() => setRegisterModal(false)}>
            <p className="text-sm text-textMuted mb-5">Device will be created with 'unassigned' status. The ESP32 must use this exact Device ID.</p>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">Device ID</label>
                <input type="text" value={newDeviceId} onChange={e => setNewDeviceId(e.target.value)} placeholder="e.g. esp32_002" required
                  className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-textMuted/50 outline-none focus:border-primary/50" />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setRegisterModal(false)} className="px-5 py-2.5 rounded-xl border border-white/10 text-white hover:bg-white/5 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={submitting || !newDeviceId.trim()} className="px-5 py-2.5 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-50">
                  {submitting ? 'Registering…' : 'Register'}
                </button>
              </div>
            </form>
          </Modal>
        )}

        {renameModal && (
          <Modal title="Rename Device" onClose={() => setRenameModal(null)}>
            <form onSubmit={handleRename} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">New Display Name</label>
                <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Living Room Sensor" required
                  className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-textMuted/50 outline-none focus:border-primary/50" />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setRenameModal(null)} className="px-5 py-2.5 rounded-xl border border-white/10 text-white hover:bg-white/5 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={submitting || !newName.trim()} className="px-5 py-2.5 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-50">
                  {submitting ? 'Saving…' : 'Save Name'}
                </button>
              </div>
            </form>
          </Modal>
        )}

        {assignModal && (
          <Modal title="Assign Device to User" onClose={() => setAssignModal(null)}>
            <p className="text-sm text-textMuted mb-4">Enter the Firebase UID of the user to link this device. This also updates the user's <code className="text-primary">deviceId</code> field.</p>
            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">User UID</label>
                <input type="text" value={assignUid} onChange={e => setAssignUid(e.target.value)} placeholder="Firebase UID" required
                  className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-textMuted/50 outline-none focus:border-primary/50" />
              </div>
              {/* User suggestions */}
              {Object.keys(users).length > 0 && (
                <div className="max-h-32 overflow-y-auto space-y-1">
                  <p className="text-xs text-textMuted mb-1">Quick select:</p>
                  {Object.entries(users).map(([uid, u]) => (
                    <button key={uid} type="button" onClick={() => setAssignUid(uid)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs truncate transition-colors ${assignUid === uid ? 'bg-primary/20 text-primary' : 'text-textMuted hover:bg-white/5 hover:text-white'}`}
                    >
                      {uid} {u.deviceId ? `(has: ${u.deviceId})` : '(no device)'}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setAssignModal(null)} className="px-5 py-2.5 rounded-xl border border-white/10 text-white hover:bg-white/5 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={submitting || !assignUid.trim()} className="px-5 py-2.5 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-50">
                  {submitting ? 'Assigning…' : 'Assign Device'}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Devices;
