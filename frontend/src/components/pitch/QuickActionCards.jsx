import { Globe, FileText, Sparkles, BarChart3, Presentation } from 'lucide-react';
import GlassCard from './GlassCard';

const actions = [
  { title: 'Generate from website', description: 'Auto-scan and build the story.', icon: Globe },
  { title: 'Generate from brand brief', description: 'Turn docs into slides.', icon: FileText },
  { title: 'AI strategy analysis', description: 'Pull KPIs and growth gaps.', icon: Sparkles },
  { title: 'Competitor insights', description: 'Benchmark positioning.', icon: BarChart3 },
  { title: 'Auto-create presentation', description: 'Full deck from data.', icon: Presentation },
];

export default function QuickActionCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {actions.map(action => {
        const Icon = action.icon;
        return (
          <GlassCard key={action.title} className="p-5 glass-card-hover">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary-300" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{action.title}</p>
                <p className="text-xs text-dark-400 mt-1">{action.description}</p>
              </div>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
