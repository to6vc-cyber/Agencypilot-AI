import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Sparkles, Copy, Check, RotateCcw, AtSign, Globe, Hash } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

const platforms = [
  { id: 'instagram', label: 'Instagram', icon: AtSign, gradient: 'from-pink-500 to-purple-600' },
  { id: 'linkedin', label: 'LinkedIn', icon: Globe, gradient: 'from-blue-500 to-blue-700' },
  { id: 'twitter', label: 'Twitter / X', icon: Hash, gradient: 'from-dark-400 to-dark-600' },
  { id: 'tiktok', label: 'TikTok', icon: Sparkles, gradient: 'from-rose-500 to-pink-600' },
];
const tones = ['Professional', 'Casual', 'Witty', 'Inspirational', 'Bold', 'Educational', 'Storytelling'];
const contentTypes = ['Carousel', 'Reel', 'Story', 'Static Post', 'Thread', 'Video', 'Infographic'];

export default function CaptionGeneratorPage() {
  const toast = useToast();
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [topic, setTopic] = useState('');
  const [contentType, setContentType] = useState('Static Post');
  const [tone, setTone] = useState('Professional');
  const [captions, setCaptions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);

  useEffect(() => { api.getClients().then(d => setClients(d.clients || [])).catch(() => {}); }, []);

  async function generateCaptions() {
    if (!selectedClient) { toast.error('Please select a client'); return; }
    if (!topic.trim()) { toast.error('Please enter a topic or idea'); return; }
    setLoading(true); setCaptions(null);
    try {
      const data = await api.generateCaptions({ clientId: selectedClient, topic, platform, contentType });
      setCaptions(data.data);
      toast.success('Captions generated!');
    } catch (err) { toast.error(err.message || 'Failed to generate captions'); }
    finally { setLoading(false); }
  }

  function copyToClipboard(text, index) {
    navigator.clipboard.writeText(text);
    setCopied(index); toast.success('Copied to clipboard');
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Caption Generator</h1>
        <p className="page-subtitle">AI-powered captions tailored to your client's brand voice</p>
      </div>

      <div className="glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-[13px] text-dark-300 mb-1.5 block font-medium">Client</label>
            <select value={selectedClient} onChange={e => setSelectedClient(e.target.value)} className="input-field">
              <option value="">Select a client</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.businessName}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[13px] text-dark-300 mb-1.5 block font-medium">Topic / Idea</label>
            <input type="text" value={topic} onChange={e => setTopic(e.target.value)} className="input-field" placeholder="e.g., Launch of new summer collection" />
          </div>

          <div className="md:col-span-2">
            <label className="text-[13px] text-dark-300 mb-2.5 block font-medium">Platform</label>
            <div className="flex flex-wrap gap-2">
              {platforms.map(p => (
                <button key={p.id} onClick={() => setPlatform(p.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    platform === p.id
                      ? `bg-gradient-to-r ${p.gradient} text-white shadow-lg`
                      : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.04]'
                  }`}>
                  <p.icon className="w-4 h-4" /> {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[13px] text-dark-300 mb-2.5 block font-medium">Content Type</label>
            <div className="flex flex-wrap gap-2">
              {contentTypes.map(ct => (
                <button key={ct} onClick={() => setContentType(ct)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    contentType === ct ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20' : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.04]'
                  }`}>{ct}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[13px] text-dark-300 mb-2.5 block font-medium">Tone</label>
            <div className="flex flex-wrap gap-2">
              {tones.map(t => (
                <button key={t} onClick={() => setTone(t)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    tone === t ? 'bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/25' : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.04]'
                  }`}>{t}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button onClick={generateCaptions} disabled={loading} className="btn-primary flex items-center gap-2 px-6 py-3">
            {loading ? <div className="w-4 h-4 spinner" /> : <><Sparkles className="w-4 h-4" /> Generate Captions</>}
          </button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-16">
          <div className="w-14 h-14 spinner-primary mx-auto mb-5" />
          <p className="text-dark-300 font-semibold">Crafting perfect captions...</p>
          <p className="text-dark-600 text-sm mt-1">Analyzing brand voice and audience psychology</p>
        </div>
      )}

      {!loading && !captions && (
        <div className="empty-state">
          <div className="empty-state-icon"><MessageSquare className="w-7 h-7 text-dark-500" /></div>
          <h3 className="text-lg font-semibold text-dark-300 mt-2">Ready to create amazing captions</h3>
          <p className="text-dark-500 text-sm mt-1">Fill in the details above and let AI do the magic</p>
        </div>
      )}

      <AnimatePresence>
        {captions && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Generated Captions</h2>
              <button onClick={() => { setCaptions(null); generateCaptions(); }}
                className="btn-secondary py-2 px-4 text-xs flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" /> Regenerate
              </button>
            </div>
            {Array.isArray(captions?.captions || captions) ? (
              (captions.captions || captions).map((caption, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="glass-card glass-card-hover p-6 group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      {caption.hook && <p className="text-sm font-bold text-primary-300 mb-2">🪝 {caption.hook}</p>}
                      <p className="text-sm text-dark-200 whitespace-pre-wrap leading-relaxed">
                        {typeof caption === 'string' ? caption : caption.caption || caption.text || JSON.stringify(caption)}
                      </p>
                      {caption.cta && <p className="text-sm text-accent-cyan font-semibold mt-3">👉 {caption.cta}</p>}
                      {caption.hashtags && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {(Array.isArray(caption.hashtags) ? caption.hashtags : [caption.hashtags]).map((h, j) => (
                            <span key={j} className="px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-300 text-xs font-medium border border-primary-500/10">{h}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button onClick={() => copyToClipboard(typeof caption === 'string' ? caption : caption.caption || caption.text || '', i)}
                      className="p-2.5 rounded-xl hover:bg-primary-500/10 text-dark-500 hover:text-primary-300 transition-all shrink-0 opacity-0 group-hover:opacity-100">
                      {copied === i ? <Check className="w-4 h-4 text-accent-emerald" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  {(caption.tone || caption.platform) && (
                    <div className="flex gap-2 mt-4 pt-3 border-t border-white/[0.04]">
                      {caption.tone && <span className="px-2.5 py-1 rounded-lg bg-dark-800/50 text-dark-400 text-[10px] font-medium">{caption.tone}</span>}
                      {caption.platform && <span className="px-2.5 py-1 rounded-lg bg-dark-800/50 text-dark-400 text-[10px] font-medium">{caption.platform}</span>}
                    </div>
                  )}
                </motion.div>
              ))
            ) : (
              <div className="glass-card p-6">
                <p className="text-sm text-dark-200 whitespace-pre-wrap">{JSON.stringify(captions, null, 2)}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
