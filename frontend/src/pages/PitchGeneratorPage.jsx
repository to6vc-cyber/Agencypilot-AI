import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Presentation, Download, Copy, Check, Target, TrendingUp, Users, BarChart3 } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';
import FloatingGradientBackground from '../components/pitch/FloatingGradientBackground';
import HeroHeader from '../components/pitch/HeroHeader';
import ClientSelectCard from '../components/pitch/ClientSelectCard';
import EmptyPitchState from '../components/pitch/EmptyPitchState';
import QuickActionCards from '../components/pitch/QuickActionCards';
import GlassCard from '../components/pitch/GlassCard';

export default function PitchGeneratorPage() {
  const toast = useToast();
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [pitch, setPitch] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { api.getClients().then(d => setClients(d.clients || [])).catch(() => {}); }, []);

  async function generatePitch() {
    if (!selectedClient) { toast.error('Please select a client'); return; }
    setLoading(true); setPitch(null);
    try {
      const data = await api.request('/strategies/generate-pitch/' + selectedClient, { method: 'POST' });
      setPitch(data.data || data); toast.success('Client pitch generated!');
    } catch {
      try {
        const data = await api.request('/ai/pitch', { method: 'POST', body: JSON.stringify({ clientId: selectedClient }) });
        setPitch(data.data || data); toast.success('Client pitch generated!');
      } catch (err2) { toast.error(err2.message || 'Failed to generate pitch'); }
    } finally { setLoading(false); }
  }

  function copyAll() {
    navigator.clipboard.writeText(JSON.stringify(pitch, null, 2));
    setCopied(true); toast.success('Pitch copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  }

  function exportPitch() {
    try {
      const md = `# Client Pitch\n\n${JSON.stringify(pitch, null, 2)}`;
      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'client_pitch.md'; a.click();
      URL.revokeObjectURL(url); toast.success('Pitch exported as Markdown');
    } catch { toast.error('Export failed'); }
  }

  const colorMap = { primary: 'text-primary-400 bg-primary-500/8', cyan: 'text-accent-cyan bg-accent-cyan/8', emerald: 'text-accent-emerald bg-accent-emerald/8', amber: 'text-accent-amber bg-accent-amber/8' };

  const renderSection = (title, icon, content, color = 'primary') => {
    if (!content) return null;
    const Icon = icon;
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-9 h-9 rounded-xl ${colorMap[color]} flex items-center justify-center border border-white/10`}>
              <Icon className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">{title}</h3>
          </div>
          {typeof content === 'string' ? (
            <p className="text-sm text-dark-300 leading-relaxed whitespace-pre-wrap">{content}</p>
          ) : Array.isArray(content) ? (
            <div className="space-y-2">
              {content.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-primary-500 mt-0.5 shrink-0">▸</span>
                  <span className="text-dark-300">{typeof item === 'string' ? item : JSON.stringify(item)}</span>
                </div>
              ))}
            </div>
          ) : typeof content === 'object' ? (
            <div className="space-y-3">
              {Object.entries(content).map(([key, value]) => (
                <div key={key}>
                  <p className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold mb-1">{key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}</p>
                  <p className="text-sm text-dark-300">{typeof value === 'object' ? JSON.stringify(value) : String(value)}</p>
                </div>
              ))}
            </div>
          ) : null}
        </GlassCard>
      </motion.div>
    );
  };

  const knownKeys = ['executiveSummary','summary','marketAnalysis','market','strategyOverview','strategy','kpis','targetKPIs','goals','contentRoadmap','roadmap','pricing','packages'];

  return (
    <div className="relative space-y-10">
      <FloatingGradientBackground />
      <HeroHeader />

      <ClientSelectCard
        clients={clients}
        selectedClient={selectedClient}
        onChange={e => setSelectedClient(e.target.value)}
        onGenerate={generatePitch}
        loading={loading}
      />

      {loading && (
        <GlassCard className="p-8">
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            <div className="w-full lg:w-1/3 space-y-3">
              <div className="h-5 w-40 rounded-full skeleton" />
              <div className="h-3 w-64 rounded-full skeleton" />
              <div className="h-3 w-52 rounded-full skeleton" />
            </div>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="h-4 w-32 rounded-full skeleton mb-3" />
                  <div className="h-3 w-full rounded-full skeleton mb-2" />
                  <div className="h-3 w-5/6 rounded-full skeleton" />
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      )}

      {!loading && !pitch && (
        <EmptyPitchState onGenerate={generatePitch} />
      )}

      <AnimatePresence>
        {pitch && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h2 className="section-title">Generated Pitch</h2>
                <p className="text-sm text-dark-400">Export, refine, or share the AI-crafted deck.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={copyAll} className="btn-secondary py-2 px-4 text-xs flex items-center gap-1.5">
                  {copied ? <Check className="w-3.5 h-3.5 text-accent-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy All'}
                </button>
                <button onClick={exportPitch} className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {renderSection('Executive Summary', Target, pitch.executiveSummary || pitch.summary, 'primary')}
              {renderSection('Market Analysis', TrendingUp, pitch.marketAnalysis || pitch.market, 'cyan')}
              {renderSection('Strategy Overview', BarChart3, pitch.strategyOverview || pitch.strategy, 'emerald')}
              {renderSection('Target KPIs', Users, pitch.kpis || pitch.targetKPIs || pitch.goals, 'amber')}
              {renderSection('Content Roadmap', Presentation, pitch.contentRoadmap || pitch.roadmap, 'primary')}
              {renderSection('Pricing & Packages', Presentation, pitch.pricing || pitch.packages, 'cyan')}
            </div>
            {Object.entries(pitch).filter(([key]) => !knownKeys.includes(key)).map(([key, value]) => (
              <GlassCard key={key} className="p-6">
                <h3 className="text-sm font-bold text-white mb-3">{key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, s => s.toUpperCase())}</h3>
                <p className="text-sm text-dark-300 whitespace-pre-wrap">{typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}</p>
              </GlassCard>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Quick actions</h2>
          <p className="text-sm text-dark-400 hidden md:block">Accelerate deck creation with automation</p>
        </div>
        <QuickActionCards />
      </div>
    </div>
  );
}
