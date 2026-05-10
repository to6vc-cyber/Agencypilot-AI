import { useEffect, useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, Brain, Calendar, TrendingUp,
  FileCheck, BarChart3, Settings, Menu,
  MessageSquare, Presentation, Bell, ShieldCheck
} from 'lucide-react';
import PremiumSidebar from '../components/layout/PremiumSidebar';
import api from '../services/api';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { path: '/clients', icon: Users, label: 'Clients' },
  { path: '/strategies', icon: Brain, label: 'Strategies' },
  { path: '/calendars', icon: Calendar, label: 'Calendars' },
  { path: '/trends', icon: TrendingUp, label: 'Trends' },
  { path: '/captions', icon: MessageSquare, label: 'Captions' },
  { path: '/pitch', icon: Presentation, label: 'Pitch Builder' },
  { path: '/deliverables', icon: FileCheck, label: 'Deliverables' },
  { path: '/reports', icon: BarChart3, label: 'Reports' },
  { path: '/team', icon: Users, label: 'Team' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

function UserNotice({ currentPage }) {
  return (
    <div className="hidden lg:flex items-center gap-3">
      {currentPage && (
        <motion.h2
          key={currentPage.label}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-semibold text-dark-200"
        >
          {currentPage.label}
        </motion.h2>
      )}
    </div>
  );
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    api.getNotifications()
      .then(data => {
        if (active) setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [location.pathname]);

  // Get page title from current route
  const currentPage = navItems.find(item => {
    if (item.end) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  });

  return (
    <div className="app-shell flex h-screen grid-bg overflow-hidden">
      <PremiumSidebar
        navItems={navItems}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="app-header h-16 flex items-center justify-between px-6 backdrop-blur-md shrink-0 border-b border-white/10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="lg:hidden p-2 rounded-lg hover:bg-white/10 text-dark-400 hover:text-white transition-colors duration-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <UserNotice currentPage={currentPage} />
          </div>
          <div className="flex items-center gap-3">
            <NavLink 
              to="/team" 
              className="p-2 rounded-lg hover:bg-white/10 text-dark-400 hover:text-white transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 ring-2 ring-black text-[9px] leading-4 text-black text-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </NavLink>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary-500/10 to-primary-600/10 border border-primary-500/20 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-primary-400" />
              <span className="text-dark-300 text-[11px] font-semibold">Secure</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 xl:p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="page-shell"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
