import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, CalendarDays, CheckCircle2, ClipboardList, Clock, Mail,
  Check, Copy, Plus, Search, Send, Trash2, UserPlus, UserRound, Users, X
} from 'lucide-react';
import { useToast } from '../components/Toast';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

const assignmentTypes = ['strategy', 'content', 'calendar', 'pitch', 'review', 'other'];
const priorities = ['low', 'medium', 'high', 'urgent'];
const statuses = ['pending', 'in_progress', 'completed', 'cancelled'];

const priorityStyles = {
  urgent: 'bg-accent-rose/12 text-accent-rose border-accent-rose/25',
  high: 'bg-accent-amber/12 text-accent-amber border-accent-amber/25',
  medium: 'bg-primary-500/12 text-primary-300 border-primary-500/25',
  low: 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20'
};

const statusStyles = {
  pending: 'bg-dark-700/40 text-dark-300 border-dark-600/40',
  in_progress: 'bg-accent-amber/12 text-accent-amber border-accent-amber/25',
  completed: 'bg-accent-emerald/12 text-accent-emerald border-accent-emerald/25',
  cancelled: 'bg-accent-rose/10 text-accent-rose border-accent-rose/20'
};

const initialForm = {
  assignedToId: '',
  clientId: '',
  title: '',
  description: '',
  type: 'content',
  priority: 'medium',
  dueDate: ''
};

const initialMemberForm = {
  name: '',
  email: '',
  password: '',
  role: 'member'
};

function formatLabel(value) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
}

function initials(name = '', email = '') {
  const source = name.trim() || email.trim();
  return source.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'U';
}

function generatePassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint32Array(14);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, value => alphabet[value % alphabet.length]).join('');
}

export default function TeamPage() {
  const toast = useToast();
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [clients, setClients] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [view, setView] = useState('my');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingMember, setCreatingMember] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [memberForm, setMemberForm] = useState(initialMemberForm);
  const [createdLogin, setCreatedLogin] = useState(null);
  const [copiedLogin, setCopiedLogin] = useState(false);
  const [form, setForm] = useState(initialForm);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [memberData, clientData, notificationData] = await Promise.all([
        api.getTeamMembers(),
        api.getClients(),
        api.getNotifications()
      ]);
      setMembers(memberData.members || []);
      setClients(clientData.clients || []);
      setNotifications(notificationData.notifications || []);
      setUnreadCount(notificationData.unreadCount || 0);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadAssignments = useCallback(async () => {
    try {
      const params = { view };
      if (status !== 'all') params.status = status;
      const data = await api.getAssignments(params);
      setAssignments(data.assignments || []);
    } catch (err) {
      toast.error(err.message);
    }
  }, [status, toast, view]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadWorkspace();
  }, [loadWorkspace]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAssignments();
  }, [loadAssignments]);

  async function handleCreateAssignment(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.createAssignment({
        ...form,
        clientId: form.clientId || undefined,
        dueDate: form.dueDate || undefined
      });
      setForm(initialForm);
      setShowModal(false);
      await Promise.all([loadAssignments(), loadWorkspace()]);
      toast.success('Work assigned successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateMember(event) {
    event.preventDefault();
    setCreatingMember(true);
    setCreatedLogin(null);
    try {
      const data = await api.createTeamMember(memberForm);
      setCreatedLogin(data.credentials);
      setMemberForm(initialMemberForm);
      await loadWorkspace();
      toast.success('Team login created');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreatingMember(false);
    }
  }

  async function copyCreatedLogin() {
    if (!createdLogin) return;
    await navigator.clipboard.writeText(`Email: ${createdLogin.email}\nPassword: ${createdLogin.password}`);
    setCopiedLogin(true);
    toast.success('Login copied');
    setTimeout(() => setCopiedLogin(false), 1800);
  }

  async function handleStatusChange(id, nextStatus) {
    try {
      const data = await api.updateAssignmentStatus(id, nextStatus);
      setAssignments(prev => prev.map(item => item.id === id ? data.assignment : item));
      toast.success('Task status updated');
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this assignment?')) return;
    try {
      await api.deleteAssignment(id);
      setAssignments(prev => prev.filter(item => item.id !== id));
      toast.success('Assignment deleted');
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function markAllRead() {
    try {
      await api.markNotificationsRead();
      setNotifications(prev => prev.map(item => ({ ...item, read: true })));
      setUnreadCount(0);
    } catch (err) {
      toast.error(err.message);
    }
  }

  const filteredAssignments = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return assignments;
    return assignments.filter(item =>
      item.title.toLowerCase().includes(term) ||
      item.description?.toLowerCase().includes(term) ||
      item.client?.businessName?.toLowerCase().includes(term) ||
      item.assignedTo?.name?.toLowerCase().includes(term)
    );
  }, [assignments, search]);

  const activeCount = assignments.filter(item => ['pending', 'in_progress'].includes(item.status)).length;
  const canManageAll = ['owner', 'admin'].includes(user?.role);

  return (
    <div className="space-y-8">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Team Workspace</h1>
          <p className="page-subtitle">Assign client work, share context, and track handoffs</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {canManageAll && (
            <button onClick={() => { setCreatedLogin(null); setMemberForm(prev => ({ ...prev, password: prev.password || generatePassword() })); setShowMemberModal(true); }} className="btn-secondary flex items-center gap-2 w-fit">
              <UserPlus className="w-4 h-4" /> Create Team Login
            </button>
          )}
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" /> Assign Work
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-dark-500 font-semibold uppercase tracking-wider">Members</span>
            <Users className="w-4 h-4 text-primary-400" />
          </div>
          <p className="stat-number mt-3">{members.length}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-dark-500 font-semibold uppercase tracking-wider">Active Work</span>
            <ClipboardList className="w-4 h-4 text-accent-amber" />
          </div>
          <p className="stat-number mt-3">{activeCount}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-dark-500 font-semibold uppercase tracking-wider">Unread</span>
            <Bell className="w-4 h-4 text-accent-cyan" />
          </div>
          <p className="stat-number mt-3">{unreadCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-5">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              {[
                { id: 'my', label: 'Assigned to me' },
                { id: 'created', label: 'Created by me' },
                ...(canManageAll ? [{ id: 'all', label: 'All work' }] : [])
              ].map(item => (
                <button key={item.id} onClick={() => setView(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    view === item.id ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20' : 'bg-dark-800/50 text-dark-400 hover:text-dark-200 border border-white/[0.04]'
                  }`}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <select value={status} onChange={event => setStatus(event.target.value)} className="input-field sm:w-44">
                <option value="all">All statuses</option>
                {statuses.map(item => <option key={item} value={item}>{formatLabel(item)}</option>)}
              </select>
              <div className="relative sm:w-64">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search work..." className="input-field pl-10" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(item => <div key={item} className="skeleton h-36 rounded-2xl" />)}
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="empty-state glass-card">
              <div className="empty-state-icon"><ClipboardList className="w-7 h-7 text-dark-500" /></div>
              <h3 className="text-lg font-semibold text-dark-300 mt-2">No work found</h3>
              <p className="text-dark-500 text-sm mt-1">Create an assignment to share a specific task with a teammate.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAssignments.map((item, index) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}
                  className="glass-card p-5">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`chip border ${statusStyles[item.status] || statusStyles.pending}`}>{formatLabel(item.status)}</span>
                        <span className={`chip border ${priorityStyles[item.priority] || priorityStyles.medium}`}>{formatLabel(item.priority)}</span>
                        <span className="chip bg-dark-800/50 text-dark-400 border border-white/[0.04]">{formatLabel(item.type)}</span>
                      </div>
                      <h3 className="text-base font-bold text-white break-words">{item.title}</h3>
                      {item.description && <p className="text-sm text-dark-400 mt-1.5 leading-relaxed">{item.description}</p>}
                      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-xs text-dark-500">
                        <span className="flex items-center gap-1.5"><UserRound className="w-3.5 h-3.5" /> To {item.assignedTo?.name}</span>
                        <span className="flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> By {item.assignedBy?.name}</span>
                        {item.client && <span className="flex items-center gap-1.5"><ClipboardList className="w-3.5 h-3.5" /> {item.client.businessName}</span>}
                        {item.dueDate && <span className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" /> {new Date(item.dueDate).toLocaleDateString()}</span>}
                      </div>
                    </div>
                    <div className="flex flex-wrap lg:justify-end gap-2">
                      {statuses.filter(next => next !== item.status).slice(0, 3).map(next => (
                        <button key={next} onClick={() => handleStatusChange(item.id, next)}
                          className="btn-secondary px-3 py-2 text-xs">
                          {formatLabel(next)}
                        </button>
                      ))}
                      {(item.assignedById === user?.id || canManageAll) && (
                        <button onClick={() => handleDelete(item.id)} className="btn-danger px-3 py-2">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div className="glass-card p-5">
            <div className="card-header">
              <h2 className="card-title">Team Members</h2>
              <span className="text-xs text-dark-600">{members.length}</span>
            </div>
            <div className="space-y-3">
              {members.map(member => (
                <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl bg-dark-800/20 border border-white/[0.03]">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center text-white font-bold text-xs shrink-0">
                    {initials(member.name, member.email)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-dark-200 truncate">{member.name}</p>
                    <p className="text-[11px] text-dark-500 truncate flex items-center gap-1"><Mail className="w-3 h-3" /> {member.email}</p>
                  </div>
                  <span className="chip bg-primary-500/10 text-primary-300 border border-primary-500/20">{member.role}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="card-header">
              <h2 className="card-title">Notifications</h2>
              {unreadCount > 0 && <button onClick={markAllRead} className="text-xs text-primary-300 hover:text-primary-200">Mark read</button>}
            </div>
            <div className="space-y-3">
              {notifications.slice(0, 6).map(item => (
                <div key={item.id} className={`p-3 rounded-xl border ${item.read ? 'bg-dark-800/15 border-white/[0.03]' : 'bg-primary-500/8 border-primary-500/15'}`}>
                  <div className="flex items-start gap-2">
                    {item.type === 'completion' ? <CheckCircle2 className="w-4 h-4 text-accent-emerald mt-0.5" /> : <Clock className="w-4 h-4 text-primary-400 mt-0.5" />}
                    <div>
                      <p className="text-xs font-semibold text-dark-200">{item.title}</p>
                      <p className="text-xs text-dark-500 mt-1 leading-relaxed">{item.message}</p>
                    </div>
                  </div>
                </div>
              ))}
              {notifications.length === 0 && <p className="text-xs text-dark-600 text-center py-5">No notifications yet</p>}
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {showMemberModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowMemberModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[560px] md:max-h-[85vh] bg-dark-900 border border-white/[0.06] rounded-2xl z-50 overflow-y-auto shadow-2xl shadow-black/50">
              <div className="sticky top-0 bg-dark-900/95 backdrop-blur-xl p-6 border-b border-white/[0.04] flex items-center justify-between z-10">
                <div>
                  <h2 className="text-lg font-bold text-white">Create Team Login</h2>
                  <p className="text-xs text-dark-500 mt-0.5">Create an email and password to share with your teammate</p>
                </div>
                <button onClick={() => setShowMemberModal(false)} className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateMember} className="p-6 space-y-5">
                <div>
                  <label className="input-label">Full name</label>
                  <input required value={memberForm.name} onChange={event => setMemberForm(prev => ({ ...prev, name: event.target.value }))} className="input-field" placeholder="Team member name" />
                </div>

                <div>
                  <label className="input-label">Login email</label>
                  <input required type="email" value={memberForm.email} onChange={event => setMemberForm(prev => ({ ...prev, email: event.target.value }))} className="input-field" placeholder="member@example.com" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
                  <div>
                    <label className="input-label">Password to share</label>
                    <input required value={memberForm.password} onChange={event => setMemberForm(prev => ({ ...prev, password: event.target.value }))} className="input-field" minLength={8} />
                  </div>
                  <div className="flex items-end">
                    <button type="button" onClick={() => setMemberForm(prev => ({ ...prev, password: generatePassword() }))} className="btn-secondary h-[46px] px-4 text-xs">
                      Generate
                    </button>
                  </div>
                </div>

                <div>
                  <label className="input-label">Role</label>
                  <select value={memberForm.role} onChange={event => setMemberForm(prev => ({ ...prev, role: event.target.value }))} className="input-field">
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {createdLogin && (
                  <div className="p-4 rounded-xl bg-accent-emerald/8 border border-accent-emerald/20">
                    <p className="text-xs text-accent-emerald font-semibold mb-3">Login created. Share this with the teammate:</p>
                    <div className="space-y-1.5 text-sm text-dark-200">
                      <p><span className="text-dark-500">Email:</span> {createdLogin.email}</p>
                      <p><span className="text-dark-500">Password:</span> {createdLogin.password}</p>
                    </div>
                    <button type="button" onClick={copyCreatedLogin} className="btn-secondary mt-4 py-2 px-3 text-xs flex items-center gap-2">
                      {copiedLogin ? <Check className="w-3.5 h-3.5 text-accent-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedLogin ? 'Copied' : 'Copy Login'}
                    </button>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowMemberModal(false)} className="btn-ghost">Close</button>
                  <button type="submit" disabled={creatingMember} className="btn-primary flex items-center gap-2">
                    {creatingMember ? <div className="w-4 h-4 spinner" /> : <UserPlus className="w-4 h-4" />}
                    Create Login
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}

        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[620px] md:max-h-[85vh] bg-dark-900 border border-white/[0.06] rounded-2xl z-50 overflow-y-auto shadow-2xl shadow-black/50">
              <div className="sticky top-0 bg-dark-900/95 backdrop-blur-xl p-6 border-b border-white/[0.04] flex items-center justify-between z-10">
                <div>
                  <h2 className="text-lg font-bold text-white">Assign Work</h2>
                  <p className="text-xs text-dark-500 mt-0.5">Share a task, context, due date, and related client</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateAssignment} className="p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Assign to</label>
                    <select required value={form.assignedToId} onChange={event => setForm(prev => ({ ...prev, assignedToId: event.target.value }))} className="input-field">
                      <option value="">Select member</option>
                      {members.map(member => <option key={member.id} value={member.id}>{member.name} ({member.email})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Client data</label>
                    <select value={form.clientId} onChange={event => setForm(prev => ({ ...prev, clientId: event.target.value }))} className="input-field">
                      <option value="">No client attached</option>
                      {clients.map(client => <option key={client.id} value={client.id}>{client.businessName}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="input-label">Work title</label>
                  <input required value={form.title} onChange={event => setForm(prev => ({ ...prev, title: event.target.value }))} className="input-field" placeholder="Review April calendar, write captions, prepare pitch..." />
                </div>

                <div>
                  <label className="input-label">Context to share</label>
                  <textarea value={form.description} onChange={event => setForm(prev => ({ ...prev, description: event.target.value }))} className="input-field" rows={4} placeholder="Add the exact brief, notes, links, or expectations for this handoff." />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="input-label">Type</label>
                    <select value={form.type} onChange={event => setForm(prev => ({ ...prev, type: event.target.value }))} className="input-field">
                      {assignmentTypes.map(item => <option key={item} value={item}>{formatLabel(item)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Priority</label>
                    <select value={form.priority} onChange={event => setForm(prev => ({ ...prev, priority: event.target.value }))} className="input-field">
                      {priorities.map(item => <option key={item} value={item}>{formatLabel(item)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Due date</label>
                    <input type="date" value={form.dueDate} onChange={event => setForm(prev => ({ ...prev, dueDate: event.target.value }))} className="input-field" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-ghost">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="w-4 h-4 spinner" /> : <Send className="w-4 h-4" />}
                    Assign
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
