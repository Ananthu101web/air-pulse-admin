import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Link, Tag, Save, RefreshCw, CheckCircle, ExternalLink } from 'lucide-react';
import { subscribeToAppConfig, updateAppConfig } from '../services/firebaseService';

const APKManager = () => {
  const [config, setConfig]   = useState({ apkUrl: '', apkVersion: '' });
  const [form, setForm]       = useState({ apkUrl: '', apkVersion: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [feedback, setFeedback] = useState('');
  const [dirty, setDirty]     = useState(false);

  useEffect(() => {
    const unsub = subscribeToAppConfig(cfg => {
      setConfig(cfg || {});
      setForm({ apkUrl: cfg?.apkUrl || '', apkVersion: cfg?.apkVersion || '' });
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setDirty(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.apkUrl.trim() || !form.apkVersion.trim()) return;
    setSaving(true);
    try {
      await updateAppConfig({ apkUrl: form.apkUrl.trim(), apkVersion: form.apkVersion.trim() });
      setDirty(false);
      setFeedback('APK config saved! Landing page will update automatically.');
    } catch (err) {
      setFeedback('Error: ' + err.message);
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(''), 4000);
    }
  };

  const handleReset = () => {
    setForm({ apkUrl: config.apkUrl || '', apkVersion: config.apkVersion || '' });
    setDirty(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold text-white mb-1">APK Manager</h2>
        <p className="text-textMuted">Control the Air Pulse app download link shown on the public landing page.</p>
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

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Config */}
          <div className="glass rounded-2xl p-6 border border-white/5">
            <h3 className="text-white font-bold text-base mb-4">Current Live Config</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-textMuted mb-1 font-medium uppercase tracking-wider">Version</p>
                <div className="flex items-center gap-2">
                  <Tag size={16} className="text-primary flex-shrink-0" />
                  <span className="text-white font-semibold">{config.apkVersion || <span className="italic text-textMuted">Not set</span>}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-textMuted mb-1 font-medium uppercase tracking-wider">Download URL</p>
                <div className="flex items-start gap-2">
                  <Link size={16} className="text-primary flex-shrink-0 mt-0.5" />
                  {config.apkUrl ? (
                    <a href={config.apkUrl} target="_blank" rel="noopener noreferrer"
                      className="text-primary text-sm break-all hover:underline flex items-center gap-1">
                      {config.apkUrl.length > 50 ? config.apkUrl.slice(0, 50) + '…' : config.apkUrl}
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="italic text-textMuted text-sm">Not set</span>
                  )}
                </div>
              </div>
            </div>

            {/* Preview Badge */}
            {config.apkVersion && (
              <div className="mt-5 pt-5 border-t border-white/5">
                <p className="text-xs text-textMuted mb-3">Landing page button preview:</p>
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/20 text-white font-bold py-2.5 px-5 rounded-full text-sm">
                  <Download size={18} />
                  Download APK ({config.apkVersion})
                </div>
              </div>
            )}
          </div>

          {/* Edit Form */}
          <div className="glass rounded-2xl p-6 border border-white/5">
            <h3 className="text-white font-bold text-base mb-4">Update Config</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">
                  Version Label
                </label>
                <div className="relative">
                  <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textMuted" />
                  <input type="text" value={form.apkVersion} onChange={e => handleChange('apkVersion', e.target.value)}
                    placeholder="e.g. v2.0.1" required
                    className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white placeholder-textMuted/50 outline-none focus:border-primary/50 text-sm" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-textMuted uppercase tracking-wider block mb-1.5">
                  APK Download URL
                </label>
                <div className="relative">
                  <Link size={15} className="absolute left-3.5 top-3.5 text-textMuted" />
                  <textarea value={form.apkUrl} onChange={e => handleChange('apkUrl', e.target.value)}
                    rows={3} placeholder="https://github.com/…/releases/download/…/app.apk" required
                    className="w-full bg-surface/80 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white placeholder-textMuted/50 outline-none focus:border-primary/50 text-sm resize-none" />
                </div>
                <p className="text-xs text-textMuted mt-1">Host the APK on GitHub Releases, Google Drive, or similar. Paste the direct download link.</p>
              </div>

              <div className="flex gap-3 pt-2">
                {dirty && (
                  <button type="button" onClick={handleReset}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 text-textMuted hover:text-white hover:bg-white/5 text-sm font-medium transition-colors">
                    <RefreshCw size={14} /> Reset
                  </button>
                )}
                <motion.button type="submit" disabled={saving || !dirty}
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-50 transition-colors">
                  {saving ? (
                    <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />Saving…</>
                  ) : (
                    <><Save size={16} />Save Changes</>
                  )}
                </motion.button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="glass rounded-xl p-4 border border-white/5 text-sm text-textMuted flex gap-3">
        <Download size={18} className="text-primary flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium mb-0.5">How this works</p>
          <p>Changes save to <code className="text-primary text-xs">Firebase RTDB → /appConfig</code>. The landing page reads this node in real-time, so the download button and version label update instantly for all visitors.</p>
        </div>
      </div>
    </div>
  );
};

export default APKManager;
