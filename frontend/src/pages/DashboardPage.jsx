import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, Brain, FileText, Clock, TrendingUp, ArrowUpRight,
  Plus, Calendar, BarChart3, ArrowRight, MessageSquare, Send
} from 'lucide-react';
import api from '../services/api';

export default function DashboardPage() {
  const [stats, setStats] = useState({ clients: 0, strategies: 0, posts: 0, pending: 0 });
  const [recentClients, setRecentClients] = useState([]);
  const [recentStrategies, setRecentStrategies] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [clientsRes, strategiesRes, postsRes, deliverablesRes] = await Promise.allSettled([
        api.getClients(),
        api.getStrategies(),
        api.getPosts(),
        api.getDeliverables({ status: 'review' })
      ]);

      const clients = clientsRes.status === 'fulfilled' ? clientsRes.value.clients || [] : [];
      const strategies = strategiesRes.status === 'fulfilled' ? strategiesRes.value.strategies || [] : [];
      const posts = postsRes.status === 'fulfilled' ? postsRes.value.posts || [] : [];
      const deliverables = deliverablesRes.status === 'fulfilled' ? deliverablesRes.value.deliverables || [] : [];

      setStats({
        clients: clients.length,
        strategies: strategies.filter(s => s.status === 'completed').length,
        posts: posts.length,
        pending: deliverables.length
      });
      setRecentClients(clients.slice(0, 5));
      setRecentStrategies(strategies.slice(0, 5));
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDashboard();
  }, [loadDashboard]);

  const statCards = [
    { label: 'Total Clients', value: stats.clients, icon: Users, gradient: 'from-primary-600 to-primary-800', glow: 'shadow-primary-500/20', note: 'Client records' },
    { label: 'Active Strategies', value: stats.strategies, icon: Brain, gradient: 'from-cyan-500 to-blue-600', glow: 'shadow-cyan-500/20', note: 'Completed AI plans' },
    { label: 'Generated Posts', value: stats.posts, icon: FileText, gradient: 'from-emerald-500 to-green-600', glow: 'shadow-emerald-500/20', note: 'Content assets' },
    { label: 'Pending Review', value: stats.pending, icon: Clock, gradient: 'from-amber-500 to-orange-600', glow: 'shadow-amber-500/20', note: 'Needs approval' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1,2,3,4].map(i => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="skeleton h-72 rounded-2xl" />
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your AI-powered marketing automation</p>
        </div>
        <Link to="/clients" className="btn-primary flex items-center gap-2 whitespace-nowrap">
          <Plus className="w-4 h-4" /> Add Client
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="glass-card glass-card-hover p-6 relative overflow-hidden group"
          >
            {/* Animated background gradient accent */}
            <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl ${stat.gradient} opacity-0 group-hover:opacity-[0.08] transition-opacity duration-500 rounded-bl-[60px]`} />

            <div className="flex items-start justify-between relative z-10">
              <div>
                <p className="text-dark-400 text-[13px] font-medium uppercase tracking-wide">{stat.label}</p>
                <p className="stat-number mt-3">{stat.value}</p>
              </div>
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg ${stat.glow} group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className="w-6 h-6 text-white" strokeWidth={1.5} />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-[12px] text-dark-400">
              <TrendingUp className="w-3.5 h-3.5 text-accent-emerald" />
              <span>{stat.note}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Clients */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="glass-card p-6"
        >
          <div className="card-header">
            <h2 className="card-title">Recent Clients</h2>
            <Link to="/clients" className="text-[13px] text-primary-400 hover:text-primary-300 flex items-center gap-1 font-medium transition-colors">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentClients.length === 0 ? (
            <div className="empty-state py-12">
              <div className="empty-state-icon">
                <Users className="w-7 h-7 text-dark-400" />
              </div>
              <p className="text-dark-400 text-sm font-medium">No clients yet</p>
              <Link to="/clients" className="text-primary-400 text-sm mt-3 hover:text-primary-300 transition-colors flex items-center gap-1 justify-center">
                Add your first client <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentClients.map((client, i) => (
                <motion.div
                  key={client.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                >
                  <Link to={`/clients/${client.id}`}
                    className="flex items-center gap-3 p-3.5 rounded-lg hover:bg-white/[0.03] transition-all duration-200 group border border-transparent hover:border-white/10"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/20 flex items-center justify-center text-primary-300 font-bold text-sm group-hover:border-primary-500/40 transition-colors">
                      {client.businessName?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-dark-200 truncate group-hover:text-white transition-colors">{client.businessName}</p>
                      <p className="text-[11px] text-dark-500">{client.businessType} • {client.platforms?.join(', ')}</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-dark-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent Strategies */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="glass-card p-6"
        >
          <div className="card-header">
            <h2 className="card-title">Recent Strategies</h2>
            <Link to="/strategies" className="text-[13px] text-primary-400 hover:text-primary-300 flex items-center gap-1 font-medium transition-colors">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentStrategies.length === 0 ? (
            <div className="empty-state py-12">
              <div className="empty-state-icon">
                <Brain className="w-7 h-7 text-dark-400" />
              </div>
              <p className="text-dark-400 text-sm font-medium">No strategies yet</p>
              <p className="text-dark-600 text-xs mt-1">Add a client and generate your first AI strategy</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentStrategies.map((strategy, i) => (
                <motion.div
                  key={strategy.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.05 }}
                >
                  <Link to={`/strategies/${strategy.id}`}
                    className="flex items-center gap-3 p-3.5 rounded-lg hover:bg-white/[0.03] transition-all duration-200 group border border-transparent hover:border-white/10"
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      strategy.status === 'completed' ? 'bg-accent-emerald/15 text-accent-emerald' :
                      strategy.status === 'generating' ? 'bg-accent-amber/15 text-accent-amber' :
                      'bg-accent-rose/15 text-accent-rose'
                    }`}>
                      <Brain className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-dark-200 truncate group-hover:text-white transition-colors">{strategy.title}</p>
                      <p className="text-[11px] text-dark-500">{strategy.type?.replace(/_/g, ' ')} • {new Date(strategy.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`status-${strategy.status} flex-shrink-0`}>
                      {strategy.status}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="glass-card p-6"
      >
        <h2 className="card-title mb-5">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
          {[
            { label: 'New Client', icon: Users, path: '/clients', gradient: 'from-primary-500/15 to-primary-600/10', iconColor: 'text-primary-400', borderColor: 'hover:border-primary-500/30' },
            { label: 'Assign Work', icon: Send, path: '/team', gradient: 'from-cyan-500/15 to-cyan-600/10', iconColor: 'text-cyan-400', borderColor: 'hover:border-cyan-500/30' },
            { label: 'View Calendar', icon: Calendar, path: '/calendars', gradient: 'from-emerald-500/15 to-emerald-600/10', iconColor: 'text-emerald-400', borderColor: 'hover:border-emerald-500/30' },
            { label: 'Generate Caption', icon: MessageSquare, path: '/captions', gradient: 'from-violet-500/15 to-violet-600/10', iconColor: 'text-violet-400', borderColor: 'hover:border-violet-500/30' },
            { label: 'View Reports', icon: BarChart3, path: '/reports', gradient: 'from-amber-500/15 to-amber-600/10', iconColor: 'text-amber-400', borderColor: 'hover:border-amber-500/30' },
          ].map((action, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.05 }}
            >
              <Link to={action.path}
                className={`flex flex-col items-center gap-2.5 p-4 rounded-lg bg-gradient-to-b ${action.gradient} border border-white/[0.08] ${action.borderColor} transition-all duration-200 hover:translate-y-[-2px] group`}
              >
                <div className="w-10 h-10 rounded-lg bg-white/[0.06] flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <action.icon className={`w-5 h-5 ${action.iconColor}`} strokeWidth={1.5} />
                </div>
                <span className="text-[12px] text-dark-300 font-semibold text-center">{action.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
