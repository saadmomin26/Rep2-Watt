import React from 'react';
import { Wifi, WifiOff, Cpu, RefreshCw } from 'lucide-react';

const ESP32Status = ({ 
  isOnline, 
  ipAddress, 
  deviceId = 'REP2WATT-ESP32-01', 
  wifiConnected = true,
  rssi = null,
  onRefresh = null,
  compact = false 
}) => {
  const cleanIp = ipAddress ? ipAddress.replace(/^https?:\/\//, '') : '192.168.1.xxx';

  if (compact) {
    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
        isOnline 
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
          : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
      }`}>
        {isOnline ? (
          <>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>ESP32 ONLINE ({cleanIp})</span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <WifiOff className="w-3.5 h-3.5 text-rose-500" />
            <span>ESP32 OFFLINE</span>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-2xl border transition-all duration-300 ${
      isOnline 
        ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-800 dark:text-slate-100' 
        : 'bg-rose-500/5 border-rose-500/20 text-slate-800 dark:text-slate-100'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
            isOnline 
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' 
              : 'bg-rose-500/15 border-rose-500/30 text-rose-400'
          }`}>
            {isOnline ? <Wifi className="w-5 h-5 animate-pulse" /> : <WifiOff className="w-5 h-5" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-black uppercase tracking-wider ${
                isOnline ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {isOnline ? '🟢 ESP32 ONLINE' : '🔴 ESP32 OFFLINE'}
              </span>
              {rssi !== null && isOnline && (
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono">
                  {rssi} dBm
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-dark-muted mt-0.5">
              <span className="flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-mono font-medium text-slate-700 dark:text-slate-300">{deviceId}</span>
              </span>
              <span>•</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">
                IP: <strong className="text-brand-neon">{cleanIp}</strong>
              </span>
            </div>
          </div>
        </div>

        {onRefresh && (
          <button
            onClick={onRefresh}
            title="Ping / Refresh ESP32 Status"
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] hover:bg-slate-200 dark:hover:bg-[#1A263D] text-slate-600 dark:text-slate-300 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>

      {!isOnline && (
        <div className="mt-3 pt-2.5 border-t border-rose-500/15 flex items-center justify-between text-[11px] text-rose-400 font-medium">
          <span>Waiting for ESP32 Wi-Fi connection...</span>
          <span className="text-[10px] text-slate-400">Auto-retrying every 3s</span>
        </div>
      )}
    </div>
  );
};

export default ESP32Status;
