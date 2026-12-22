import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Settings as SettingsIcon, 
  User, 
  Weight, 
  Ruler, 
  Calendar, 
  Lock, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  Sun,
  Moon,
  Wifi
} from 'lucide-react';
import { motion } from 'framer-motion';

const Settings = () => {
  const { user, updateProfile } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  // Profile Form States
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    weight: user?.weight || 70,
    height: user?.height || 175,
    age: user?.age || 25,
    membershipPlan: user?.membershipPlan || 'Gold'
  });

  // Password Form States
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ text: '', type: '' });
  const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });

  // ESP32 Wi-Fi Config State
  const [esp32IpInput, setEsp32IpInput] = useState(() => {
    const stored = localStorage.getItem('esp32_ip_address');
    return stored ? stored.replace(/^https?:\/\//, '') : '192.168.1.100';
  });
  const [isTestingESP32, setIsTestingESP32] = useState(false);
  const [esp32Message, setEsp32Message] = useState({ text: '', type: '' });

  const handleSaveESP32Ip = async (e) => {
    e.preventDefault();
    setIsTestingESP32(true);
    setEsp32Message({ text: 'Saving & checking ESP32 connection...', type: 'info' });

    const formattedUrl = esp32State?.updateESP32Ip ? esp32State.updateESP32Ip(esp32IpInput) : `http://${esp32IpInput}`;

    try {
      const res = await fetch(`${formattedUrl}/api/status`, { method: 'GET', signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const data = await res.json();
        setEsp32Message({
          text: `🟢 Connection Successful! Node "${data.deviceId || 'ESP32'}" is ONLINE at ${formattedUrl}`,
          type: 'success'
        });
        if (esp32State?.refreshConnection) esp32State.refreshConnection();
      } else {
        setEsp32Message({
          text: `Saved IP (${formattedUrl}), but ESP32 returned HTTP ${res.status}.`,
          type: 'warning'
        });
      }
    } catch (err) {
      setEsp32Message({
        text: `Saved IP (${formattedUrl}). ESP32 is currently unreachable. Make sure ESP32 is powered and connected to Wi-Fi.`,
        type: 'warning'
      });
    } finally {
      setIsTestingESP32(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileMessage({ text: '', type: '' });

    const res = await updateProfile(profileData);
    setIsSavingProfile(false);

    if (res.success) {
      setProfileMessage({ text: 'Fitness profile updated successfully!', type: 'success' });
    } else {
      setProfileMessage({ text: res.message || 'Error updating details.', type: 'error' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ text: 'New passwords do not match.', type: 'error' });
      return;
    }

    setIsSavingPassword(true);
    setPasswordMessage({ text: '', type: '' });

    const res = await updateProfile({ password: passwordData.newPassword });
    setIsSavingPassword(false);

    if (res.success) {
      setPasswordMessage({ text: 'Password changed successfully!', type: 'success' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      setPasswordMessage({ text: res.message || 'Error updating password.', type: 'error' });
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-brand-neon" /> Profile Settings & System Configurations
        </h3>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Configure physical measurements, credentials, and UI preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Fitness Profile Settings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-6 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-brand-neon" /> Body Measurements & Fitness Plan
            </h4>

            {profileMessage.text && (
              <div className={`mb-4 p-3 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                profileMessage.type === 'success' 
                  ? 'bg-brand-neon/5 border-brand-neon/20 text-brand-neon' 
                  : 'bg-rose-500/10 border-rose-500/35 text-rose-400'
              }`}>
                {profileMessage.type === 'success' ? <CheckCircle className="w-4.5 h-4.5" /> : <AlertCircle className="w-4.5 h-4.5" />}
                <span>{profileMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profileData.name}
                    onChange={handleProfileChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Membership Tier Plan
                  </label>
                  <select
                    name="membershipPlan"
                    value={profileData.membershipPlan}
                    onChange={handleProfileChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs text-slate-800 dark:text-white outline-none"
                  >
                    <option value="Basic">Basic (₹1,500/mo)</option>
                    <option value="Silver">Silver (₹2,000/mo)</option>
                    <option value="Gold">Gold (₹2,500/mo)</option>
                    <option value="Platinum">Platinum (₹3,000/mo)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    name="weight"
                    value={profileData.weight}
                    onChange={handleProfileChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    name="height"
                    value={profileData.height}
                    onChange={handleProfileChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={profileData.age}
                    onChange={handleProfileChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="py-2.5 px-6 bg-brand-neon hover:shadow-neon-glow text-dark-bg text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <span>{isSavingProfile ? 'Saving...' : 'Save Profile details'}</span>
              </button>
            </form>
          </div>

          {/* Password Settings */}
          <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-6 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-neon" /> Security Password Adjustment
            </h4>

            {passwordMessage.text && (
              <div className={`mb-4 p-3 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                passwordMessage.type === 'success' 
                  ? 'bg-brand-neon/5 border-brand-neon/20 text-brand-neon' 
                  : 'bg-rose-500/10 border-rose-500/35 text-rose-400'
              }`}>
                {passwordMessage.type === 'success' ? <CheckCircle className="w-4.5 h-4.5" /> : <AlertCircle className="w-4.5 h-4.5" />}
                <span>{passwordMessage.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingPassword}
                className="py-2.5 px-6 bg-brand-neon hover:shadow-neon-glow text-dark-bg text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <span>{isSavingPassword ? 'Updating...' : 'Update Password'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Style, Theme & ESP32 Hardware Control */}
        <div className="space-y-6">
          {/* ESP32 Hardware & Wi-Fi Config */}
          <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Wifi className="w-4.5 h-4.5 text-brand-neon" /> ESP32 Wi-Fi Network Settings
            </h4>
            <p className="text-xs text-slate-400 dark:text-dark-muted leading-relaxed">
              Enter your ESP32's local Wi-Fi IP address. The web dashboard will fetch live telemetry directly over HTTP REST API.
            </p>

            <form onSubmit={handleSaveESP32Ip} className="space-y-3 pt-1">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider mb-1">
                  ESP32 IP Address / Host
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400 font-bold">http://</span>
                  <input
                    type="text"
                    value={esp32IpInput}
                    onChange={(e) => setEsp32IpInput(e.target.value)}
                    placeholder="192.168.1.100"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs font-mono font-bold text-brand-neon outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isTestingESP32}
                className="w-full py-2.5 px-4 bg-brand-neon text-dark-bg hover:shadow-neon-glow rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <span>{isTestingESP32 ? 'Connecting...' : 'Save & Test ESP32 Connection'}</span>
              </button>
            </form>

            {esp32Message.text && (
              <div className={`p-3 rounded-xl border text-[11px] font-semibold leading-relaxed ${
                esp32Message.type === 'success' 
                  ? 'bg-brand-neon/10 border-brand-neon/30 text-brand-neon' 
                  : esp32Message.type === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
              }`}>
                {esp32Message.text}
              </div>
            )}
          </div>

          <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Sun className="w-4.5 h-4.5 text-brand-neon" /> Theme Settings
            </h4>
            <p className="text-xs text-slate-400 dark:text-dark-muted leading-relaxed">
              Toggle theme elements for Rep2Watt's dashboard. A dark layout is recommended for viewing contrast.
            </p>

            <button
              onClick={toggleTheme}
              className="w-full py-3 px-4 bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] hover:bg-slate-200 dark:hover:bg-[#1E2D4A]/50 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2.5 transition-all"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4.5 h-4.5 text-amber-400" />
                  <span>Switch to Light Theme</span>
                </>
              ) : (
                <>
                  <Moon className="w-4.5 h-4.5 text-slate-500" />
                  <span>Switch to Dark Theme</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
