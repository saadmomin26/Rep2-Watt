import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  ShieldAlert, 
  Users, 
  Zap, 
  TrendingDown, 
  Scale, 
  Search, 
  Settings2, 
  Trash2, 
  Edit3,
  CheckCircle,
  AlertCircle,
  BarChart2
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const AdminPanel = () => {
  const [loading, setLoading] = useState(true);
  const [gymStats, setGymStats] = useState({
    totalEnergyGenerated: 0,
    totalMembersCount: 0,
    totalDeductionsApplied: 0,
    activeMachinesCount: 0,
    carbonOffsetKg: 0
  });

  const [membersList, setMembersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [conversionRate, setConversionRate] = useState(20);
  const [baseFeeRate, setBaseFeeRate] = useState(2000);
  const [peakHoursData, setPeakHoursData] = useState([]);
  const [utilizationData, setUtilizationData] = useState([]);
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const statsRes = await api.get('/admin/stats');
        if (statsRes.data.success) {
          setGymStats(statsRes.data.summary);
        }

        const membersRes = await api.get('/admin/users');
        if (membersRes.data.success) {
          setMembersList(membersRes.data.users);
        }

        const peakRes = await api.get('/admin/peak-hours');
        if (peakRes.data.success) {
          setPeakHoursData(peakRes.data.data);
        }

        const utilRes = await api.get('/admin/utilization');
        if (utilRes.data.success) {
          setUtilizationData(utilRes.data.data);
        }
      } catch (err) {
        console.warn('Backend offline, loading mock admin configurations.');
        // Set offline mock configurations
        setGymStats({
          totalEnergyGenerated: 89900,
          totalMembersCount: 24,
          totalDeductionsApplied: 1798,
          activeMachinesCount: 3,
          carbonOffsetKg: 71.92
        });

        setMembersList([
          { _id: 'u-1', name: 'Rohan Sharma', email: 'member@rep2watt.com', membershipPlan: 'Gold', membershipId: 'R2W-1001', totalElectricityGenerated: 9000, discountEarned: 180, currentGymFees: 1820 },
          { _id: 'u-2', name: 'Anjali Desai', email: 'anjali@example.com', membershipPlan: 'Gold', membershipId: 'R2W-1002', totalElectricityGenerated: 14000, discountEarned: 280, currentGymFees: 1720 },
          { _id: 'u-3', name: 'Meera Nair', email: 'meera@example.com', membershipPlan: 'Platinum', membershipId: 'R2W-1003', totalElectricityGenerated: 15000, discountEarned: 300, currentGymFees: 2700 },
          { _id: 'u-4', name: 'David Miller', email: 'david@example.com', membershipPlan: 'Basic', membershipId: 'R2W-1004', totalElectricityGenerated: 2500, discountEarned: 50, currentGymFees: 1450 }
        ]);

        setPeakHoursData([
          { hour: '06:00', energy: 1200 },
          { hour: '08:00', energy: 3500 },
          { hour: '10:00', energy: 1800 },
          { hour: '12:00', energy: 600 },
          { hour: '14:00', energy: 900 },
          { hour: '16:00', energy: 1500 },
          { hour: '18:00', energy: 4800 },
          { hour: '20:00', energy: 3900 }
        ]);

        setUtilizationData([
          { name: 'LPD-01', utilization: 82 },
          { name: 'LPD-02', utilization: 65 },
          { name: 'LPD-03', utilization: 40 }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  const handleUpdateRates = async (e) => {
    e.preventDefault();
    setIsUpdatingSettings(true);
    setSettingsMessage({ text: '', type: '' });

    try {
      // Offline mode simulation
      setTimeout(() => {
        setSettingsMessage({ text: 'Global rate adjustments updated successfully!', type: 'success' });
        setIsUpdatingSettings(false);
      }, 1000);
    } catch (err) {
      setSettingsMessage({ text: 'Failed to update rates configurations.', type: 'error' });
      setIsUpdatingSettings(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to suspend this member account?')) return;
    try {
      // Local state adjustment
      setMembersList(prev => prev.filter(m => m._id !== userId));
      setGymStats(prev => ({ ...prev, totalMembersCount: prev.totalMembersCount - 1 }));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMembers = membersList.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.membershipId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-brand-neon animate-pulse" /> Admin Operations Control Hub
        </h3>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Oversee campus electrical loads, manage member accounts, and calibrate fee-reduction tables</p>
      </div>

      {loading ? (
        <div className="p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-neon mx-auto"></div>
        </div>
      ) : (
        <>
          {/* Gym-Wide Summary Metrics cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="glass-card rounded-2xl p-4 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between">
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase mb-1">Gym Energy Yield</span>
                <span className="text-base font-black text-brand-neon">{(gymStats.totalEnergyGenerated/1000).toFixed(1)} kWh</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-brand-neon/10 flex items-center justify-center border border-brand-neon/20">
                <Zap className="w-4.5 h-4.5 text-brand-neon fill-brand-neon/20" />
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between">
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase mb-1">Active Members</span>
                <span className="text-base font-black text-slate-800 dark:text-white">{gymStats.totalMembersCount}</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                <Users className="w-4.5 h-4.5 text-cyan-400" />
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between">
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase mb-1">Gym Fee Reductions</span>
                <span className="text-base font-black text-slate-800 dark:text-white">₹{gymStats.totalDeductionsApplied}</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <TrendingDown className="w-4.5 h-4.5 text-emerald-500" />
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between">
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase mb-1">IoT Dynamos</span>
                <span className="text-base font-black text-slate-800 dark:text-white">{gymStats.activeMachinesCount} stations</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                <Settings2 className="w-4.5 h-4.5 text-amber-500" />
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between col-span-2 lg:col-span-1">
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase mb-1">Carbon Saved</span>
                <span className="text-base font-black text-slate-800 dark:text-white">{gymStats.carbonOffsetKg.toFixed(1)} kg</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#06B6D4]/10 flex items-center justify-center border border-[#06B6D4]/20">
                <Scale className="w-4.5 h-4.5 text-[#06B6D4]" />
              </div>
            </div>
          </div>

          {/* Core Settings & Load Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* System config rates settings */}
            <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Conversion Engine Calibration</h4>

              {settingsMessage.text && (
                <div className={`p-2.5 rounded-xl border flex items-center gap-1.5 text-[11px] font-bold ${
                  settingsMessage.type === 'success' 
                    ? 'bg-brand-neon/5 border-brand-neon/20 text-brand-neon' 
                    : 'bg-rose-500/10 border-rose-500/35 text-rose-400'
                }`}>
                  {settingsMessage.type === 'success' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  <span>{settingsMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdateRates} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1.5">
                    Global Discount Rate (₹ per kWh)
                  </label>
                  <input
                    type="number"
                    value={conversionRate}
                    onChange={(e) => setConversionRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-slate-800 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1.5">
                    Standard Gold Tier Base Gym Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={baseFeeRate}
                    onChange={(e) => setBaseFeeRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-slate-800 dark:text-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingSettings}
                  className="w-full py-2.5 bg-brand-neon hover:shadow-neon-glow text-dark-bg font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>Save configurations</span>
                </button>
              </form>
            </div>

            {/* Peak load hours chart */}
            <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-sm lg:col-span-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">Peak Generation Load Hours</h4>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={peakHoursData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <XAxis dataKey="hour" stroke="#64748B" fontSize={9} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#121B2E', border: '1px solid #1E2D4A', borderRadius: '8px', fontSize: '10px' }} />
                    <Line type="monotone" dataKey="energy" stroke="#39FF14" strokeWidth={2} dot={false} name="Load (Wh)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Member account directories */}
          <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Eco Gym Member Directory</h4>
              
              {/* Search Bar */}
              <div className="relative self-stretch sm:self-auto min-w-[240px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name or Member ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-slate-800 dark:text-white outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100/50 dark:bg-[#121B2E]/40 text-slate-500 dark:text-dark-muted font-bold border-b border-slate-200 dark:border-[#1E2D4A]">
                    <th className="p-3">Member ID</th>
                    <th className="p-3">Member Details</th>
                    <th className="p-3">Plan Tier</th>
                    <th className="p-3 text-right">Watt Yield</th>
                    <th className="p-3 text-right">Discount Credits</th>
                    <th className="p-3 text-right">Dues Outstanding</th>
                    <th className="p-3 text-center">Manage Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D4A] text-slate-700 dark:text-slate-200">
                  {filteredMembers.map((m) => (
                    <tr key={m._id} className="hover:bg-slate-50/50 dark:hover:bg-[#121B2E]/25 transition-colors">
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-100">{m.membershipId}</td>
                      <td className="p-3">
                        <div>
                          <span className="font-bold text-slate-800 dark:text-slate-200 block">{m.name}</span>
                          <span className="text-[10px] text-slate-400">{m.email}</span>
                        </div>
                      </td>
                      <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">{m.membershipPlan}</td>
                      <td className="p-3 text-right font-black text-brand-neon">
                        {m.totalElectricityGenerated >= 1000 
                          ? `${(m.totalElectricityGenerated/1000).toFixed(1)} kWh` 
                          : `${m.totalElectricityGenerated} Wh`}
                      </td>
                      <td className="p-3 text-right font-bold text-cyan-400">₹{Math.round(m.discountEarned)}</td>
                      <td className="p-3 text-right font-black text-slate-800 dark:text-white">₹{Math.round(m.currentGymFees)}</td>
                      <td className="p-3 text-center">
                        <div className="flex justify-center gap-1.5">
                          <button
                            onClick={() => handleDeleteUser(m._id)}
                            className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-lg transition-colors border border-rose-500/15"
                            title="Suspend Account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminPanel;
