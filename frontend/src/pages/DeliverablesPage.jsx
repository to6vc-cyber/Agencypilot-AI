import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../components/Toast';
import api from '../services/api';

const statusFlow = ['draft', 'review', 'approved', 'scheduled', 'published'];
const statusDots = { draft: 'bg-dark-500', review: 'bg-accent-amber', approved: 'bg-accent-emerald', scheduled: 'bg-accent-cyan', published: 'bg-primary-500' };
const statusBorders = { draft: 'border-l-dark-500', review: 'border-l-accent-amber', approved: 'border-l-accent-emerald', scheduled: 'border-l-accent-cyan', published: 'border-l-primary-500' };

export default function DeliverablesPage() {
  const toast = useToast();
  const [deliverables, setDeliverables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const loadDeliverables = useCallback(async () => {
    try { const data = await api.getDeliverables(); setDeliverables(data.deliverables || []); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDeliverables();
  }, [loadDeliverables]);

  async function updateStatus(id, status) {
    try {
      await api.updateDeliverableStatus(id, status);
      setDeliverables(prev => prev.map(d => d.id === id ? { ...d, status } : d));
      toast.success(`Deliverable moved to ${status}`);
    } catch (err) { toast.error(err.message); }
  }

  const filtered = filter === 'all' ? deliverables : deliverables.filter(d => d.status === filter);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Deliverables</h1>
        <p className="page-subtitle">Track content from draft to published</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', ...statusFlow].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              filter === s ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20' : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.04]'
            }`}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {statusFlow.map(status => {
            const items = (filter === 'all' ? deliverables : filtered).filter(d => filter === 'all' ? d.status === status : true);
            if (filter !== 'all' && filter !== status) return null;

            return (
              <div key={status} className="glass-card p-4">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.04]">
                  <div className={`w-2.5 h-2.5 rounded-full ${statusDots[status]}`} />
                  <span className="text-xs font-bold text-dark-300 uppercase tracking-wider">{status}</span>
                  <span className="text-[10px] text-dark-600 ml-auto font-semibold bg-dark-800/50 px-1.5 py-0.5 rounded">{items.length}</span>
                </div>
                <div className="space-y-2 min-h-[100px]">
                  {items.map((d, i) => (
                    <motion.div key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                      className={`p-3 rounded-xl bg-dark-800/20 border-l-[3px] ${statusBorders[d.status]} border border-white/[0.03] hover:border-white/[0.06] transition-colors`}>
                      <p className="text-xs font-semibold text-dark-200 mb-1">{d.title}</p>
                      <p className="text-[10px] text-dark-500">{d.client?.businessName} • {d.type}</p>
                      {d.dueDate && <p className="text-[10px] text-dark-600 mt-1">Due: {new Date(d.dueDate).toLocaleDateString()}</p>}
                      <div className="flex gap-1 mt-2.5">
                        {statusFlow.map(s => {
                          const idx = statusFlow.indexOf(s);
                          const currentIdx = statusFlow.indexOf(d.status);
                          if (idx !== currentIdx + 1 && idx !== currentIdx - 1) return null;
                          return (
                            <button key={s} onClick={() => updateStatus(d.id, s)}
                              className="px-2 py-0.5 rounded-lg text-[9px] font-semibold bg-dark-700/30 text-dark-400 hover:text-dark-200 hover:bg-dark-700/60 transition-colors">
                              → {s}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  ))}
                  {items.length === 0 && <p className="text-xs text-dark-600 text-center py-6 italic">No items</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
