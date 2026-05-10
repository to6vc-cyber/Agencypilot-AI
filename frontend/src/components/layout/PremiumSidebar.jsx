import { motion, AnimatePresence } from 'framer-motion';
import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronLeft, LogOut, X, Zap } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function SidebarLogo({ collapsed }) {
  return (
    <div className="p-6 border-b border-white/10">
      <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 flex items-center justify-center shrink-0 shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all duration-300">
          <Zap className="w-5.5 h-5.5 text-white" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <h1 className="text-base font-bold text-white tracking-tight truncate">AgencyPilot</h1>
            <p className="text-[9px] text-primary-400 font-bold tracking-widest uppercase">AI Studio</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function NavItem({ item, collapsed, onClick }) {
  return (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onClick}
      className={({ isActive }) =>
        `relative flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
          isActive
            ? 'bg-gradient-to-r from-primary-500/25 to-transparent text-primary-300 shadow-lg shadow-primary-500/10'
            : 'text-dark-400 hover:text-white hover:bg-white/[0.05]'
        } ${collapsed ? 'justify-center' : ''}`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.div
              layoutId="nav-indicator"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-primary-400 shadow-[0_0_16px_rgba(249,194,15,0.8)]"
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            />
          )}
          <div className={`transition-all duration-200 ${isActive ? 'text-primary-400' : 'text-dark-500 group-hover:text-dark-300'}`}>
            <item.icon className="w-5 h-5" strokeWidth={1.5} />
          </div>
          {!collapsed && (
            <span className="truncate">{item.label}</span>
          )}
          {collapsed && (
            <div className="absolute left-full ml-2 px-3 py-1.5 rounded-lg bg-black/90 border border-white/20 text-xs text-white font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-50 shadow-xl backdrop-blur-sm">
              {item.label}
            </div>
          )}
        </>
      )}
    </NavLink>
  );
}

function UserProfile({ collapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.name || 'Workspace User';
  const workspace = user?.company || `${user?.role || 'member'} workspace`;
  const avatar = displayName.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'U';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="p-5 border-t border-white/10 bg-gradient-to-t from-white/5 to-transparent">
      <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-lg shadow-primary-500/20 ring-2 ring-white/10">
          {avatar}
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="flex-1 min-w-0"
          >
            <p className="text-sm font-semibold text-white truncate">{displayName}</p>
            <p className="text-xs text-dark-400 truncate capitalize">{workspace}</p>
          </motion.div>
        )}
        {!collapsed && (
          <button 
            onClick={handleLogout} 
            className="p-2 rounded-lg hover:bg-white/10 text-dark-400 hover:text-white transition-all duration-200 shrink-0"
            title="Log out"
          >
            <LogOut className="w-4 h-4" strokeWidth={2} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function PremiumSidebar({ navItems, collapsed, setCollapsed, sidebarOpen, setSidebarOpen }) {
  return (
    <>
      <aside className={`app-sidebar hidden lg:flex flex-col shrink-0 ${collapsed ? 'w-[88px]' : 'w-[270px]'} bg-gradient-to-b from-white/5 to-transparent border-r border-white/10 transition-all duration-300 relative z-20`}>
        <SidebarLogo collapsed={collapsed} />
        <nav className="flex-1 py-3 px-2.5 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavItem key={item.path} item={item} collapsed={collapsed} />
          ))}
        </nav>
        <UserProfile collapsed={collapsed} />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3.5 top-20 w-7 h-7 rounded-full bg-gradient-to-br from-primary-500/40 to-primary-600/40 border border-white/20 hover:from-primary-500/60 hover:to-primary-600/60 hover:border-white/40 flex items-center justify-center text-white hover:text-primary-300 transition-all duration-200 z-50 shadow-lg hover:shadow-primary-500/30"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} strokeWidth={2} />
        </button>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-[290px] bg-gradient-to-b from-white/8 to-transparent lg:hidden flex flex-col shadow-2xl shadow-black/50 border-r border-white/10 z-50"
            >
              <div className="p-5 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-black" />
                  </div>
                  <span className="font-bold text-white tracking-tight">AgencyPilot AI</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-dark-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 py-3 px-2.5 space-y-1 overflow-y-auto">
                {navItems.map(item => (
                  <NavItem key={item.path} item={item} collapsed={false} onClick={() => setSidebarOpen(false)} />
                ))}
              </nav>
              <UserProfile collapsed={false} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
