import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import heroImage from '../assets/hero.png';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="auth-panel"
      >
        <div className="hidden lg:block auth-visual">
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/80 to-dark-900/30" />
          <div className="relative z-10 flex h-full flex-col justify-between p-10">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:shadow-primary-500/50 transition-all duration-300">
                <Zap className="w-5.5 h-5.5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-lg font-bold text-white group-hover:text-primary-200 transition-colors">AgencyPilot AI</span>
            </Link>
            <div>
              <p className="text-3xl font-bold text-white leading-tight mb-8">Manage your entire agency in one beautiful workspace</p>
              <div className="grid gap-4">
                {['✨ Shared team assignments', '🤖 AI-powered content workflows', '📊 Real-time performance insights'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-dark-200">
                    <CheckCircle2 className="w-5 h-5 text-primary-400 shrink-0" /> {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">AgencyPilot <span className="text-primary-400">AI</span></span>
            </Link>
          </div>
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-400 mb-2">Welcome Back</p>
            <h1 className="text-3xl font-bold text-white">Sign In</h1>
            <p className="text-dark-400 text-sm mt-2">Access your AI-powered marketing workspace</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 p-4 rounded-lg bg-gradient-to-r from-accent-rose/15 to-accent-rose/5 border border-accent-rose/30 text-accent-rose text-sm mb-6"
            >
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="input-label">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  placeholder="you@agency.com"
                  className="input-field pl-11" 
                  required 
                />
              </div>
            </div>
            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  placeholder="••••••••"
                  className="input-field pl-11" 
                  required 
                />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading} 
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-base font-semibold"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-transparent border-t-current rounded-full animate-spin" /> 
                  Signing in...
                </>
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-dark-500 text-sm mt-8">
            Need access? <span className="text-primary-400 font-medium">Contact your admin</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
