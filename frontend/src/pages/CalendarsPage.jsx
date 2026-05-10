import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ArrowUpRight } from 'lucide-react';
import api from '../services/api';

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function CalendarsPage() {
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCalendars = useCallback(async () => {
    try { const data = await api.getCalendars(); setCalendars(data.calendars || []); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCalendars();
  }, [loadCalendars]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Content Calendars</h1>
        <p className="page-subtitle">AI-generated monthly content plans for your clients</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i => <div key={i} className="skeleton h-56 rounded-2xl" />)}
        </div>
      ) : calendars.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Calendar className="w-7 h-7 text-dark-500" /></div>
          <h3 className="text-lg font-semibold text-dark-300 mt-2">No calendars yet</h3>
          <p className="text-dark-500 text-sm mt-1">Generate a strategy for a client to create calendars</p>
          <Link to="/clients" className="btn-primary mt-4 text-sm">Go to Clients</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {calendars.map((cal, i) => (
            <motion.div key={cal.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card glass-card-hover p-6 group">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500/15 to-accent-cyan/15 border border-primary-500/10 flex flex-col items-center justify-center">
                    <span className="text-[9px] text-dark-400 uppercase font-bold tracking-wider">{months[cal.month - 1]}</span>
                    <span className="text-sm font-bold text-white -mt-0.5">{cal.year}</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{months[cal.month - 1]} {cal.year}</h3>
                    <p className="text-[11px] text-dark-500">{cal.client?.businessName}</p>
                  </div>
                </div>
                <span className={`status-${cal.status}`}>{cal.status}</span>
              </div>

              {/* Mini Calendar Grid */}
              <div className="mb-5">
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {['M','T','W','T','F','S','S'].map((d,j) => (
                    <div key={j} className="text-center text-[7px] text-dark-600 font-bold uppercase">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: 30 }, (_, j) => {
                    const day = j + 1;
                    const items = Array.isArray(cal.data?.calendarItems) ? cal.data.calendarItems : [];
                    const item = items.find(e => e.day === day);
                    return (
                      <div key={day} className={`h-5 rounded text-[7px] flex items-center justify-center font-medium transition-colors ${
                        item ? 'bg-primary-600/20 text-primary-300' : 'bg-dark-800/20 text-dark-600'
                      }`} title={item ? `${item.platform} • ${item.contentType}` : `Day ${day}`}>
                        {day}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Link to={`/calendars/${cal.id}`} className="btn-secondary w-full py-2.5 text-xs text-center flex items-center justify-center gap-1.5 font-semibold">
                View Calendar <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
