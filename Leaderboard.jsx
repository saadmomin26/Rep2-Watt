import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Trophy, 
  Zap, 
  Flame, 
  Award, 
  Shield, 
  Target, 
  Clock, 
  Users,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState('energy'); // 'energy' or 'calories'
  const [leaderboardData, setLeaderboardData] = useState({ energy: [], calories: [] });
  const [userRank, setUserRank] = useState({ energyRank: 1, caloriesRank: 1, totalCompetitors: 1 });
  const [weeklyChallenge, setWeeklyChallenge] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/leaderboard');
        if (res.data.success) {
          setLeaderboardData(res.data.leaderboards);
          setUserRank(res.data.userRankings);
          setWeeklyChallenge(res.data.weeklyChallenge);
        }
      } catch (err) {
        console.warn('Backend offline, loading mock leaderboard rosters.');
        // Set mock data
        setLeaderboardData({
          energy: [
            { _id: 'u1', name: 'Meera Nair', totalElectricityGenerated: 15000, badgeLevel: 'Joule Champion', ecoPoints: 300 },
            { _id: 'u2', name: 'Anjali Desai', totalElectricityGenerated: 14000, badgeLevel: 'Joule Champion', ecoPoints: 280 },
            { _id: 'u3', name: 'Rohan Sharma', totalElectricityGenerated: 9000, badgeLevel: 'Watt Warrior', ecoPoints: 180 },
            { _id: 'u4', name: 'David Miller', totalElectricityGenerated: 2500, badgeLevel: 'Green Lifter', ecoPoints: 50 }
          ],
          calories: [
            { _id: 'u1', name: 'Meera Nair', caloriesBurned: 2100, badgeLevel: 'Joule Champion', ecoPoints: 300 },
            { _id: 'u2', name: 'Anjali Desai', caloriesBurned: 1850, badgeLevel: 'Joule Champion', ecoPoints: 280 },
            { _id: 'u3', name: 'Rohan Sharma', caloriesBurned: 1240, badgeLevel: 'Watt Warrior', ecoPoints: 180 },
            { _id: 'u4', name: 'David Miller', caloriesBurned: 520, badgeLevel: 'Green Lifter', ecoPoints: 50 }
          ]
        });
        setUserRank({ energyRank: 3, caloriesRank: 3, totalCompetitors: 4 });
        setWeeklyChallenge({
          title: "Megawatt Madness",
          description: "Generate 500 Wh in a single week to earn the 'Eco Warrior' Badge and 100 bonus Eco Points!",
          targetWh: 500,
          rewardPoints: 100,
          endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          participantsCount: 4
        });
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const getRankColor = (index) => {
    if (index === 0) return 'text-amber-400';
    if (index === 1) return 'text-slate-300';
    if (index === 2) return 'text-amber-600';
    return 'text-slate-400 dark:text-dark-muted';
  };

  const getRankBadgeBg = (index) => {
    if (index === 0) return 'bg-amber-400/10 border-amber-400/30';
    if (index === 1) return 'bg-slate-300/10 border-slate-300/30';
    if (index === 2) return 'bg-amber-600/10 border-amber-600/30';
    return 'bg-slate-100 dark:bg-[#121B2E] border-slate-200 dark:border-[#1E2D4A]';
  };

  const activeRoster = activeTab === 'energy' ? leaderboardData.energy : leaderboardData.calories;

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-brand-neon" /> Eco Athlete Leaderboards
        </h3>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Compete with other gym members in electricity output and calorie metrics</p>
      </div>

      {loading ? (
        <div className="p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-neon mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Leaderboard Rankings list */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tab Toggles */}
            <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A]">
              <button
                onClick={() => setActiveTab('energy')}
                className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-2 ${
                  activeTab === 'energy' 
                    ? 'bg-brand-neon text-dark-bg shadow-neon-glow' 
                    : 'text-slate-500 dark:text-dark-muted hover:text-slate-700 dark:hover:text-white'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>Total Watt Yield</span>
              </button>

              <button
                onClick={() => setActiveTab('calories')}
                className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-2 ${
                  activeTab === 'calories' 
                    ? 'bg-brand-neon text-dark-bg shadow-neon-glow' 
                    : 'text-slate-500 dark:text-dark-muted hover:text-slate-700 dark:hover:text-white'
                }`}
              >
                <Flame className="w-4 h-4" />
                <span>Calorie Deficit</span>
              </button>
            </div>

            {/* Rankings Roster */}
            <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100/50 dark:bg-[#121B2E]/40 text-slate-500 dark:text-dark-muted font-bold border-b border-slate-200 dark:border-[#1E2D4A]">
                      <th className="p-4 uppercase tracking-wider text-center w-16">Rank</th>
                      <th className="p-4 uppercase tracking-wider">Member Name</th>
                      <th className="p-4 uppercase tracking-wider">Eco Status</th>
                      <th className="p-4 uppercase tracking-wider text-right">
                        {activeTab === 'energy' ? 'Energy generated' : 'Calories Burned'}
                      </th>
                      <th className="p-4 uppercase tracking-wider text-right">Eco Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D4A] text-slate-700 dark:text-slate-200">
                    {activeRoster.map((u, index) => (
                      <tr 
                        key={u._id} 
                        className={`hover:bg-slate-50/50 dark:hover:bg-[#121B2E]/25 transition-colors ${
                          index === 0 ? 'bg-amber-500/5' : ''
                        }`}
                      >
                        {/* Rank Position */}
                        <td className="p-4 text-center">
                          <div className={`w-8 h-8 rounded-full border flex items-center justify-center mx-auto text-xs font-black ${getRankBadgeBg(index)} ${getRankColor(index)}`}>
                            {index + 1}
                          </div>
                        </td>

                        {/* Name */}
                        <td className="p-4">
                          <span className="font-bold text-slate-800 dark:text-slate-100">{u.name}</span>
                        </td>

                        {/* Badge Level */}
                        <td className="p-4">
                          <span className="text-[10px] text-brand-neon bg-brand-neon/10 border border-brand-neon/20 px-2 py-0.5 rounded-full font-medium inline-flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5 fill-brand-neon" /> {u.badgeLevel}
                          </span>
                        </td>

                        {/* Value details */}
                        <td className="p-4 text-right font-black text-slate-800 dark:text-white">
                          {activeTab === 'energy' ? (
                            <span className="text-brand-neon">
                              {u.totalElectricityGenerated >= 1000 
                                ? `${(u.totalElectricityGenerated / 1000).toFixed(2)} kWh` 
                                : `${u.totalElectricityGenerated} Wh`}
                            </span>
                          ) : (
                            <span className="text-rose-500">
                              {u.caloriesBurned} kcal
                            </span>
                          )}
                        </td>

                        {/* Eco Points */}
                        <td className="p-4 text-right font-bold text-cyan-400">
                          {u.ecoPoints} pts
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Side: Challenge Panel & Current Rank stats */}
          <div className="space-y-6">
            
            {/* User Rank Card */}
            <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Your Rank Summary</h4>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-slate-50 dark:bg-[#121B2E]/40 border border-slate-200 dark:border-[#1E2D4A] rounded-xl p-3">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold mb-1">Energy Rank</span>
                  <span className="text-lg font-black text-brand-neon flex items-center justify-center gap-1">
                    <Trophy className="w-4 h-4 text-brand-neon fill-brand-neon/15" /> #{userRank.energyRank}
                  </span>
                </div>
                <div className="bg-slate-50 dark:bg-[#121B2E]/40 border border-slate-200 dark:border-[#1E2D4A] rounded-xl p-3">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold mb-1">Calorie Rank</span>
                  <span className="text-lg font-black text-rose-500 flex items-center justify-center gap-1">
                    <Trophy className="w-4 h-4 text-rose-500 fill-rose-500/15" /> #{userRank.caloriesRank}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-center text-slate-400 dark:text-dark-muted font-medium italic">
                Competing out of {userRank.totalCompetitors} active eco-members
              </p>
            </div>

            {/* Weekly Challenges Widget */}
            {weeklyChallenge && (
              <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden">
                {/* Glowing challenge badge */}
                <div className="absolute -top-6 -right-6 w-20 h-20 bg-brand-neon/10 rounded-full blur-xl pointer-events-none"></div>

                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#1E2D4A] pb-3">
                  <Target className="w-5 h-5 text-brand-neon" />
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Weekly Challenge</h4>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-black text-slate-800 dark:text-white">{weeklyChallenge.title}</span>
                    <p className="text-[11px] text-slate-400 dark:text-dark-muted mt-1 leading-normal">
                      {weeklyChallenge.description}
                    </p>
                  </div>

                  <div className="bg-slate-100 dark:bg-[#070B13]/30 border border-slate-200 dark:border-[#1E2D4A] rounded-xl p-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Reward:</span>
                    <span className="font-extrabold text-cyan-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 fill-cyan-400/15" /> +{weeklyChallenge.rewardPoints} Eco Points
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {weeklyChallenge.participantsCount} participants</span>
                    <span className="flex items-center gap-1 text-rose-400"><Clock className="w-3.5 h-3.5" /> 3 days left</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
