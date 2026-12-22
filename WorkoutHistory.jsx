import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  History, 
  Download, 
  Dumbbell, 
  Calendar, 
  Timer, 
  Zap, 
  Flame,
  FileSpreadsheet
} from 'lucide-react';

const WorkoutHistory = () => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/workout/history');
        if (res.data.success) {
          setWorkouts(res.data.workouts);
        }
      } catch (err) {
        console.warn('Backend offline, loading local workout logs.');
        const localHistory = JSON.parse(localStorage.getItem('rep2watt_history') || '[]');
        if (localHistory.length > 0) {
          setWorkouts(localHistory.reverse()); // Show newest first
        } else {
          setWorkouts([]); // No local history either
        }
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const downloadWorkoutReport = () => {
    // Generate simple readable CSV text and trigger download
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Session ID,Machine,Date,Duration (sec),Reps,Energy Generated (Wh),Calories Burned (kcal),Peak Power (W)\n";
    
    workouts.forEach(w => {
      const dateStr = new Date(w.startTime).toLocaleDateString();
      csvContent += `${w._id},${w.machineId?.code || 'N/A'},${dateStr},${w.duration},${w.reps},${w.energyGenerated},${w.caloriesBurned},${w.peakPower}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "rep2watt_workout_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatSecToMin = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <History className="w-5 h-5 text-brand-neon" /> Workout History Log
          </h3>
          <p className="text-xs text-slate-500 dark:text-dark-muted">Verify summaries of your electricity generation and fitness drills</p>
        </div>

        {workouts.length > 0 && (
          <button
            onClick={downloadWorkoutReport}
            className="py-2.5 px-4.5 bg-brand-neon hover:shadow-neon-glow text-dark-bg text-xs font-bold rounded-xl flex items-center gap-2 transition-all self-stretch sm:self-auto justify-center"
          >
            <FileSpreadsheet className="w-4 h-4 text-dark-bg" />
            <span>Export CSV Sheet</span>
          </button>
        )}
      </div>

      {/* History table list */}
      <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-neon mx-auto"></div>
          </div>
        ) : workouts.length === 0 ? (
          <div className="p-12 text-center text-slate-400 dark:text-dark-muted space-y-3">
            <Dumbbell className="w-12 h-12 mx-auto text-slate-300 dark:text-dark-muted" />
            <h4 className="text-sm font-bold">No sessions found</h4>
            <p className="text-xs max-w-xs mx-auto">Start a workout on the main dashboard to generate electrical energy statistics.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100/50 dark:bg-[#121B2E]/40 text-slate-500 dark:text-dark-muted font-bold border-b border-slate-200 dark:border-[#1E2D4A]">
                  <th className="p-4 uppercase tracking-wider">Date & Time</th>
                  <th className="p-4 uppercase tracking-wider">Machine Station</th>
                  <th className="p-4 uppercase tracking-wider">Workout Length</th>
                  <th className="p-4 uppercase tracking-wider">Pulls (Reps)</th>
                  <th className="p-4 uppercase tracking-wider">Energy Output</th>
                  <th className="p-4 uppercase tracking-wider">Calories Burned</th>
                  <th className="p-4 uppercase tracking-wider">Peak Power</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D4A] text-slate-700 dark:text-slate-200">
                {workouts.map((w) => (
                  <tr key={w._id} className="hover:bg-slate-50/50 dark:hover:bg-[#121B2E]/25 transition-colors">
                    <td className="p-4 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="font-semibold">{new Date(w.startTime).toLocaleString()}</span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1A263D] text-[10px] font-bold border border-slate-200 dark:border-[#2D3E5D] text-slate-600 dark:text-slate-300">
                        {w.machineId?.code || 'LPD-01'}
                      </span>
                    </td>
                    <td className="p-4 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Timer className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatSecToMin(w.duration)}</span>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-100">{w.reps} reps</td>
                    <td className="p-4 font-black text-brand-neon">
                      <div className="flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 fill-brand-neon/15" />
                        <span>{w.energyGenerated >= 1000 ? `${(w.energyGenerated / 1000).toFixed(2)} kWh` : `${w.energyGenerated} Wh`}</span>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-rose-500">
                      <div className="flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-rose-500/15" />
                        <span>{w.caloriesBurned} kcal</span>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-100">
                      {w.peakPower || 0} W
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkoutHistory;
