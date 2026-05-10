import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, ArrowUpRight, Trash2 } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

const typeColors = {
  full_strategy: 'from-primary-500 to-primary-700',
  market_research: 'from-cyan-500 to-blue-600',
  competitor_analysis: 'from-rose-500 to-red-600',
  content_pillars: 'from-emerald-500 to-green-600',
  trend_discovery: 'from-amber-500 to-yellow-600',
  client_pitch: 'from-purple-500 to-pink-600'
};

export default function StrategiesPage() {
  const toast = useToast();
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadStrategies(); }, []);

  async function loadStrategies() {
    try {
      const data = await api.getStrategies();
      setStrategies(data.strategies || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this strategy?')) return;
    try { await api.deleteStrategy(id); loadStrategies(); toast.success('Strategy deleted'); } catch (err) { toast.error(err.message); }
  }

  const types = ['all', 'full_strategy', 'market_research', 'competitor_analysis', 'content_pillars', 'trend_discovery', 'client_pitch'];
  const filtered = filter === 'all' ? strategies : strategies.filter(s => s.type === filter);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Strategies</h1>
        <p className="page-subtitle">AI-generated strategies and insights for your clients</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mb-2">
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
              filter === t
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.04] hover:border-white/[0.08]'
            }`}>
            {t === 'all' ? 'All' : t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Brain className="w-7 h-7 text-dark-500" /></div>
          <h3 className="text-lg font-semibold text-dark-300 mt-2">No strategies yet</h3>
          <p className="text-dark-500 text-sm mt-1">Generate strategies from the Clients page</p>
          <Link to="/clients" className="btn-primary mt-4 text-sm">Go to Clients</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((s, i) => (
            <motion.div key={s.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass-card glass-card-hover p-5 group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${typeColors[s.type] || 'from-dark-600 to-dark-700'} flex items-center justify-center shrink-0 shadow-lg`}>
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate group-hover:text-primary-200 transition-colors">{s.title}</h3>
                  <p className="text-[11px] text-dark-500 mt-0.5">{s.client?.businessName} • {s.type?.replace(/_/g, ' ')} • {new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`status-${s.status} shrink-0`}>{s.status}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <Link to={`/strategies/${s.id}`} className="p-2 rounded-lg hover:bg-primary-500/10 text-dark-400 hover:text-primary-300 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <button onClick={() => handleDelete(s.id)} className="p-2 rounded-lg hover:bg-accent-rose/10 text-dark-400 hover:text-accent-rose transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
