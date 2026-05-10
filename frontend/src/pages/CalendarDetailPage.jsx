import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, X, Hash } from 'lucide-react';
import { useToast } from '../components/Toast';
import api from '../services/api';

const statusDots = { draft: 'bg-dark-500', review: 'bg-accent-amber', approved: 'bg-accent-emerald', scheduled: 'bg-accent-cyan', published: 'bg-primary-500' };
const statusLabels = { draft: 'Draft', review: 'Review', approved: 'Approved', scheduled: 'Scheduled', published: 'Published' };

export default function CalendarDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [calendar, setCalendar] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);

  const loadCalendar = useCallback(async () => {
    try { const data = await api.getCalendar(id); setCalendar(data.calendar); setPosts(data.posts || []); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCalendar();
  }, [loadCalendar]);

  async function updateStatus(postId, status) {
    try {
      await api.updatePostStatus(postId, status);
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, status } : p));
      if (selectedPost?.id === postId) setSelectedPost(prev => ({ ...prev, status }));
      toast.success(`Post status updated to ${status}`);
    } catch (err) { toast.error(err.message); }
  }

  if (loading) return <div className="skeleton h-96 rounded-2xl" />;
  if (!calendar) return <div className="empty-state"><p className="text-dark-400">Calendar not found</p></div>;

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/calendars" className="p-2 rounded-xl hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white">{monthNames[calendar.month - 1]} {calendar.year}</h1>
          <p className="text-dark-400 text-sm">{calendar.client?.businessName} • {posts.length} posts</p>
        </div>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap gap-4">
        {Object.entries(statusLabels).map(([k, v]) => (
          <div key={k} className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${statusDots[k]}`} />
            <span className="text-xs text-dark-500 font-medium">{v}</span>
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="glass-card p-6">
        <div className="grid grid-cols-7 gap-2 mb-3">
          {daysOfWeek.map(d => (
            <div key={d} className="text-center text-xs text-dark-500 font-semibold py-2">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }, (_, i) => {
            const day = i + 1;
            const post = posts.find(p => p.day === day);
            if (day > 30) return <div key={i} />;
            return (
              <motion.div key={i} whileHover={{ scale: 1.03 }}
                onClick={() => post && setSelectedPost(post)}
                className={`min-h-[85px] rounded-xl p-2.5 border transition-all cursor-pointer ${
                  post ? 'bg-dark-800/30 border-primary-500/15 hover:border-primary-500/40 hover:shadow-lg hover:shadow-primary-500/5' : 'bg-dark-800/10 border-white/[0.03] hover:border-white/[0.06]'
                }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-medium ${post ? 'text-dark-300' : 'text-dark-600'}`}>{day}</span>
                  {post && <div className={`w-2 h-2 rounded-full ${statusDots[post.status]}`} />}
                </div>
                {post && (
                  <div>
                    <p className="text-[10px] text-primary-300 font-semibold truncate">{post.platform}</p>
                    <p className="text-[9px] text-dark-500 truncate mt-0.5">{post.hook || post.contentType}</p>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Post Detail Drawer */}
      <AnimatePresence>
        {selectedPost && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setSelectedPost(null)} />
            <motion.div initial={{ opacity: 0, x: 320 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 320 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-dark-900 border-l border-white/[0.04] z-50 overflow-y-auto shadow-2xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-bold text-white">Day {selectedPost.day}</h3>
                  <button onClick={() => setSelectedPost(null)} className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1.5 rounded-xl bg-primary-500/10 text-primary-300 text-xs font-semibold border border-primary-500/15">{selectedPost.platform}</span>
                    <span className="px-3 py-1.5 rounded-xl bg-dark-700/30 text-dark-300 text-xs font-medium">{selectedPost.contentType}</span>
                    <span className={`status-${selectedPost.status}`}>{selectedPost.status}</span>
                  </div>

                  {selectedPost.hook && (
                    <div>
                      <label className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold block mb-2">Hook</label>
                      <p className="text-sm text-dark-200 p-4 rounded-xl bg-dark-800/30 border border-white/[0.04] leading-relaxed">{selectedPost.hook}</p>
                    </div>
                  )}

                  <div>
                    <label className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold block mb-2">Caption</label>
                    <p className="text-sm text-dark-200 p-4 rounded-xl bg-dark-800/30 border border-white/[0.04] whitespace-pre-wrap leading-relaxed">{selectedPost.caption}</p>
                  </div>

                  {selectedPost.cta && (
                    <div>
                      <label className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold block mb-2">CTA</label>
                      <p className="text-sm text-accent-cyan font-medium">{selectedPost.cta}</p>
                    </div>
                  )}

                  {selectedPost.hashtags?.length > 0 && (
                    <div>
                      <label className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold flex items-center gap-1 mb-2"><Hash className="w-3 h-3" /> Hashtags</label>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedPost.hashtags.map((h, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-full bg-primary-500/10 text-primary-300 text-xs font-medium border border-primary-500/10">{h}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedPost.visualDirection && (
                    <div>
                      <label className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold block mb-2">Visual Direction</label>
                      <p className="text-sm text-dark-300 leading-relaxed">{selectedPost.visualDirection}</p>
                    </div>
                  )}

                  <div className="divider" />

                  <div>
                    <label className="text-[11px] text-dark-500 uppercase tracking-wider font-semibold mb-3 block">Update Status</label>
                    <div className="flex flex-wrap gap-2">
                      {['draft', 'review', 'approved', 'scheduled', 'published'].map(s => (
                        <button key={s} onClick={() => updateStatus(selectedPost.id, s)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                            selectedPost.status === s ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20' : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.04]'
                          }`}>{s}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
