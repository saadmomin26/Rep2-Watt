import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Sliders, 
  Play, 
  Activity, 
  AlertTriangle, 
  CheckCircle,
  HelpCircle,
  ToggleLeft,
  ToggleRight,
  Zap,
  Gauge
} from 'lucide-react';

const SimulationPanel = ({ activeWorkout, onTelemetryUpdate }) => {
  const { user, isOfflineMode } = useAuth();
  
  const [isOpen, setIsOpen] = useState(false);
  const [voltage, setVoltage] = useState(18.5);
  const [current, setCurrent] = useState(2.2);
  const [rpm, setRpm] = useState(75);
  const [reps, setReps] = useState(0);
  const [energyWh, setEnergyWh] = useState(0);
  const [autoSimulate, setAutoSimulate] = useState(false);
  const [statusMessage, setStatusMessage] = useState('ESP32 simulator idle');
  const [statusType, setStatusType] = useState('info'); // 'info', 'success', 'warning', 'error'

  const simInterval = useRef(null);

  // Sync with active workout change
  useEffect(() => {
    if (activeWorkout) {
      setReps(activeWorkout.reps || 0);
      setEnergyWh(activeWorkout.energyGenerated || 0);
      setStatusMessage(`Ready to simulate for session on ${activeWorkout.machineId?.name || 'Machine'}`);
      setStatusType('success');
    } else {
      setAutoSimulate(false);
      setReps(0);
      setEnergyWh(0);
      setStatusMessage('Start a workout session on the dashboard to simulate IoT data.');
      setStatusType('info');
    }
  }, [activeWorkout]);

  // Clean interval on unmount
  useEffect(() => {
    return () => {
      if (simInterval.current) clearInterval(simInterval.current);
    };
  }, []);

  // Handle continuous data broadcast trigger
  useEffect(() => {
    if (autoSimulate && activeWorkout) {
      setStatusMessage('ESP32 IoT Node: Streaming telemetry...');
      setStatusType('success');
      
      simInterval.current = setInterval(() => {
        // Add random variance to sliders for realism
        const voltageVariance = Math.max(5, Math.min(32, voltage + (Math.random() * 4 - 2)));
        const currentVariance = Math.max(0.5, Math.min(4.5, current + (Math.random() * 0.8 - 0.4)));
        const rpmVariance = Math.max(30, Math.min(110, rpm + (Math.random() * 10 - 5)));

        sendTelemetrySample(voltageVariance, currentVariance, rpmVariance, true);
      }, 2000);
    } else {
      if (simInterval.current) {
        clearInterval(simInterval.current);
      }
      if (activeWorkout) {
        setStatusMessage('ESP32 IoT Node: Telemetry stream paused');
        setStatusType('info');
      }
    }

    return () => {
      if (simInterval.current) clearInterval(simInterval.current);
    };
  }, [autoSimulate, activeWorkout, voltage, current, rpm, reps, energyWh]);

  const sendTelemetrySample = async (v, cur, rotSpeed, isAuto = false) => {
    if (!activeWorkout) return;

    // Calculate energy generated in this small timeframe (2s)
    // Power (Watts) = V * I
    // Energy (Wh) = Power * Hours = (V * I) * (2 / 3600)
    const power = v * cur;
    const addedEnergyWh = parseFloat((power * (2 / 3600)).toFixed(5));
    const nextEnergy = parseFloat((energyWh + addedEnergyWh).toFixed(4));
    
    // Increment reps occasionally during simulation
    const nextReps = isAuto && Math.random() > 0.4 ? reps + 1 : reps + 1;

    setEnergyWh(nextEnergy);
    setReps(nextReps);

    const payload = {
      workoutId: activeWorkout._id,
      voltage: parseFloat(v.toFixed(1)),
      current: parseFloat(cur.toFixed(2)),
      rpm: Math.round(rotSpeed),
      cumulativeEnergy: nextEnergy,
      reps: nextReps
    };

    if (onTelemetryUpdate) {
      onTelemetryUpdate(payload);
    }

    try {
      if (isOfflineMode) {
        // Simulate local latency
        return;
      }
      await api.post('/energy/telemetry', payload);
    } catch (error) {
      console.warn('ESP32 simulation telemetry upload failed. Relying on socket/local broadcasts.');
    }
  };

  const handleTriggerRep = () => {
    if (!activeWorkout) {
      setStatusMessage('Warning: Start a session first.');
      setStatusType('warning');
      return;
    }
    
    setStatusMessage('Hardware pull simulated! Power Spike emitted.');
    setStatusType('success');

    // Simulate peak values on pulldown stroke
    const peakV = 28.4;
    const peakI = 4.1;
    const peakRpm = 105;
    
    sendTelemetrySample(peakV, peakI, peakRpm, false);
  };

  const triggerMachineError = async () => {
    if (!activeWorkout) return;
    try {
      setStatusMessage('Simulating Machine error [ERR-04]: Dynamo Overheat');
      setStatusType('error');
      setAutoSimulate(false);

      if (isOfflineMode) {
        return;
      }
      await api.post(`/machine/${activeWorkout.machineId?._id}/error`, {
        errorCode: 'ERR-04',
        message: 'Flywheel Dynamo thermal overload detected. Safe mode activated.'
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Simulation Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full flex items-center justify-center border shadow-lg transition-all duration-300 ${
          isOpen 
            ? 'bg-rose-500 border-rose-400 text-white rotate-90' 
            : activeWorkout
              ? 'bg-brand-neon border-brand-neon text-dark-bg animate-pulse'
              : 'bg-[#121B2E] border-[#1E2D4A] text-slate-300 hover:text-brand-neon'
        }`}
      >
        <Sliders className="w-6 h-6" />
      </button>

      {/* Simulator Drawer Panel */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-80 sm:w-96 glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-2xl animate-slideUp">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1E2D4A] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-brand-neon animate-pulse" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                ESP32 IoT Node Simulator
              </h3>
            </div>
            <span className="text-[10px] bg-slate-100 dark:bg-[#121B2E] text-slate-500 dark:text-dark-muted px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#1E2D4A] font-bold">
              v1.2.0-RestApi
            </span>
          </div>

          {/* Simulator Details */}
          {!activeWorkout ? (
            <div className="bg-slate-50 dark:bg-[#121B2E]/50 border border-slate-200 dark:border-[#1E2D4A] rounded-xl p-4 text-center">
              <HelpCircle className="w-8 h-8 mx-auto text-slate-400 dark:text-dark-muted mb-2" />
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Simulator Idle</h4>
              <p className="text-[10px] text-slate-500 dark:text-dark-muted mt-1 leading-relaxed">
                Start a workout session on the dashboard. This will activate LPD-01 ESP32 sensor link.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-[#070B13]/30 dark:bg-[#070B13]/80 p-3 rounded-xl border border-slate-200 dark:border-[#1E2D4A]">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand-neon animate-pulse" />
                  <div className="text-[10px] font-semibold text-slate-700 dark:text-slate-200">
                    Active Session: <span className="text-brand-neon">{activeWorkout.machineId?.code || 'LPD-01'}</span>
                  </div>
                </div>
                <div className="text-[10px] text-brand-neon font-bold">
                  {reps} Reps | {energyWh.toFixed(2)} Wh
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-3.5">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-dark-muted mb-1.5">
                    <span>Generator Voltage: {voltage.toFixed(1)} V</span>
                    <span className="text-[10px] text-slate-400">Peak: 36V</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="36"
                    step="0.5"
                    value={voltage}
                    onChange={(e) => setVoltage(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-200 dark:bg-[#1A263D] rounded-lg appearance-none cursor-pointer accent-brand-neon"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-dark-muted mb-1.5">
                    <span>Dynamo Current: {current.toFixed(2)} A</span>
                    <span className="text-[10px] text-slate-400">Max: 5.0A</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.1"
                    value={current}
                    onChange={(e) => setCurrent(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-200 dark:bg-[#1A263D] rounded-lg appearance-none cursor-pointer accent-brand-neon"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-dark-muted mb-1.5">
                    <span>Flywheel Speed: {rpm} RPM</span>
                    <span className="text-[10px] text-slate-400">Max: 120 RPM</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="120"
                    step="1"
                    value={rpm}
                    onChange={(e) => setRpm(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-200 dark:bg-[#1A263D] rounded-lg appearance-none cursor-pointer accent-brand-neon"
                  />
                </div>
              </div>

              {/* Auto Stream Control */}
              <div className="flex items-center justify-between py-2 border-t border-b border-slate-200 dark:border-[#1E2D4A]">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Gauge className="w-4 h-4 text-cyan-400" />
                  <span>Auto pulldown stroke</span>
                </div>
                <button
                  onClick={() => setAutoSimulate(!autoSimulate)}
                  className="text-slate-300 hover:text-white transition-colors duration-200"
                >
                  {autoSimulate ? (
                    <ToggleRight className="w-9 h-9 text-brand-neon" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-slate-400 dark:text-dark-muted" />
                  )}
                </button>
              </div>

              {/* Action Simulation Buttons */}
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  onClick={handleTriggerRep}
                  disabled={autoSimulate}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-[#121B2E] border border-slate-300 dark:border-[#1E2D4A] hover:bg-[#1A263D] text-slate-800 dark:text-slate-200 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="w-4 h-4 text-brand-neon fill-brand-neon" />
                  <span>Pull Rep</span>
                </button>

                <button
                  onClick={triggerMachineError}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-rose-500/10 border border-rose-500/35 hover:bg-rose-500/20 text-rose-500 transition-colors duration-150"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Inject Error</span>
                </button>
              </div>

              {/* USB Web Serial Connection Button */}
              <button
                onClick={async () => {
                  if (!('serial' in navigator)) {
                    setStatusMessage('Web Serial API not supported in this browser. Use Chrome or Edge.');
                    setStatusType('warning');
                    return;
                  }
                  try {
                    const port = await navigator.serial.requestPort();
                    await port.open({ baudRate: 115200 });
                    setStatusMessage('Connected to ESP32 via USB Serial!');
                    setStatusType('success');

                    const textDecoder = new TextDecoderStream();
                    const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
                    const reader = textDecoder.readable.getReader();

                    let lineBuffer = '';
                    while (true) {
                      const { value, done } = await reader.read();
                      if (done) break;
                      lineBuffer += value;
                      const lines = lineBuffer.split('\n');
                      lineBuffer = lines.pop(); // keep partial line

                      for (const line of lines) {
                        const trimmed = line.trim();
                        // Parse Reps format e.g. "Reps: 15" or JSON
                        if (trimmed.includes('Reps:')) {
                          const matchReps = trimmed.match(/Reps:\s*(\d+)/);
                          if (matchReps && matchReps[1]) {
                            const newReps = parseInt(matchReps[1], 10);
                            setReps(newReps);
                            sendTelemetrySample(voltage, current, rpm, false);
                          }
                        } else if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
                          try {
                            const parsed = JSON.parse(trimmed);
                            if (parsed.reps !== undefined) setReps(parsed.reps);
                            if (parsed.voltage !== undefined) setVoltage(parsed.voltage);
                            if (parsed.current !== undefined) setCurrent(parsed.current);
                            if (parsed.rpm !== undefined) setRpm(parsed.rpm);
                            if (parsed.cumulativeEnergy !== undefined) setEnergyWh(parsed.cumulativeEnergy);
                            sendTelemetrySample(parsed.voltage || voltage, parsed.current || current, parsed.rpm || rpm, false);
                          } catch (e) {}
                        }
                      }
                    }
                  } catch (err) {
                    console.error(err);
                    setStatusMessage('USB Serial connection cancelled or failed.');
                    setStatusType('warning');
                  }
                }}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-brand-neon/10 border border-brand-neon/30 hover:bg-brand-neon/20 text-brand-neon flex items-center justify-center gap-2 transition-all mt-3"
              >
                <Zap className="w-4 h-4 text-brand-neon" />
                <span>🔌 Connect Physical ESP32 via USB Cable</span>
              </button>
            </div>
          )}

          {/* Status Bar */}
          <div className={`mt-4 p-2.5 rounded-xl border flex items-center gap-2 text-[10px] font-medium leading-normal ${
            statusType === 'success' 
              ? 'bg-brand-neon/5 border-brand-neon/20 text-brand-neon'
              : statusType === 'warning'
                ? 'bg-amber-500/5 border-amber-500/20 text-amber-500'
                : statusType === 'error'
                  ? 'bg-rose-500/5 border-rose-500/20 text-rose-500 font-semibold'
                  : 'bg-slate-50 dark:bg-[#121B2E]/30 border-slate-200 dark:border-[#1E2D4A] text-slate-500 dark:text-dark-muted'
          }`}>
            {statusType === 'success' && <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />}
            {statusType === 'error' && <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 animate-bounce" />}
            <span className="truncate">{statusMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationPanel;
