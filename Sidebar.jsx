import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Zap, 
  History, 
  CreditCard, 
  Cpu, 
  Trophy, 
  Settings, 
  ShieldAlert, 
  LogOut,
  Sparkles
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/analytics', label: 'Energy Analytics', icon: Zap },
    { path: '/history', label: 'Workout History', icon: History },
    { path: '/fees', label: 'Fee Management', icon: CreditCard },
    { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { path: '/machines', label: 'Machine Health', icon: Cpu },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  // Insert Admin Panel if user is admin
  if (user && user.role === 'admin') {
    navItems.splice(1, 0, { path: '/admin', label: 'Admin Control', icon: ShieldAlert });
  }

  return (
    <aside className="w-64 fixed inset-y-0 left-0 z-20 flex flex-col glass-card border-r border-slate-200 dark:border-[#1E2D4A] m-4 rounded-2xl h-[calc(100vh-2rem)] overflow-hidden transition-all duration-300">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-200 dark:border-[#1E2D4A] flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-neon/20 flex items-center justify-center border border-brand-neon/30 shadow-neon-glow">
          <Zap className="w-5 h-5 text-brand-neon fill-brand-neon" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider text-slate-800 dark:text-white flex items-center gap-1">
            Rep<span className="text-brand-neon">2</span>Watt
          </h1>
          <span className="text-xs text-slate-400 dark:text-dark-muted font-medium uppercase tracking-widest">
            Smart IoT Gym
          </span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
                ${isActive 
                  ? 'bg-brand-neon/10 text-brand-neon border border-brand-neon/25 shadow-neon-glow' 
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#121B2E]/60 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }
              `}
            >
              <Icon className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Badge Status & Log Out */}
      <div className="p-4 border-t border-slate-200 dark:border-[#1E2D4A] bg-slate-50/50 dark:bg-[#121B2E]/20">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-[#1A263D] flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-[#2D3E5D]">
            {user?.name ? user.name[0] : 'U'}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200">
              {user?.name}
            </h4>
            <span className="text-[10px] text-brand-neon bg-brand-neon/10 border border-brand-neon/20 px-1.5 py-0.5 rounded-full font-medium inline-flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 fill-brand-neon" /> {user?.badgeLevel || 'Eco Trainee'}
            </span>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-500/10 hover:text-rose-400 border border-transparent hover:border-rose-500/25 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
