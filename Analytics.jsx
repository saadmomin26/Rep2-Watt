import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Zap, 
  Leaf, 
  Calendar, 
  TrendingUp, 
  Award,
  Sparkles,
  Gauge,
  Flame,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend,
  AreaChart,
  Area
} from 'recharts';

const Analytics = () => {
  const [period, setPeriod] = useState('daily'); // 'daily', 'weekly', 'monthly'
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [predictedEnergy, setPredictedEnergy] = useState(0);
  const [sustainabilityScore, setSustainabilityScore] = useState(82);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/energy/history?period=${period}`);
        if (res.data.success) {
          setAnalyticsData(res.data.data);
          
          // Calculate predicted energy for next month based on average
          const total = res.data.data.reduce((acc, curr) => acc + curr.energy, 0);
          const avg = total / res.data.data.length;
          setPredictedEnergy(parseFloat((avg * 1.25).toFixed(1))); // predict a 25% workout boost
        }
      } catch (err) {
        console.warn('Backend offline, loading mock telemetry reports.');
        // Set fallback data
        if (period === 'daily') {
          setAnalyticsData([
            { _id: 'Mon', energy: 45, calories: 180, reps: 67 },
            { _id: 'Tue', energy: 68, calories: 240, reps: 102 },
            { _id: 'Wed', energy: 52, calories: 210, reps: 78 },
            { _id: 'Thu', energy: 90, calories: 310, reps: 135 },
            { _id: 'Fri', energy: 110, calories: 390, reps: 165 },
            { _id: 'Sat', energy: 85, calories: 280, reps: 127 },
            { _id: 'Sun', energy: 95, calories: 320, reps: 142 }
          ]);
          setPredictedEnergy(118.5);
        } else if (period === 'monthly') {
          setAnalyticsData([
            { _id: 'Jan', energy: 1200, calories: 4800, reps: 1680 },
            { _id: 'Feb', energy: 1850, calories: 7200, reps: 2590 },
            { _id: 'Mar', energy: 2100, calories: 8400, reps: 2940 },
            { _id: 'Apr', energy: 1600, calories: 6400, reps: 2240 },
            { _id: 'May', energy: 2400, calories: 9600, reps: 3360 },
            { _id: 'Jun', energy: 3100, calories: 12000, reps: 4340 }
          ]);
          setPredictedEnergy(3875);
        } else {
          setAnalyticsData([
            { _id: 'Week 1', energy: 450, calories: 1800, reps: 720 },
            { _id: 'Week 2', energy: 520, calories: 2100, reps: 832 },
            { _id: 'Week 3', energy: 610, calories: 2450, reps: 976 },
            { _id: 'Week 4', energy: 580, calories: 2300, reps: 928 }
          ]);
          setPredictedEnergy(725);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [period]);

  // Derived metrics
  const totalEnergyGenerated = analyticsData.reduce((acc, curr) => acc + curr.energy, 0);
  const carbonOffsetKg = parseFloat((totalEnergyGenerated * 0.0008).toFixed(2));
  const estimatedSavings = parseFloat(((totalEnergyGenerated / 1000) * 20).toFixed(2));

  return (
    <div className="space-y-6">
      {/* Filters & Control bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-card border border-slate-200 dark:border-[#1E2D4A] p-4 rounded-2xl shadow-sm">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">Energy Yield & Analytics</h3>
          <p className="text-xs text-slate-500 dark:text-dark-muted">Evaluate generation metrics, efficiency logs, and green carbon credits</p>
        </div>

        {/* Period Selector */}
        <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] self-stretch sm:self-auto justify-between">
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
                period === p 
                  ? 'bg-brand-neon text-dark-bg shadow-neon-glow' 
                  : 'text-slate-500 dark:text-dark-muted hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Analytics Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart 1: Energy Trend */}
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-brand-neon" /> Electrical Energy Production Trend
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorZap" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#39FF14" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#39FF14" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="_id" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#121B2E', border: '1px solid #1E2D4A', borderRadius: '12px', fontSize: '11px' }} />
                  <Area type="monotone" dataKey="energy" stroke="#39FF14" strokeWidth={2.5} fillOpacity={1} fill="url(#colorZap)" name="Energy (Wh)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Energy vs Calories */}
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-rose-500 fill-rose-500" /> Metabolism vs Generation Efficiency
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="_id" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#121B2E', border: '1px solid #1E2D4A', borderRadius: '12px', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', pt: 10 }} />
                  <Bar dataKey="energy" fill="#39FF14" radius={[4, 4, 0, 0]} name="Generated (Wh)" />
                  <Bar dataKey="calories" fill="#F43F5E" radius={[4, 4, 0, 0]} name="Metabolic Burn (kcal)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Side: Sustainability & Predictor Cards */}
        <div className="space-y-6">
          {/* Sustainability Score */}
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-emerald-400" /> Sustainability Rating
            </h4>
            
            <div className="flex items-center justify-center py-4 relative">
              {/* Score circle */}
              <div className="w-32 h-32 rounded-full border-[8px] border-emerald-500/10 flex flex-col items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border-[8px] border-emerald-400 border-t-transparent border-r-transparent animate-spin-slow"></div>
                <span className="text-3xl font-black text-slate-800 dark:text-white">{sustainabilityScore}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ECO INDEX</span>
              </div>
            </div>

            <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-xl p-3.5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Grid carbon offset:</span>
                <span className="font-bold text-emerald-500">{carbonOffsetKg} kg CO2</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Trees equivalence:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {parseFloat((carbonOffsetKg * 0.04).toFixed(3))} seedling years
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Eco-Point tier:</span>
                <span className="font-bold text-cyan-400">Green Innovator</span>
              </div>
            </div>
          </div>

          {/* AI Energy Predictor Widget */}
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-neon" /> AI Generation Predictor
            </h4>
            <p className="text-xs text-slate-400 dark:text-dark-muted leading-relaxed">
              Based on your past workout consistency and pulls speed, our predictive model calculates your upcoming output.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Target Monthly Energy</span>
                <span className="text-xl font-black text-slate-800 dark:text-white">
                  {predictedEnergy >= 1000 ? `${(predictedEnergy/1000).toFixed(2)} kWh` : `${predictedEnergy} Wh`}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Estimated Fee Deduction</span>
                <span className="text-base font-extrabold text-brand-neon">
                  ₹{Math.round((predictedEnergy / 1000) * 20)} discount
                </span>
              </div>

              {/* Progress target bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                  <span>Current: {Math.round(totalEnergyGenerated)} Wh</span>
                  <span>Target: {Math.round(predictedEnergy)} Wh</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-[#1A263D] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-neon rounded-full" 
                    style={{ width: `${Math.min(100, (totalEnergyGenerated / predictedEnergy) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
