import { useState } from 'react';
import { motion } from 'framer-motion';
import { Key, Bell, Shield, Palette } from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('api');

  const tabs = [
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your workspace preferences</p>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 p-1 rounded-xl bg-dark-800/30 border border-white/[0.04] w-fit">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
              activeTab === tab.id
                ? 'text-white'
                : 'text-dark-500 hover:text-dark-300'
            }`}>
            {activeTab === tab.id && (
              <motion.div
                layoutId="settings-tab"
                className="absolute inset-0 bg-dark-700/60 rounded-lg border border-white/[0.06]"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <tab.icon className="w-4 h-4 relative z-10" />
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'api' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary-500/8 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">API Configuration</h3>
              <p className="text-dark-500 text-xs">API keys are managed server-side for security</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-[13px] text-dark-300 mb-1.5 block font-medium">OpenRouter API Key</label>
              <input type="password" value="••••••••••••••••••••••" className="input-field" disabled />
              <p className="text-[11px] text-dark-600 mt-1.5">Set via <code className="bg-dark-800/80 px-1.5 py-0.5 rounded text-dark-400">OPENROUTER_API_KEY</code> in backend/.env</p>
            </div>

            <div className="p-4 rounded-xl bg-accent-amber/5 border border-accent-amber/15">
              <p className="text-xs text-accent-amber leading-relaxed">
                <strong>How to update:</strong> Edit <code className="bg-dark-800/80 px-1.5 py-0.5 rounded text-accent-amber/80">backend/.env</code> and restart the backend server.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'notifications' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-2xl">
          <h3 className="text-base font-bold text-white mb-6">Notification Preferences</h3>
          <div className="space-y-3">
            {['Strategy generation complete', 'Content calendar ready', 'Deliverable status change', 'New report available'].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-dark-800/15 border border-white/[0.03] hover:border-white/[0.06] transition-colors">
                <span className="text-sm text-dark-300 font-medium">{item}</span>
                <div className="relative">
                  <input type="checkbox" defaultChecked className="sr-only peer" id={`notif-${i}`} />
                  <label htmlFor={`notif-${i}`}
                    className="block w-11 h-6 bg-dark-700 rounded-full cursor-pointer peer-checked:bg-primary-600 transition-colors
                    after:content-[''] after:block after:w-5 after:h-5 after:bg-white after:rounded-full after:mt-0.5 after:ml-0.5 after:transition-transform after:shadow-sm
                    peer-checked:after:translate-x-5" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === 'appearance' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-2xl">
          <h3 className="text-base font-bold text-white mb-6">Appearance</h3>
          <div className="space-y-5">
            <div>
              <label className="text-[13px] text-dark-300 mb-2.5 block font-medium">Theme</label>
              <div className="flex gap-3">
                {[
                  { label: 'Dark', active: true, colors: 'from-dark-900 to-dark-800' },
                  { label: 'Light', active: false, colors: 'from-gray-100 to-gray-200' },
                  { label: 'System', active: false, colors: 'from-dark-900 to-gray-200' },
                ].map(theme => (
                  <button key={theme.label}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                      theme.active ? 'border-primary-500/40 bg-primary-500/5' : 'border-white/[0.04] bg-dark-800/20 opacity-50'
                    }`}>
                    <div className={`w-16 h-10 rounded-lg bg-gradient-to-r ${theme.colors} border border-white/[0.1]`} />
                    <span className="text-xs text-dark-300 font-medium">{theme.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-dark-600 mt-2">More themes coming soon</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
