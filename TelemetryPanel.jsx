import React, { useState } from 'react';
import { 
  Zap, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  HelpCircle, 
  Gauge, 
  RefreshCw,
  Sliders,
  Play,
  RotateCcw,
  Wifi,
  WifiOff
} from 'lucide-react';
import ESP32Status from './ESP32Status';
import { resetESP32Session, startESP32Session, stopESP32Session } from '../services/esp32Api';

const TelemetryPanel = ({ 
  esp32State,
  activeWorkout 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const {
    isOnline,
    ipAddress,
    deviceId,
    wifiConnected,
    rssi,
    telemetry,
    lastUpdated,
    isSimulating,
    setIsSimulating,
    refreshConnection
  } = esp32State;

  const handleResetTelemetry = async () => {
    try {
      if (isOnline && !isSimulating) {
        await resetESP32Session(ipAddress);
        setActionMessage({ text: 'ESP32 session reset successfully!', type: 'success' });
      } else {
        setActionMessage({ text: 'Session reset requested.', type: 'info' });
      }
    } catch (err) {
      setActionMessage({ text: 'Error resetting ESP32 session.', type: 'error' });
    }
    setTimeout(() => setActionMessage(null), 3000);
  };

  const handleStartHardwareSession = async () => {
    if (!activeWorkout) return;
    try {
      if (isOnline && !isSimulating) {
        await startESP32Session(activeWorkout._id, ipAddress);
        setActionMessage({ text: 'ESP32 session started over Wi-Fi REST API!', type: 'success' });
      }
    } catch (err) {
      setActionMessage({ text: 'Failed to notify ESP32 of session start.', type: 'error' });
    }
    setTimeout(() => setActionMessage(null), 3000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Drawer Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full flex items-center justify-center border shadow-lg transition-all duration-300 ${
          isOpen 
            ? 'bg-rose-500 border-rose-400 text-white rotate-90' 
            : isOnline
              ? 'bg-brand-neon border-brand-neon text-dark-bg animate-pulse'
              : 'bg-[#121B2E] border-[#1E2D4A] text-slate-300 hover:text-brand-neon'
        }`}
      >
        <Zap className="w-6 h-6" />
      </button>

      {/* ESP32 Hardware Panel Drawer */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-80 sm:w-96 glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-2xl animate-slideUp space-y-4">
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1E2D4A] pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-brand-neon animate-pulse" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                ESP32 IoT Node
              </h3>
            </div>
            <span className="text-[10px] bg-slate-100 dark:bg-[#121B2E] text-slate-500 dark:text-dark-muted px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#1E2D4A] font-bold">
              Wi-Fi REST v2.0
            </span>
          </div>

          {/* Detailed ESP32 Wi-Fi Connection Card */}
          <ESP32Status 
            isOnline={isOnline}
            ipAddress={ipAddress}
            deviceId={deviceId}
            wifiConnected={wifiConnected}
            rssi={rssi}
            onRefresh={refreshConnection}
          />

          {/* Hardware Live Reading Metrics */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>Live Wi-Fi Telemetry</span>
              {lastUpdated && (
                <span className="text-[10px] text-slate-400 font-normal">
                  Updated: {new Date(lastUpdated).toLocaleTimeString()}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Voltage</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">
                  {telemetry.voltage.toFixed(1)} <span className="text-[10px] text-brand-neon">V</span>
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Current</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">
                  {telemetry.current.toFixed(2)} <span className="text-[10px] text-brand-neon">A</span>
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Real Power</span>
                <span className="text-sm font-black text-brand-neon">
                  {telemetry.power.toFixed(1)} <span className="text-[10px]">W</span>
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Energy</span>
                <span className="text-sm font-black text-cyan-400">
                  {telemetry.energyWh.toFixed(2)} <span className="text-[10px]">Wh</span>
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Pulls / Reps</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">
                  {telemetry.repetitions}
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Flywheel RPM</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">
                  {telemetry.rpm} <span className="text-[10px] text-slate-400">RPM</span>
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">MPU6050 Motion</span>
                <span className={`text-xs font-black ${telemetry.movement ? 'text-brand-neon' : 'text-slate-400'}`}>
                  {telemetry.movement ? '⚡ ACTIVE' : '💤 IDLE'}
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] p-2.5 rounded-xl">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Est. Calories</span>
                <span className="text-sm font-black text-rose-500">
                  {telemetry.calories} <span className="text-[10px]">kcal</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Remote Control Actions */}
          <div className="pt-2 border-t border-slate-200 dark:border-[#1E2D4A] grid grid-cols-2 gap-2">
            <button
              onClick={handleStartHardwareSession}
              disabled={!isOnline || !activeWorkout}
              className="py-2 px-3 rounded-xl bg-brand-neon/10 border border-brand-neon/30 hover:bg-brand-neon/20 text-brand-neon text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Play className="w-3.5 h-3.5 fill-brand-neon" />
              <span>Start Sync</span>
            </button>

            <button
              onClick={handleResetTelemetry}
              disabled={!isOnline}
              className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] hover:bg-slate-200 dark:hover:bg-[#1A263D] text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset ESP32</span>
            </button>
          </div>

          {/* Developer Test Simulator Option */}
          <div className="pt-2 border-t border-slate-200 dark:border-[#1E2D4A] flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Dev Test Mode
            </span>
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                isSimulating 
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-400' 
                  : 'bg-slate-100 dark:bg-[#121B2E] border-slate-200 dark:border-[#1E2D4A] text-slate-400'
              }`}
            >
              {isSimulating ? 'Active (Test)' : 'Disabled (Physical)'}
            </button>
          </div>

          {/* Notification Feedback Banner */}
          {actionMessage && (
            <div className={`p-2.5 rounded-xl border flex items-center gap-2 text-[10px] font-bold ${
              actionMessage.type === 'success'
                ? 'bg-brand-neon/10 border-brand-neon/30 text-brand-neon'
                : actionMessage.type === 'error'
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
            }`}>
              {actionMessage.type === 'success' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              <span>{actionMessage.text}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TelemetryPanel;
