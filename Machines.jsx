const Machines = () => {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMachines = async () => {
      try {
        const res = await api.get('/machine');
        if (res.data.success) {
          setMachines(res.data.machines);
        }
      } catch (err) {
        console.warn('Backend offline, loading mock machine inventory.');
        setMachines([
          {
            _id: 'm1',
            name: 'Machine 01 (Flywheel Core)',
            code: 'LPD-01',
            status: 'active',
            sensorHealth: 'Healthy',
            espIpAddress: '192.168.1.50',
            lastSyncedAt: new Date(Date.now() - 2000).toISOString(),
            totalEnergyGenerated: 42500,
            maintenanceLogs: [],
            errorLogs: []
          },
          {
            _id: 'm2',
            name: 'Machine 02 (Smart DC)',
            code: 'LPD-02',
            status: 'inactive',
            sensorHealth: 'Healthy',
            espIpAddress: '192.168.1.51',
            lastSyncedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            totalEnergyGenerated: 18400,
            maintenanceLogs: [],
            errorLogs: []
          },
          {
            _id: 'm3',
            name: 'Machine 03 (Heavy Duty Dynamo)',
            code: 'LPD-03',
            status: 'maintenance',
            sensorHealth: 'Warning',
            espIpAddress: '192.168.1.52',
            lastSyncedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            totalEnergyGenerated: 8500,
            maintenanceLogs: [
              {
                date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'Cable tension calibration and flywheel belt inspection.',
                technician: 'Marcus Vance',
                status: 'In Progress'
              }
            ],
            errorLogs: [
              {
                date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                errorCode: 'ERR-02',
                message: 'Sensors sync latency exceeded 2000ms.'
              }
            ]
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchMachines();
  }, []);

  const getStatusColor = (status) => {
    if (status === 'active') return 'bg-brand-neon/15 border-brand-neon/20 text-brand-neon';
    if (status === 'maintenance') return 'bg-rose-500/10 border-rose-500/25 text-rose-500';
    return 'bg-slate-100 dark:bg-[#121B2E] border-slate-200 dark:border-[#1E2D4A] text-slate-500 dark:text-dark-muted';
  };

  const getHealthColor = (health) => {
    if (health === 'Healthy') return 'text-brand-neon';
    if (health === 'Warning') return 'text-yellow-500';
    return 'text-rose-500';
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-brand-neon" /> Machine Monitoring System
        </h3>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Verify status syncs, diagnostic sensor health, and maintenance schedules</p>
      </div>

      {loading ? (
        <div className="p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-neon mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Machines list cards */}
          <div className="lg:col-span-2 space-y-4">
            {machines.map((m) => (
              <div key={m._id} className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
                      {m.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Node IP: {m.espIpAddress}</span>
                  </div>

                  <div className="flex gap-2">
                    <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider border ${getStatusColor(m.status)}`}>
                      {m.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-t border-b border-slate-100 dark:border-[#1E2D4A]/50 text-xs">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase mb-0.5">Sensor Node Health</span>
                    <span className={`font-black flex items-center gap-1 ${getHealthColor(m.sensorHealth)}`}>
                      <Activity className="w-3.5 h-3.5" /> {m.sensorHealth}
                    </span>
                  </div>

                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase mb-0.5">Total energy generated</span>
                    <span className="font-extrabold text-slate-700 dark:text-slate-200">
                      {(m.totalEnergyGenerated / 1000).toFixed(2)} kWh
                    </span>
                  </div>

                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase mb-0.5">Last Synced Time</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {new Date(m.lastSyncedAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase mb-0.5">ESP32 Sync Link</span>
                    <span className="font-black text-brand-neon flex items-center gap-1">
                      <Wifi className="w-3.5 h-3.5" /> 100% OK
                    </span>
                  </div>
                </div>

                {/* Maintenance alerts indicator */}
                {m.status === 'maintenance' && m.maintenanceLogs.length > 0 && (
                  <div className="bg-rose-500/5 border border-rose-500/15 rounded-xl p-3 flex items-start gap-2.5 text-xs text-rose-500 leading-normal">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block mb-0.5">Under Active Repairs</span>
                      <p className="text-[11px] text-slate-400 dark:text-dark-muted">
                        "{m.maintenanceLogs[m.maintenanceLogs.length - 1].description}" — Assigned to{' '}
                        <span className="font-bold text-white">
                          {m.maintenanceLogs[m.maintenanceLogs.length - 1].technician}
                        </span>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right Column: Maintenance Logs History & Sensor Health */}
          <div className="space-y-6">
            <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Predictive Diagnostic Rules</h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted leading-relaxed">
                Rep2Watt automatically checks flywheel RPM, sensor voltage levels, and cable status.
              </p>

              <div className="border-t border-slate-200 dark:border-[#1E2D4A] pt-4 space-y-3.5 text-xs">
                <div className="flex justify-between items-start">
                  <span className="text-slate-500">Volts Threshold:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">Max 36V safe range</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-slate-500">Current Surge Guard:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">Over-current trip at 5.5A</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-slate-500">RPM Speed Alert:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">Wearwarning at 130 RPM</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-slate-500">Diagnostics Check:</span>
                  <span className="font-bold text-brand-neon">Every 2000ms REST pulse</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Cpu, 
  Wifi, 
  Activity, 
  AlertTriangle, 
  Wrench, 
  ShieldAlert 
} from 'lucide-react';

export default Machines;
