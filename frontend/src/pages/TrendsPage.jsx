import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Zap, Sparkles, Flame, Target } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

export default function TrendsPage() {
  const toast = useToast();
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getClients().then(data => { setClients(data.clients || []); }).catch(() => {});
  }, []);

  async function discoverTrends() {
    if (!selectedClient) return;
    setLoading(true);
    try {
      const data = await api.request('/ai/trends', { method: 'POST', body: JSON.stringify({ clientId: selectedClient }) });
      setTrends(data.data);
      toast.success('Trends discovered!');
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Trend Discovery</h1>
        <p className="page-subtitle">Discover viral trends and content opportunities with AI</p>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={selectedClient} onChange={e => setSelectedClient(e.target.value)} className="input-field flex-1">
            <option value="">Select a client</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.businessName}</option>)}
          </select>
          <button onClick={discoverTrends} disabled={!selectedClient || loading} className="btn-primary flex items-center gap-2 whitespace-nowrap shrink-0">
            {loading ? <div className="w-4 h-4 spinner" /> : <><Sparkles className="w-4 h-4" /> Discover Trends</>}
          </button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-20">
          <div className="w-14 h-14 spinner-primary mx-auto mb-5" />
          <p className="text-dark-300 font-semibold">Analyzing trends and viral content...</p>
          <p className="text-dark-600 text-sm mt-1">This may take a minute</p>
        </div>
      )}

      {!loading && !trends && (
        <div className="empty-state">
          <div className="empty-state-icon"><TrendingUp className="w-7 h-7 text-dark-500" /></div>
          <h3 className="text-lg font-semibold text-dark-300 mt-2">Discover what's trending</h3>
          <p className="text-dark-500 text-sm mt-1">Select a client and click Discover Trends</p>
        </div>
      )}

      {trends && (
        <div className="space-y-6">
          {trends.currentTrends && (
            <div className="glass-card p-6">
              <h3 className="card-title mb-5 flex items-center gap-2"><Flame className="w-4 h-4 text-accent-rose" /> Current Trends</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trends.currentTrends.map((t, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="p-4 rounded-xl bg-dark-800/20 border border-white/[0.04] hover:border-white/[0.08] transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-sm font-semibold text-dark-200">{t.trend}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.relevance === 'high' ? 'bg-accent-emerald/15 text-accent-emerald border border-accent-emerald/20' :
                        t.relevance === 'medium' ? 'bg-accent-amber/15 text-accent-amber border border-accent-amber/20' :
                        'bg-dark-600/20 text-dark-400 border border-dark-600/20'
                      }`}>{t.relevance}</span>
                    </div>
                    <p className="text-[11px] text-dark-500 font-medium">{t.platform} • {t.peakTiming}</p>
                    <p className="text-xs text-dark-400 mt-2 leading-relaxed">{t.howToUse}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {trends.viralHooks && (
            <div className="glass-card p-6">
              <h3 className="card-title mb-5 flex items-center gap-2"><Zap className="w-4 h-4 text-accent-amber" /> Viral Hooks</h3>
              <div className="space-y-3">
                {trends.viralHooks.map((h, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="p-4 rounded-xl bg-dark-800/15 border-l-3 border-l-accent-amber/60 border border-white/[0.03]">
                    <p className="text-sm text-dark-200 font-semibold italic">"{h.hook}"</p>
                    <p className="text-[11px] text-dark-500 mt-1.5 font-medium">{h.format} • {h.platform}</p>
                    <p className="text-xs text-dark-400 mt-1.5 leading-relaxed">{h.whyItWorks}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {trends.platformSpecificIdeas && (
            <div className="glass-card p-6">
              <h3 className="card-title mb-5 flex items-center gap-2"><Target className="w-4 h-4 text-primary-400" /> Platform-Specific Ideas</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(trends.platformSpecificIdeas).map(([platform, ideas]) => (
                  <div key={platform} className="p-4 rounded-xl bg-dark-800/15 border border-white/[0.04]">
                    <h4 className="text-xs text-primary-300 font-bold uppercase tracking-wider mb-3">{platform.replace(/([A-Z])/g, ' $1')}</h4>
                    <ul className="space-y-2">
                      {(Array.isArray(ideas) ? ideas : []).map((idea, i) => (
                        <li key={i} className="text-xs text-dark-400 flex items-start gap-2">
                          <span className="text-primary-500 mt-0.5 shrink-0">▸</span> {idea}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
