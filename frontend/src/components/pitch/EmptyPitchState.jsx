import { Sparkles, Presentation, Globe, Layers, Rocket } from 'lucide-react';
import GlassCard from './GlassCard';
import { Button } from '../ui/button';

const steps = [
  { title: 'Select a client', description: 'Choose the workspace and brand profile.' },
  { title: 'Generate pitch', description: 'AI builds strategy, KPIs, and narrative.' },
  { title: 'Export deck', description: 'Download a polished investor-ready pitch.' },
];

const templates = [
  { title: 'Startup pitch', icon: Rocket },
  { title: 'Marketing strategy pitch', icon: Sparkles },
  { title: 'Social media growth proposal', icon: Globe },
  { title: 'Investor deck', icon: Presentation },
  { title: 'Brand positioning', icon: Layers },
];

export default function EmptyPitchState({ onGenerate }) {
  return (
    <div className="space-y-8">
      <GlassCard className="p-10 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-primary-400/15 border border-primary-400/30 flex items-center justify-center shadow-[0_0_40px_rgba(255,213,74,0.2)]">
          <Presentation className="w-7 h-7 text-primary-300" />
        </div>
        <h3 className="section-title mt-6">Pitch generation studio</h3>
        <p className="page-subtitle mt-2 max-w-xl mx-auto">
          Build premium client-ready pitch decks with AI. Add strategy, KPIs, and insights with guided templates.
        </p>
        <div className="grid gap-4 sm:grid-cols-3 mt-8">
          {steps.map(step => (
            <div key={step.title} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
              <p className="text-sm font-semibold text-white">{step.title}</p>
              <p className="text-xs text-dark-400 mt-1">{step.description}</p>
            </div>
          ))}
        </div>
        <Button onClick={onGenerate} className="mt-8">Generate a pitch</Button>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-3">
        {templates.map(item => {
          const Icon = item.icon;
          return (
            <GlassCard key={item.title} className="p-5 hover:translate-y-[-2px] transition">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary-300" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-dark-400">Template ready</p>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="section-title">Suggested quick actions</p>
            <p className="text-sm text-dark-400">Jump-start your deck with AI from existing assets.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary">Upload brand brief</Button>
            <Button variant="outline">Import from website</Button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
