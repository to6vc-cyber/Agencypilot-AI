import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, FileText, Brain } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

export default function StrategyDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [strategy, setStrategy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(null);

  const loadStrategy = useCallback(async () => {
    try { const data = await api.getStrategy(id); setStrategy(data.strategy); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadStrategy();
  }, [loadStrategy]);

  async function handleExport(format) {
    setExporting(format);
    try {
      if (format === 'markdown') {
        const md = await api.exportMarkdown('strategy', id);
        const blob = new Blob([md], { type: 'text/markdown' });
        dl(blob, `${strategy.title}.md`);
      } else if (format === 'pdf') { dl(await api.exportPdf('strategy', id), `${strategy.title}.pdf`); }
      else if (format === 'docx') { dl(await api.exportDocx('strategy', id), `${strategy.title}.docx`); }
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (err) { toast.error('Export failed: ' + err.message); }
    finally { setExporting(null); }
  }

  function dl(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  if (loading) return <div className="space-y-5">{[1,2,3].map(i => <div key={i} className="skeleton h-44 rounded-2xl" />)}</div>;
  if (!strategy) return (
    <div className="empty-state">
      <div className="empty-state-icon"><Brain className="w-7 h-7 text-dark-500" /></div>
      <p className="text-dark-400 font-medium">Strategy not found</p>
      <Link to="/strategies" className="btn-secondary mt-4 text-sm">Back to Strategies</Link>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/strategies" className="p-2 rounded-xl hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">{strategy.title}</h1>
            <p className="text-dark-400 text-sm mt-0.5 flex items-center gap-2">
              <span className={`status-${strategy.status}`}>{strategy.status}</span>
              <span className="text-dark-600">•</span>
              {strategy.type?.replace(/_/g, ' ')} • {strategy.client?.businessName}
            </p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={() => handleExport('markdown')} disabled={!!exporting} className="btn-secondary py-2 px-4 text-xs flex items-center gap-1.5">
            {exporting === 'markdown' ? <div className="w-3.5 h-3.5 spinner" /> : <Download className="w-3.5 h-3.5" />} MD
          </button>
          <button onClick={() => handleExport('pdf')} disabled={!!exporting} className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5">
            {exporting === 'pdf' ? <div className="w-3.5 h-3.5 spinner" /> : <FileText className="w-3.5 h-3.5" />} PDF
          </button>
          <button onClick={() => handleExport('docx')} disabled={!!exporting} className="btn-secondary py-2 px-4 text-xs flex items-center gap-1.5">
            {exporting === 'docx' ? <div className="w-3.5 h-3.5 spinner" /> : <FileText className="w-3.5 h-3.5" />} DOCX
          </button>
        </div>
      </div>
      <div className="space-y-4">{renderData(strategy.data || {})}</div>
    </div>
  );
}

function renderData(data) {
  if (!data || typeof data !== 'object') return null;
  return Object.entries(data).map(([key, value], idx) => {
    const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).replace(/_/g, ' ');
    if (Array.isArray(value)) {
      return (
        <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }} className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />{label}
          </h3>
          <div className="space-y-2.5">
            {value.map((item, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-dark-800/20 border border-white/[0.03]">
                {typeof item === 'object' ? (
                  <div className="space-y-1.5">
                    {Object.entries(item).map(([k, v]) => (
                      <p key={k} className="text-xs">
                        <span className="text-dark-500 font-medium">{k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}:</span>
                        <span className="text-dark-300 ml-2">{Array.isArray(v) ? v.join(', ') : String(v)}</span>
                      </p>
                    ))}
                  </div>
                ) : (<p className="text-sm text-dark-300">▸ {item}</p>)}
              </div>
            ))}
          </div>
        </motion.div>
      );
    }
    if (typeof value === 'object' && value !== null) {
      return (
        <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }} className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan" />{label}
          </h3>
          <div className="space-y-3">
            {Object.entries(value).map(([k, v]) => (
              <div key={k} className="flex items-start gap-3">
                <span className="text-[11px] text-dark-500 min-w-[120px] uppercase tracking-wider font-semibold shrink-0 mt-0.5">{k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</span>
                <span className="text-sm text-dark-300">{typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      );
    }
    return (
      <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }} className="glass-card p-5">
        <span className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold">{label}</span>
        <p className="text-sm text-dark-200 mt-1.5 leading-relaxed">{String(value)}</p>
      </motion.div>
    );
  });
}
