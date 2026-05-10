import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart3, Plus, ArrowUpRight } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

export default function ReportsPage() {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [selectedClient, setSelectedClient] = useState('');

  useEffect(() => {
    Promise.all([
      api.getReports().then(d => setReports(d.reports || [])),
      api.getClients().then(d => setClients(d.clients || []))
    ]).finally(() => setLoading(false));
  }, []);

  async function createReport() {
    if (!selectedClient) return;
    setCreating(true);
    try {
      await api.createReport({ clientId: selectedClient, type: 'monthly' });
      const data = await api.getReports();
      setReports(data.reports || []);
      toast.success('Report generated successfully!');
    } catch (err) { toast.error(err.message); }
    finally { setCreating(false); }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Reports</h1>
        <p className="page-subtitle">Performance analytics and AI insights</p>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={selectedClient} onChange={e => setSelectedClient(e.target.value)} className="input-field flex-1">
            <option value="">Select client for report</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.businessName}</option>)}
          </select>
          <button onClick={createReport} disabled={!selectedClient || creating} className="btn-primary flex items-center gap-2 shrink-0">
            {creating ? <div className="w-4 h-4 spinner" /> : <><Plus className="w-4 h-4" /> Generate Report</>}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><BarChart3 className="w-7 h-7 text-dark-500" /></div>
          <h3 className="text-lg font-semibold text-dark-300 mt-2">No reports yet</h3>
          <p className="text-dark-500 text-sm mt-1">Select a client and generate a report</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report, i) => (
            <motion.div key={report.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/reports/${report.id}`} className="glass-card glass-card-hover p-5 flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-cyan/15 to-blue-600/15 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-5 h-5 text-accent-cyan" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate group-hover:text-primary-200 transition-colors">{report.title}</h3>
                  <p className="text-[11px] text-dark-500 mt-0.5">{report.client?.businessName} • {report.type} • {report.period}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-dark-600 group-hover:text-primary-400 transition-colors shrink-0" />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
