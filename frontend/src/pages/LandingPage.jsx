import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap, Brain, TrendingUp, Calendar, MessageSquare, Users,
  BarChart3, CheckCircle, ArrowRight, Sparkles, Target,
  ChevronRight, Star, Play
} from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI Content Strategy', desc: 'Generate comprehensive content strategies tailored to each client\'s brand and audience.' },
  { icon: Target, title: 'Competitor Analysis', desc: 'Deep dive into competitor positioning, content gaps, and viral patterns.' },
  { icon: TrendingUp, title: 'Trend Discovery', desc: 'Discover viral trends, hooks, and formats across Instagram, LinkedIn, TikTok.' },
  { icon: Calendar, title: 'AI Content Calendar', desc: 'Auto-generate 30-day content calendars with hooks, captions, and CTAs.' },
  { icon: MessageSquare, title: 'Caption Generator', desc: 'Create platform-specific captions matching brand tone and audience psychology.' },
  { icon: Users, title: 'Client Pitch Generator', desc: 'Generate investor-grade pitch documents with KPI goals and roadmaps.' },
  { icon: BarChart3, title: 'Reporting Dashboard', desc: 'Track engagement, growth, and content performance with AI insights.' },
  { icon: CheckCircle, title: 'Approval Workflow', desc: 'Streamline content review from draft to published with status tracking.' },
];

const steps = [
  { num: '01', title: 'Add Client', desc: 'Enter business details, audience, goals, and brand voice.', icon: Users },
  { num: '02', title: 'AI Generates Strategy', desc: 'Research, competitor analysis, content pillars, and trend discovery.', icon: Brain },
  { num: '03', title: 'Full Content System', desc: '30-day calendar, captions, hashtags, and deliverables roadmap.', icon: Calendar },
];

export default function LandingPage() {
  const [hoveredFeature, setHoveredFeature] = useState(null);

  return (
    <div className="min-h-screen bg-dark-950 grid-bg">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">AgencyPilot <span className="text-primary-400">AI</span></span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-dark-400 hover:text-white transition-colors">Features</a>
            <a href="#workflow" className="text-sm text-dark-400 hover:text-white transition-colors">How It Works</a>
            <a href="#pricing" className="text-sm text-dark-400 hover:text-white transition-colors">Pricing</a>
            <Link to="/login" className="text-sm text-dark-300 hover:text-white transition-colors">Sign In</Link>
            <Link to="/signup" className="btn-primary text-sm flex items-center gap-2">
              Start Automating <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-accent-cyan/10 rounded-full blur-[128px] pointer-events-none" />

        <div className="max-w-7xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-sm mb-8">
              <Sparkles className="w-4 h-4" />
              Powered by GPT-4.1 & Claude 3.7 Sonnet
            </div>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
            Run Your Digital Marketing{' '}
            <span className="gradient-text">Agency with AI.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-dark-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Automate content strategy, research, calendars, trends, reporting, and client deliverables
            using AI workflows powered by AgencyPilot + OpenRouter.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="btn-primary px-8 py-3.5 text-base flex items-center gap-2 glow-violet">
              Start Free <ArrowRight className="w-5 h-5" />
            </Link>
            <button className="btn-secondary px-8 py-3.5 text-base flex items-center gap-2">
              <Play className="w-5 h-5" /> Watch Demo
            </button>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-20 relative">
            <div className="glass-card p-2 max-w-5xl mx-auto glow-violet">
              <div className="bg-dark-900 rounded-xl p-6 relative overflow-hidden">
                {/* Mock Dashboard */}
                <div className="flex gap-4 mb-4">
                  {['Total Clients: 24', 'Active Strategies: 18', 'Generated Posts: 342', 'Pending Approvals: 8'].map((stat, i) => (
                    <div key={i} className="flex-1 glass-card p-4 text-center">
                      <p className="text-2xl font-bold text-white">{stat.split(': ')[1]}</p>
                      <p className="text-xs text-dark-400 mt-1">{stat.split(': ')[0]}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2 glass-card p-4 h-48">
                    <p className="text-xs text-dark-400 mb-3">Content Calendar — May 2026</p>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: 28 }, (_, i) => (
                        <div key={i} className={`h-5 rounded text-[8px] flex items-center justify-center ${
                          i % 3 === 0 ? 'bg-primary-600/30 text-primary-300' :
                          i % 5 === 0 ? 'bg-accent-emerald/20 text-accent-emerald' :
                          'bg-dark-800/50 text-dark-500'
                        }`}>
                          {i + 1}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="glass-card p-4 h-48">
                    <p className="text-xs text-dark-400 mb-3">AI Insights</p>
                    <div className="space-y-2">
                      {['Engagement up 23%', 'Best time: 10-11 AM', 'Reels outperform 3x', 'Carousels trending'].map((insight, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-dark-300">
                          <Star className="w-3 h-3 text-primary-400" />
                          {insight}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Gradient overlay */}
                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-dark-900 to-transparent" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-primary-400 text-sm font-semibold mb-3 uppercase tracking-wider">Features</p>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Everything your agency needs</h2>
            <p className="text-dark-400 text-lg max-w-2xl mx-auto">
              From strategy to execution, AgencyPilot AI handles the heavy lifting so you can focus on growing your clients.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                onMouseEnter={() => setHoveredFeature(i)}
                onMouseLeave={() => setHoveredFeature(null)}
                className="glass-card glass-card-hover p-6 cursor-pointer transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 ${
                  hoveredFeature === i ? 'bg-primary-500 shadow-lg shadow-primary-500/30' : 'bg-primary-500/10'
                }`}>
                  <feature.icon className={`w-6 h-6 transition-colors ${hoveredFeature === i ? 'text-white' : 'text-primary-400'}`} />
                </div>
                <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
                <p className="text-dark-400 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="py-24 px-6 relative">
        <div className="absolute inset-0 animated-gradient opacity-30" />
        <div className="max-w-7xl mx-auto relative">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-primary-400 text-sm font-semibold mb-3 uppercase tracking-wider">How It Works</p>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Three steps to automation</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card p-8 text-center relative overflow-hidden"
              >
                <div className="absolute top-4 right-4 text-6xl font-black text-primary-500/10">{step.num}</div>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mx-auto mb-6">
                  <step.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-dark-400 leading-relaxed">{step.desc}</p>
                {i < steps.length - 1 && (
                  <ChevronRight className="hidden md:block absolute -right-6 top-1/2 -translate-y-1/2 w-8 h-8 text-primary-500/40 z-10" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-primary-400 text-sm font-semibold mb-3 uppercase tracking-wider">Pricing</p>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Simple, transparent pricing</h2>
            <p className="text-dark-400 text-lg max-w-2xl mx-auto">Start free, scale as you grow. No hidden fees.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Starter',
                price: '$49',
                period: '/month',
                desc: 'For freelancers just getting started',
                features: ['3 clients', 'AI content strategy', 'Caption generator', 'Basic reporting', 'Email support'],
                cta: 'Start Free Trial',
                popular: false,
              },
              {
                name: 'Professional',
                price: '$129',
                period: '/month',
                desc: 'For growing agencies',
                features: ['15 clients', 'Full AI workflow suite', 'Content calendar & scheduling', 'Client pitch generator', 'Competitor analysis', 'Priority support', 'Export (PDF, DOCX, MD)'],
                cta: 'Start Free Trial',
                popular: true,
              },
              {
                name: 'Agency',
                price: '$299',
                period: '/month',
                desc: 'For established agencies at scale',
                features: ['Unlimited clients', 'Everything in Pro', 'White-label reports', 'API access', 'Custom AI prompts', 'Dedicated account manager', 'Custom integrations'],
                cta: 'Contact Sales',
                popular: false,
              },
            ].map((plan, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card p-8 relative ${plan.popular ? 'border-primary-500/50 glow-violet' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 text-white text-xs font-semibold">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <p className="text-dark-500 text-sm mt-1">{plan.desc}</p>
                <div className="flex items-baseline gap-1 mt-6 mb-6">
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-dark-500 text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2.5 text-sm text-dark-300">
                      <CheckCircle className="w-4 h-4 text-accent-emerald shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/signup"
                  className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                    plan.popular
                      ? 'btn-primary w-full'
                      : 'btn-secondary w-full'
                  }`}>
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="glass-card p-12 text-center relative overflow-hidden glow-violet">
            <div className="absolute inset-0 animated-gradient opacity-20" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Replace hours of agency work with <span className="gradient-text">AI automations.</span>
              </h2>
              <p className="text-dark-400 text-lg mb-8 max-w-xl mx-auto">
                Join agencies already saving 20+ hours per week with intelligent content automation.
              </p>
              <Link to="/signup" className="btn-primary px-10 py-4 text-lg inline-flex items-center gap-3">
                Generate Strategy Now <Sparkles className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-dark-800/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary-500" />
            <span className="text-sm text-dark-400">© 2026 AgencyPilot AI. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-dark-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
