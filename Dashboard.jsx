import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Zap,
  Flame,
  Dumbbell,
  Leaf,
  TrendingUp,
  Timer,
  RefreshCw,
  Award,
  Cloud,
  CloudOff,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { useThingSpeakTelemetry } from '../hooks/useThingSpeakTelemetry';
import { fetchTelemetryHistory } from '../services/thingSpeakApi';
import { useRef } from 'react';

const Dashboard = ({ setActiveSession }) => {
  const { user, setUser, isOfflineMode } = useAuth();

  const [historyData, setHistoryData] = useState([]);
  const [stats, setStats] = useState({
    totalReps: 0,
    totalDuration: 0,
    totalCalories: 0,
    sessionsCount: 0,
  });

  // ── ThingSpeak live telemetry ─────────────────────────────────────────────
  const { telemetry, isOnline, isLoading, lastUpdated, error, formatDuration, refresh } =
    useThingSpeakTelemetry();

  // ── Fetch historical stats from backend (if available) ───────────────────
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const statsRes = await api.get('/workout/stats');
        if (statsRes.data.success) setStats(statsRes.data.stats);
      } catch {
        // Offline fallback – calculate from local storage
        const localHistory = JSON.parse(localStorage.getItem('rep2watt_history') || '[]');
        let totalReps = 0, totalDuration = 0, totalCalories = 0, totalEnergy = 0;
        
        localHistory.forEach(w => {
          totalReps += (w.reps || 0);
          totalDuration += (w.duration || 0);
          totalCalories += (w.caloriesBurned || 0);
          totalEnergy += parseFloat(w.energyGenerated || 0);
        });

        setStats({ 
          totalReps, 
          totalDuration, 
          totalCalories,
          totalEnergy,
          sessionsCount: localHistory.length 
        });
      }
    };
    fetchStats();
  }, []);

  // ── Fetch ThingSpeak history for chart ───────────────────────────────────
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const history = await fetchTelemetryHistory(20);
        const chartData = history.map((h, i) => ({
          _id: `#${i + 1}`,
          power: parseFloat(h.powerWatts.toFixed(1)),
          calories: parseFloat(h.caloriesBurned.toFixed(1)),
        }));
        setHistoryData(chartData);
      } catch {
        setHistoryData([]);
      }
    };
    loadHistory();
  }, [telemetry.timestamp]); // refresh chart whenever new data arrives

  // ── Auto-save session when ESP32 resets (reps drop to 0) ───────────────────
  const prevTelemetryRef = useRef(telemetry);

  useEffect(() => {
    const prev = prevTelemetryRef.current;
    
    // If we had a session going (reps > 0) and now it's 0, it means the ESP32 reset the session!
    if (prev && prev.repetitions > 0 && telemetry.repetitions === 0) {
      const saveSession = async () => {
        try {
          const sessionData = {
            duration: prev.durationSeconds,
            reps: prev.repetitions,
            caloriesBurned: prev.caloriesBurned,
            energyGenerated: (prev.powerWatts * (prev.durationSeconds / 3600)).toFixed(2), // roughly Wh
            peakPower: prev.powerWatts,
            averagePower: prev.powerWatts,
          };
          
          await api.post('/workout/session', sessionData);
          
          // Optionally update local stats right away
          setStats(s => ({
            ...s,
            totalReps: s.totalReps + prev.repetitions,
            totalDuration: s.totalDuration + prev.durationSeconds,
            totalCalories: s.totalCalories + prev.caloriesBurned,
            sessionsCount: s.sessionsCount + 1,
          }));
        } catch (err) {
          // Fallback to localStorage if backend is offline
          const localHistory = JSON.parse(localStorage.getItem('rep2watt_history') || '[]');
          localHistory.push({
            _id: `local-${Date.now()}`,
            machineId: { name: 'Machine 01', code: 'LPD-01' },
            startTime: new Date(Date.now() - (prev.durationSeconds * 1000)).toISOString(),
            ...sessionData
          });
          localStorage.setItem('rep2watt_history', JSON.stringify(localHistory));
          
          console.error('Failed to auto-save workout session to DB, saved locally:', err);
        }
      };
      
      saveSession();
    }
    
    prevTelemetryRef.current = telemetry;
  }, [telemetry]);

  const handleResetSession = async () => {
    // Reset is handled on the ESP32 side (power cycle or firmware reset button).
    // Here we just refresh the view.
    refresh();
  };

  return (
    <div className="space-y-6">

      {/* ── HERO: Four Live Telemetry Cards ─────────────────────────────── */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-6 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">
              REP2WATT
            </h2>
            <p className="text-xs text-slate-400 dark:text-dark-muted font-semibold uppercase tracking-widest">
              Smart IoT Gym System
            </p>
          </div>

          {/* Live status pill */}
          <div className="flex items-center gap-3">
            {/* Refresh button */}
            <button
              onClick={refresh}
              className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-center text-slate-400 hover:text-brand-neon transition-colors"
              title="Refresh from ThingSpeak"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${
                isOnline
                  ? 'bg-brand-neon/10 border-brand-neon/30 text-brand-neon'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}
            >
              {isOnline ? (
                <>
                  <Cloud className="w-3.5 h-3.5" />
                  <span>ESP32 / CLOUD ONLINE</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-3.5 h-3.5" />
                  <span>{isLoading ? 'Connecting…' : 'ESP32 OFFLINE'}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Four Cards Grid */}
        <div className="grid grid-cols-2 gap-4">

          {/* Card 1: Repetitions */}
          <div className="bg-slate-50 dark:bg-[#070B13]/40 border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-6 flex flex-col gap-2 shadow-sm">
            <div className="flex items-center gap-2 text-slate-400 dark:text-dark-muted">
              <Dumbbell className="w-4 h-4 text-cyan-400" />
              <span className="text-[10px] font-black uppercase tracking-widest">Repetitions</span>
            </div>
            <div className="flex items-end gap-1 mt-1">
              <span className="text-5xl font-black text-slate-800 dark:text-white leading-none">
                {isLoading ? '—' : telemetry.repetitions}
              </span>
              <span className="text-sm font-bold text-slate-400 dark:text-dark-muted mb-1">reps</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-dark-muted">A3144 Hall Effect Sensor</p>
          </div>

          {/* Card 2: Power Generated */}
          <div className="bg-slate-50 dark:bg-[#070B13]/40 border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-6 flex flex-col gap-2 shadow-sm">
            <div className="flex items-center gap-2 text-slate-400 dark:text-dark-muted">
              <Zap className="w-4 h-4 text-brand-neon fill-brand-neon/20" />
              <span className="text-[10px] font-black uppercase tracking-widest">Power Generated</span>
            </div>
            <div className="flex items-end gap-1 mt-1">
              <span className="text-5xl font-black text-brand-neon leading-none">
                {isLoading ? '—' : telemetry.powerWatts.toFixed(1)}
              </span>
              <span className="text-sm font-bold text-brand-neon/60 mb-1">W</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-dark-muted">DC Motor + ACS712 Sensor</p>
          </div>

          {/* Card 3: Calories Burned */}
          <div className="bg-slate-50 dark:bg-[#070B13]/40 border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-6 flex flex-col gap-2 shadow-sm">
            <div className="flex items-center gap-2 text-slate-400 dark:text-dark-muted">
              <Flame className="w-4 h-4 text-rose-500 fill-rose-500/20" />
              <span className="text-[10px] font-black uppercase tracking-widest">Calories</span>
            </div>
            <div className="flex items-end gap-1 mt-1">
              <span className="text-5xl font-black text-rose-500 leading-none">
                {isLoading ? '—' : telemetry.caloriesBurned.toFixed(1)}
              </span>
              <span className="text-sm font-bold text-rose-400/60 mb-1">kcal</span>
            </div>
            <p className="text-[10px] text-rose-400/70">
              ⚠ Estimated value – not medically accurate
            </p>
          </div>

          {/* Card 4: Workout Duration */}
          <div className="bg-slate-50 dark:bg-[#070B13]/40 border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-6 flex flex-col gap-2 shadow-sm">
            <div className="flex items-center gap-2 text-slate-400 dark:text-dark-muted">
              <Timer className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] font-black uppercase tracking-widest">Workout Duration</span>
            </div>
            <div className="flex items-end gap-1 mt-1">
              <span className="text-5xl font-black text-slate-800 dark:text-white leading-none tracking-tight">
                {isLoading ? '—' : formatDuration(telemetry.durationSeconds)}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-dark-muted">
              ESP32 session timer · auto-stops after 30s inactivity
            </p>
          </div>
        </div>

        {/* Last updated timestamp */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between">
          <span className="text-[10px] text-slate-400 dark:text-dark-muted italic">
            {lastUpdated
              ? `Last synced from ThingSpeak: ${lastUpdated.toLocaleTimeString()}`
              : error
              ? `⚠ ${error}`
              : 'Waiting for ThingSpeak data…'}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-dark-muted font-medium">
            Auto-refresh every 15s
          </span>
        </div>
      </div>

      {/* ── Stats Banner ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Reps */}
        <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 dark:text-dark-muted font-bold uppercase tracking-wider">
              Total Reps
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-baseline gap-1">
              {stats.totalReps || telemetry.repetitions}
              <span className="text-xs font-semibold text-cyan-400">reps</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-dark-muted">All-time pull strokes</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-400/15 flex items-center justify-center border border-cyan-400/20">
            <Dumbbell className="w-5.5 h-5.5 text-cyan-400" />
          </div>
        </div>

        {/* Total Calories */}
        <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 dark:text-dark-muted font-bold uppercase tracking-wider">
              Total Calories
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-baseline gap-1">
              {Math.round(stats.totalCalories || telemetry.caloriesBurned)}
              <span className="text-xs font-semibold text-rose-500">kcal</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-dark-muted">Estimated metabolic burn</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
            <Flame className="w-5.5 h-5.5 text-rose-500 fill-rose-500" />
          </div>
        </div>

        {/* Live Power */}
        <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 dark:text-dark-muted font-bold uppercase tracking-wider">
              Live Power
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-baseline gap-1">
              {telemetry.powerWatts.toFixed(1)}
              <span className="text-xs font-semibold text-brand-neon">W</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-dark-muted">Real-time generation</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-neon/15 flex items-center justify-center border border-brand-neon/20 shadow-neon-glow">
            <Zap className="w-5.5 h-5.5 text-brand-neon fill-brand-neon" />
          </div>
        </div>

        {/* Session Duration */}
        <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 dark:text-dark-muted font-bold uppercase tracking-wider">
              Session Time
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-baseline gap-1">
              {formatDuration(telemetry.durationSeconds)}
            </div>
            <p className="text-[10px] text-slate-400 dark:text-dark-muted">Current session duration</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-400/10 flex items-center justify-center border border-amber-400/20">
            <Timer className="w-5.5 h-5.5 text-amber-400" />
          </div>
        </div>
      </div>

      {/* ── Historical Power Chart ───────────────────────────────────────── */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              Power Generation History
            </h3>
            <p className="text-xs text-slate-400 dark:text-dark-muted">
              Last 20 ThingSpeak data points (W)
            </p>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-xs font-bold text-brand-neon">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Live Feed</span>
          </div>
        </div>

        <div className="h-56">
          {historyData.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 dark:text-dark-muted gap-2">
              <Cloud className="w-10 h-10 opacity-30" />
              <p className="text-xs">No ThingSpeak history yet.</p>
              <p className="text-[10px]">Data will appear once the ESP32 starts uploading.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#39FF14" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="_id"
                  stroke="#64748B"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121B2E',
                    border: '1px solid #1E2D4A',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                  labelStyle={{ fontWeight: 'bold', color: '#39FF14' }}
                  formatter={(v, name) => [`${v} W`, 'Power']}
                />
                <Area
                  type="monotone"
                  dataKey="power"
                  stroke="#39FF14"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPower)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Profile Card ────────────────────────────────────────────────── */}
      {user && (
        <div className="glass-card rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-sm">
          <div className="flex items-center gap-3.5 border-b border-slate-200 dark:border-[#1E2D4A] pb-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#090D16] flex items-center justify-center border border-slate-300 dark:border-[#2D3E5D] font-extrabold text-slate-300 text-lg">
              {user.name ? user.name[0] : 'U'}
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-white">{user.name}</h3>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                ID: {user.membershipId}
              </span>
            </div>
            <div className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-bold">
              <Award className="w-3.5 h-3.5" />
              <span>{user.membershipPlan} Tier</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <span className="text-[9px] text-slate-400 block uppercase font-bold">Eco Points</span>
              <span className="text-sm font-black text-cyan-400">{user.ecoPoints || 0}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 block uppercase font-bold">Fee Saved</span>
              <span className="text-sm font-black text-brand-neon">₹{Math.round(user.discountEarned || 0)}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 block uppercase font-bold">Carbon Offset</span>
              <span className="text-sm font-black text-emerald-400">
                {((user.totalElectricityGenerated || 0) * 0.0008).toFixed(2)} kg
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
