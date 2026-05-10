import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users, Search, X, ArrowUpRight, Trash2, Sparkles, Globe, Target, Briefcase } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

const platformOptions = ['Instagram', 'LinkedIn', 'TikTok', 'YouTube Shorts', 'Twitter/X', 'Facebook'];

const platformColors = {
  'Instagram': 'from-pink-500/20 to-purple-500/20 text-pink-300 border-pink-500/20',
  'LinkedIn': 'from-blue-500/20 to-blue-600/20 text-blue-300 border-blue-500/20',
  'TikTok': 'from-dark-600/30 to-dark-500/20 text-dark-200 border-dark-500/20',
  'YouTube Shorts': 'from-red-500/20 to-red-600/20 text-red-300 border-red-500/20',
  'Twitter/X': 'from-sky-500/20 to-sky-600/20 text-sky-300 border-sky-500/20',
  'Facebook': 'from-blue-600/20 to-blue-700/20 text-blue-300 border-blue-600/20',
};

export default function ClientsPage() {
  const toast = useToast();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState({});
  const [form, setForm] = useState({
    businessName: '', businessType: '', targetAudience: '', mainGoal: '',
    brandTone: '', postingFrequency: '', platforms: [], mainServices: '',
    competitors: '', website: '', instagramHandle: ''
  });

  useEffect(() => { loadClients(); }, []);

  async function loadClients() {
    try {
      const data = await api.getClients();
      setClients(data.clients || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createClient(form);
      setShowModal(false);
      setForm({ businessName: '', businessType: '', targetAudience: '', mainGoal: '', brandTone: '', postingFrequency: '', platforms: [], mainServices: '', competitors: '', website: '', instagramHandle: '' });
      loadClients();
      toast.success('Client created successfully!');
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  }

  async function handleGenerateStrategy(clientId) {
    setGenerating(prev => ({ ...prev, [clientId]: true }));
    try {
      await api.generateStrategy(clientId);
      toast.success('Strategy generation started! Check the Strategies page for results.');
    } catch (err) { toast.error(err.message); }
    finally { setGenerating(prev => ({ ...prev, [clientId]: false })); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this client? This will remove all associated data.')) return;
    try {
      await api.deleteClient(id);
      loadClients();
      toast.success('Client deleted');
    } catch (err) { toast.error(err.message); }
  }

  const togglePlatform = (p) => {
    setForm(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p) ? prev.platforms.filter(x => x !== p) : [...prev.platforms, p]
    }));
  };

  const filtered = clients.filter(c => c.businessName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-subtitle">{clients.length} total client{clients.length !== 1 ? 's' : ''} in your workspace</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Client
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients..."
          className="input-field pl-10" />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Client Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i => <div key={i} className="skeleton h-56 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Users className="w-7 h-7 text-dark-500" />
          </div>
          <h3 className="text-lg font-semibold text-dark-300 mt-2">
            {search ? 'No clients match your search' : 'No clients yet'}
          </h3>
          <p className="text-dark-500 text-sm mt-1">
            {search ? 'Try adjusting your search query' : 'Add your first client to get started'}
          </p>
          {!search && (
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4 flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Client
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((client, i) => (
            <motion.div key={client.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card glass-card-hover p-6 group relative"
            >
              {/* Delete button */}
              <button onClick={() => handleDelete(client.id)}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-accent-rose/10 text-dark-600 hover:text-accent-rose transition-all opacity-0 group-hover:opacity-100">
                <Trash2 className="w-4 h-4" />
              </button>

              {/* Client header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500/15 to-primary-700/15 border border-primary-500/15 flex items-center justify-center text-primary-300 font-bold text-lg">
                  {client.businessName?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{client.businessName}</h3>
                  <p className="text-xs text-dark-500 flex items-center gap-1">
                    <Briefcase className="w-3 h-3" /> {client.businessType}
                  </p>
                </div>
              </div>

              {/* Client info */}
              <div className="space-y-2.5 mb-5">
                <div className="flex items-start gap-2">
                  <Target className="w-3.5 h-3.5 text-dark-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-dark-400 line-clamp-2">{client.mainGoal}</p>
                </div>
                <div className="flex items-start gap-2">
                  <Globe className="w-3.5 h-3.5 text-dark-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-dark-400">{client.brandTone}</p>
                </div>
              </div>

              {/* Platforms */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                {client.platforms?.map(p => (
                  <span key={p} className={`px-2 py-0.5 rounded-full bg-gradient-to-r ${platformColors[p] || 'from-dark-700/20 to-dark-600/20 text-dark-300 border-dark-600/20'} text-[10px] font-semibold border`}>
                    {p}
                  </span>
                ))}
              </div>

              {/* Stats row */}
              <div className="flex items-center gap-4 text-xs text-dark-500 mb-5 py-3 border-t border-b border-white/[0.04]">
                <span className="flex items-center gap-1"><span className="text-dark-300 font-semibold">{client._count?.strategies || 0}</span> strategies</span>
                <span className="flex items-center gap-1"><span className="text-dark-300 font-semibold">{client._count?.generatedPosts || 0}</span> posts</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Link to={`/clients/${client.id}`} className="flex-1 btn-secondary py-2.5 text-xs text-center flex items-center justify-center gap-1.5 font-semibold">
                  View Details <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <button onClick={() => handleGenerateStrategy(client.id)} disabled={generating[client.id]}
                  className="flex-1 btn-primary py-2.5 text-xs flex items-center justify-center gap-1.5">
                  {generating[client.id]
                    ? <div className="w-4 h-4 spinner" />
                    : <><Sparkles className="w-3.5 h-3.5" /> Generate</>
                  }
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Client Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[620px] md:max-h-[85vh] bg-dark-900 border border-white/[0.06] rounded-2xl z-50 overflow-y-auto shadow-2xl shadow-black/50">
              <div className="sticky top-0 bg-dark-900/95 backdrop-blur-xl p-6 border-b border-white/[0.04] flex items-center justify-between z-10">
                <div>
                  <h2 className="text-lg font-bold text-white">Add New Client</h2>
                  <p className="text-xs text-dark-500 mt-0.5">Fill in the details to onboard a new client</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'businessName', label: 'Business Name', placeholder: 'e.g. Acme Marketing', required: true },
                    { key: 'businessType', label: 'Business Type', placeholder: 'e.g. SaaS, E-commerce', required: true },
                    { key: 'targetAudience', label: 'Target Audience', placeholder: 'e.g. Business owners 25-45', required: true, full: true },
                    { key: 'mainGoal', label: 'Main Goal', placeholder: 'e.g. Increase brand awareness', required: true, full: true },
                    { key: 'brandTone', label: 'Brand Tone', placeholder: 'e.g. Professional yet approachable', required: true },
                    { key: 'postingFrequency', label: 'Posting Frequency', placeholder: 'e.g. Daily, 3x/week', required: true },
                    { key: 'mainServices', label: 'Main Services', placeholder: 'e.g. Web design, SEO', required: true, full: true },
                    { key: 'competitors', label: 'Competitors', placeholder: 'e.g. Competitor1, Competitor2', required: true, full: true },
                    { key: 'website', label: 'Website', placeholder: 'https://example.com', required: false },
                    { key: 'instagramHandle', label: 'Instagram Handle', placeholder: '@example', required: false },
                  ].map(field => (
                    <div key={field.key} className={field.full ? 'md:col-span-2' : ''}>
                      <label className="text-[13px] text-dark-300 mb-1.5 block font-medium">
                        {field.label} {field.required && <span className="text-accent-rose">*</span>}
                      </label>
                      <input type="text" value={form[field.key]}
                        onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder} className="input-field" required={field.required} />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="text-[13px] text-dark-300 mb-2.5 block font-medium">Platforms <span className="text-accent-rose">*</span></label>
                  <div className="flex flex-wrap gap-2">
                    {platformOptions.map(p => (
                      <button key={p} type="button" onClick={() => togglePlatform(p)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                          form.platforms.includes(p)
                            ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                            : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.06] hover:border-white/[0.12]'
                        }`}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divider" />

                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary py-3">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
                    {saving ? <div className="w-5 h-5 spinner" /> : 'Create Client'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
