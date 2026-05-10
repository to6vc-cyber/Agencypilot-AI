import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Brain, FileText, Sparkles, Globe, Target, Users, Briefcase, Hash, Clock, ExternalLink } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

export default function ClientDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const loadClient = useCallback(async () => {
    try {
      const data = await api.getClient(id);
      setClient(data.client);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadClient();
  }, [loadClient]);

  async function handleGenerate() {
    setGenerating(true);
    try {
      await api.generateStrategy(id);
      toast.success('Strategy generation started! Check back in a few minutes.');
      setTimeout(loadClient, 5000);
    } catch (err) { toast.error(err.message); }
    finally { setGenerating(false); }
  }

  if (loading) return <div className="space-y-5">{[1,2,3].map(i => <div key={i} className="skeleton h-40 rounded-2xl" />)}</div>;
  if (!client) return (
    <div className="empty-state">
      <div className="empty-state-icon"><Users className="w-7 h-7 text-dark-500" /></div>
      <p className="text-dark-400 font-medium">Client not found</p>
      <Link to="/clients" className="btn-secondary mt-4 text-sm">Back to Clients</Link>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Link to="/clients" className="p-2 rounded-xl hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/15 to-primary-700/15 border border-primary-500/15 flex items-center justify-center text-primary-300 font-bold text-xl shrink-0">
            {client.businessName?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-white truncate">{client.businessName}</h1>
            <p className="text-dark-400 text-sm flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> {client.businessType}
            </p>
          </div>
        </div>
        <button onClick={handleGenerate} disabled={generating} className="btn-primary flex items-center gap-2 shrink-0">
          {generating ? <div className="w-4 h-4 spinner" /> : <><Sparkles className="w-4 h-4" /> Generate Strategy</>}
        </button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          { icon: Target, label: 'Main Goal', value: client.mainGoal, color: 'text-primary-400', bg: 'bg-primary-500/8' },
          { icon: Users, label: 'Target Audience', value: client.targetAudience, color: 'text-accent-cyan', bg: 'bg-accent-cyan/8' },
          { icon: Globe, label: 'Brand Tone', value: client.brandTone, color: 'text-accent-emerald', bg: 'bg-accent-emerald/8' },
        ].map((item, i) => (
          <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.08 }} className="glass-card p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center`}>
                <item.icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <span className="text-xs text-dark-500 uppercase tracking-wider font-semibold">{item.label}</span>
            </div>
            <p className="text-sm text-dark-200 leading-relaxed">{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Details Card */}
      <motion.div {...fadeUp} transition={{ delay: 0.25 }} className="glass-card p-6">
        <h3 className="card-title mb-5">Business Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { label: 'Services', value: client.mainServices, icon: Briefcase },
            { label: 'Competitors', value: client.competitors, icon: Target },
            { label: 'Posting Frequency', value: client.postingFrequency, icon: Clock },
            { label: 'Website', value: client.website || 'N/A', icon: ExternalLink },
            { label: 'Instagram', value: client.instagramHandle || 'N/A', icon: Hash },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <item.icon className="w-4 h-4 text-dark-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold">{item.label}</p>
                <p className="text-sm text-dark-300 mt-0.5">{item.value}</p>
              </div>
            </div>
          ))}
          <div className="flex items-start gap-3 md:col-span-2">
            <Hash className="w-4 h-4 text-dark-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold mb-2">Platforms</p>
              <div className="flex flex-wrap gap-1.5">{client.platforms?.map(p => <span key={p} className="px-2.5 py-1 rounded-full bg-primary-500/10 text-primary-300 text-xs font-medium border border-primary-500/15">{p}</span>)}</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Strategies */}
      {client.strategies?.length > 0 && (
        <motion.div {...fadeUp} transition={{ delay: 0.35 }} className="glass-card p-6">
          <div className="card-header">
            <h3 className="card-title">Strategies ({client.strategies.length})</h3>
            <Link to="/strategies" className="text-[13px] text-primary-400 hover:text-primary-300 font-medium transition-colors">View All</Link>
          </div>
          <div className="space-y-2">
            {client.strategies.map(s => (
              <Link key={s.id} to={`/strategies/${s.id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-all group">
                <div className="w-10 h-10 rounded-xl bg-primary-500/8 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-dark-200 truncate group-hover:text-white transition-colors">{s.title}</p>
                  <p className="text-[11px] text-dark-500">{s.type?.replace(/_/g, ' ')} • {new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`status-${s.status}`}>{s.status}</span>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Content Pillars */}
      {client.contentPillars?.length > 0 && (
        <motion.div {...fadeUp} transition={{ delay: 0.45 }} className="glass-card p-6">
          <h3 className="card-title mb-5">Content Pillars</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {client.contentPillars.map((pillar) => (
              <div key={pillar.id} className="p-4 rounded-xl bg-dark-800/20 border border-white/[0.04] hover:border-primary-500/15 transition-colors">
                <h4 className="text-sm font-semibold text-primary-300 mb-1.5">{pillar.pillar}</h4>
                <p className="text-xs text-dark-400 mb-3 leading-relaxed">{pillar.goal}</p>
                <div className="flex flex-wrap gap-1">
                  {pillar.contentTypes?.map(t => <span key={t} className="px-1.5 py-0.5 rounded bg-dark-700/50 text-dark-400 text-[10px] font-medium">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Generated Posts */}
      {client.generatedPosts?.length > 0 && (
        <motion.div {...fadeUp} transition={{ delay: 0.55 }} className="glass-card p-6">
          <h3 className="card-title mb-5">Recent Posts ({client._count?.generatedPosts})</h3>
          <div className="space-y-2">
            {client.generatedPosts.slice(0, 10).map(post => (
              <div key={post.id} className="flex items-center gap-3 p-3 rounded-xl bg-dark-800/15 border border-white/[0.03]">
                <FileText className="w-4 h-4 text-dark-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-dark-300 truncate">{post.hook || post.caption?.slice(0, 60)}</p>
                  <p className="text-[11px] text-dark-500">{post.platform} • {post.contentType} • Day {post.day}</p>
                </div>
                <span className={`status-${post.status}`}>{post.status}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
