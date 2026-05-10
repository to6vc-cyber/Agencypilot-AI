import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, TrendingUp, Users, Eye, MousePointer, FileText } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useToast } from '../components/Toast';
import api from '../services/api';

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];

const chartTooltipStyle = {
  backgroundColor: '#0f172a',
  border: '1px solid rgba(139,92,246,0.15)',
  borderRadius: '12px',
  fontSize: '12px',
  padding: '8px 12px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
};

export default function ReportDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    try { const data = await api.getReport(id); setReport(data.report); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadReport();
  }, [loadReport]);

  async function handleExport(format) {
    try {
      if (format === 'markdown') {
        const md = await api.exportMarkdown('report', id);
        dl(new Blob([md], { type: 'text/markdown' }), `${report.title}.md`);
      } else if (format === 'pdf') { dl(await api.exportPdf('report', id), `${report.title}.pdf`); }
      else if (format === 'docx') { dl(await api.exportDocx('report', id), `${report.title}.docx`); }
    } catch (err) { toast.error(err.message); }
  }

  function dl(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  if (loading) return <div className="space-y-5">{[1,2,3].map(i => <div key={i} className="skeleton h-44 rounded-2xl" />)}</div>;
  if (!report) return <div className="empty-state"><p className="text-dark-400">Report not found</p></div>;

  const engagement = report.engagementData || {};
  const growth = report.growthData || {};
  const content = report.contentData || {};
  const insights = report.aiInsights || {};
  const weeklyData = engagement.weeklyData || [];
  const dailyData = (growth.dailyData || []).slice(0, 15);
  const contentByType = content.byType ? Object.entries(content.byType).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/reports" className="p-2 rounded-xl hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">{report.title}</h1>
            <p className="text-dark-400 text-sm">{report.client?.businessName} • {report.period}</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={() => handleExport('markdown')} className="btn-secondary py-2 px-4 text-xs flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button onClick={() => handleExport('pdf')} className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" /> PDF
          </button>
          <button onClick={() => handleExport('docx')} className="btn-secondary py-2 px-4 text-xs flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" /> DOCX
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Posts', value: engagement.totalPosts, icon: Eye, color: 'text-primary-400', bg: 'bg-primary-500/8' },
          { label: 'Total Likes', value: engagement.totalLikes?.toLocaleString(), icon: TrendingUp, color: 'text-accent-emerald', bg: 'bg-accent-emerald/8' },
          { label: 'Growth Rate', value: growth.growthRate, icon: Users, color: 'text-accent-cyan', bg: 'bg-accent-cyan/8' },
          { label: 'Avg Engagement', value: engagement.avgEngagementRate, icon: MousePointer, color: 'text-accent-amber', bg: 'bg-accent-amber/8' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-5">
            <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className="stat-number text-2xl">{stat.value || '—'}</p>
            <p className="text-[11px] text-dark-500 mt-1 font-medium">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="card-title mb-5">Weekly Engagement</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.3)" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `W${v}`} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={chartTooltipStyle} labelStyle={{ color: '#e2e8f0' }} />
              <Bar dataKey="likes" fill="#8b5cf6" radius={[6,6,0,0]} />
              <Bar dataKey="comments" fill="#06b6d4" radius={[6,6,0,0]} />
              <Bar dataKey="shares" fill="#10b981" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="card-title mb-5">Reach Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.3)" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `D${v}`} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={chartTooltipStyle} labelStyle={{ color: '#e2e8f0' }} />
              <Line type="monotone" dataKey="reach" stroke="#8b5cf6" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="impressions" stroke="#06b6d4" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Distribution + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <h3 className="card-title mb-5">Content Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={contentByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={30}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={{ stroke: '#475569', strokeWidth: 1 }}>
                {contentByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={chartTooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <h3 className="card-title mb-5">AI Insights</h3>
          {insights.summary && (
            <p className="text-sm text-dark-300 mb-5 p-4 rounded-xl bg-primary-500/5 border border-primary-500/10 leading-relaxed">{insights.summary}</p>
          )}
          <div className="space-y-2.5">
            {insights.recommendations?.map((rec, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs">
                <span className="text-primary-400 mt-0.5 shrink-0">▸</span>
                <span className="text-dark-400 leading-relaxed">{rec}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
