import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Sun, 
  Moon, 
  Flame, 
  Bell, 
  Wifi, 
  WifiOff, 
  Check, 
  Trash2 
} from 'lucide-react';

const Navbar = ({ title, cloudStatus }) => {
  const { user, isOfflineMode } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Dummy default notification alerts (can be dynamically appended by websockets!)
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Eco Badge Unlocked', text: 'Congratulations! You reached the "Green Lifter" rank.', time: '5m ago', read: false },
    { id: 2, title: 'Gym Fee Reduction', text: '₹34.50 was deducted from your monthly dues.', time: '1h ago', read: false },
    { id: 3, title: 'ESP32 IoT Sync Active', text: 'Machine LPD-01 successfully connected.', time: '2h ago', read: true }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <header className="glass-card border-b border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-4 flex items-center justify-between shadow-sm relative z-10 transition-all duration-300">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white capitalize">
          {title}
        </h2>
        <p className="text-xs text-slate-500 dark:text-dark-muted hidden sm:block">
          Smart Energy Machine Diagnostics Panel
        </p>
      </div>

      {/* Control Widgets */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* ESP32 Wi-Fi Status Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs font-semibold">
          {cloudStatus?.isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-brand-neon animate-pulse" />
              <span className="text-slate-600 dark:text-slate-300 hidden md:inline">Cloud:</span>
              <span className="text-brand-neon">🟢 ONLINE</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-rose-500 animate-bounce" />
              <span className="text-slate-600 dark:text-slate-300 hidden md:inline">Cloud:</span>
              <span className="text-rose-500 font-bold">🔴 OFFLINE</span>
            </>
          )}
        </div>

        {/* Workout Streak */}
        {user?.role === 'user' && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-500 text-xs font-bold shadow-sm">
            <Flame className="w-4 h-4 fill-orange-500" />
            <span>{user?.workoutStreak || 0} Day Streak</span>
          </div>
        )}

        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#121B2E]/60 hover:bg-slate-200 dark:hover:bg-[#1A263D] border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors duration-200 relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-[#070B13]"></span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-card border border-slate-200 dark:border-[#1E2D4A] shadow-lg rounded-2xl overflow-hidden py-2 animate-fadeIn z-50">
              <div className="px-4 py-2 border-b border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between">
                <span className="text-sm font-bold text-slate-800 dark:text-white">Alert Logs</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllRead}
                    className="text-xs text-brand-neon hover:underline flex items-center gap-1 font-medium"
                  >
                    <Check className="w-3 h-3" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1E2D4A]">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 dark:text-dark-muted">
                    No new alerts logged.
                  </div>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className={`p-3 hover:bg-slate-50 dark:hover:bg-[#121B2E]/30 transition-colors duration-150 ${!n.read ? 'bg-brand-neon/5' : ''}`}>
                      <div className="flex justify-between items-start mb-0.5">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{n.title}</span>
                        <span className="text-[10px] text-slate-400 dark:text-dark-muted">{n.time}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-dark-muted leading-snug">{n.text}</p>
                      <div className="flex justify-end gap-2 mt-1">
                        <button 
                          onClick={() => deleteNotification(n.id)}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#121B2E]/60 hover:bg-slate-200 dark:hover:bg-[#1A263D] border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors duration-200"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
