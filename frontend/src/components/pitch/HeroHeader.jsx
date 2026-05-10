import { Sparkles, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '../ui/badge';

export default function HeroHeader() {
  return (
    <div className="relative space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge>
          <TrendingUp className="w-3.5 h-3.5" />
          Avg. 6x faster pitch creation
        </Badge>
        <span className="premium-badge">
          <Sparkles className="w-3.5 h-3.5" />
          AI-guided
        </span>
      </div>
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="page-title"
      >
        Create AI-powered investor-grade pitch decks in seconds
      </motion.h1>
      <p className="page-subtitle max-w-2xl">
        Turn client data into polished, enterprise-ready presentations. Auto-generate strategy, KPIs, market insights, and deliverables with premium visuals.
      </p>
    </div>
  );
}
