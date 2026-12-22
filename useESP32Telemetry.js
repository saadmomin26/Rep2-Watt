import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  getESP32BaseUrl, 
  fetchESP32Status, 
  fetchESP32Telemetry, 
  saveESP32Ip 
} from '../services/esp32Api';
import { syncTelemetryToBackend, calculateEstimatedCalories } from '../services/telemetryService';

export const useESP32Telemetry = (activeWorkout = null) => {
  const [isOnline, setIsOnline] = useState(false);
  const [ipAddress, setIpAddress] = useState(getESP32BaseUrl());
  const [deviceId, setDeviceId] = useState('REP2WATT-ESP32-01');
  const [wifiConnected, setWifiConnected] = useState(false);
  const [rssi, setRssi] = useState(null);
  
  // Developer test simulator toggle (Default = FALSE, PHYSICAL ESP32 WI-FI FIRST)
  const [isSimulating, setIsSimulating] = useState(false);

  const [telemetry, setTelemetry] = useState({
    voltage: 0,
    current: 0,
    power: 0,
    energyWh: 0,
    repetitions: 0,
    durationSec: 0,
    calories: 0,
    rpm: 0,
    movement: false
  });

  const [lastUpdated, setLastUpdated] = useState(null);
  const [isStale, setIsStale] = useState(false);
  const pollTimerRef = useRef(null);
  const simTimerRef = useRef(null);

  // Function to change and save IP
  const updateESP32Ip = useCallback((newIp) => {
    const formatted = saveESP32Ip(newIp);
    setIpAddress(formatted);
    return formatted;
  }, []);

  // Main polling loop for Physical ESP32 over Wi-Fi REST API
  const pollPhysicalESP32 = useCallback(async () => {
    if (isSimulating) return;

    try {
      // 1. Fetch status / check online state
      const statusRes = await fetchESP32Status(ipAddress);
      
      if (statusRes && statusRes.online !== false) {
        setIsOnline(true);
        setWifiConnected(statusRes.wifiConnected ?? true);
        if (statusRes.deviceId) setDeviceId(statusRes.deviceId);
        if (statusRes.ip) setIpAddress(`http://${statusRes.ip}`);
        if (statusRes.rssi !== undefined) setRssi(statusRes.rssi);

        // 2. Fetch detailed telemetry if status succeeds
        const telemetryRes = await fetchESP32Telemetry(ipAddress);
        const data = telemetryRes || statusRes;

        const voltage = parseFloat(data.voltage || 0);
        const current = parseFloat(data.current || 0);
        const power = parseFloat(data.power || (voltage * current).toFixed(2));
        const energyWh = parseFloat(data.energyWh || data.cumulativeEnergy || 0);
        const repetitions = parseInt(data.repetitions || data.reps || 0, 10);
        const durationSec = parseInt(data.durationSec || data.duration || 0, 10);
        const rpm = Math.round(data.rpm || 0);
        const calories = data.calories !== undefined 
          ? parseInt(data.calories, 10) 
          : calculateEstimatedCalories(energyWh, durationSec);
        const movement = Boolean(data.movement ?? (power > 0.5 || rpm > 0));

        const newTelemetry = {
          voltage,
          current,
          power,
          energyWh,
          repetitions,
          durationSec,
          calories,
          rpm,
          movement
        };

        setTelemetry(newTelemetry);
        setLastUpdated(new Date());
        setIsStale(false);

        // Forward to Node.js backend if workout active
        if (activeWorkout) {
          syncTelemetryToBackend({
            workoutId: activeWorkout._id,
            voltage,
            current,
            power,
            rpm,
            cumulativeEnergy: energyWh,
            reps: repetitions
          });
        }
      } else {
        setIsOnline(false);
        setIsStale(true);
      }
    } catch (err) {
      // Physical ESP32 is offline / unreachable
      setIsOnline(false);
      setIsStale(true);
    }
  }, [ipAddress, isSimulating, activeWorkout]);

  // Handle Polling interval & Automatic Reconnect Retry (3 to 5 seconds when offline, 1 second when online)
  useEffect(() => {
    if (isSimulating) return;

    // Immediate check on mount / IP change
    pollPhysicalESP32();

    const intervalMs = isOnline ? 1000 : 3500;
    pollTimerRef.current = setInterval(() => {
      pollPhysicalESP32();
    }, intervalMs);

    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [pollPhysicalESP32, isOnline, isSimulating]);

  // Developer Simulation Handler (ONLY active if explicitly enabled for testing)
  useEffect(() => {
    if (!isSimulating) {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
      return;
    }

    setIsOnline(true);
    setWifiConnected(true);
    setDeviceId('REP2WATT-SIMULATOR');

    simTimerRef.current = setInterval(() => {
      setTelemetry(prev => {
        const v = parseFloat((16 + Math.random() * 5).toFixed(1));
        const i = parseFloat((1.5 + Math.random() * 2).toFixed(2));
        const p = parseFloat((v * i).toFixed(1));
        const newEnergy = parseFloat((prev.energyWh + (p * (1 / 3600))).toFixed(4));
        const newReps = Math.random() > 0.4 ? prev.repetitions + 1 : prev.repetitions;
        const newDuration = prev.durationSec + 1;
        const newRpm = Math.round(60 + Math.random() * 30);
        const newCals = calculateEstimatedCalories(newEnergy, newDuration);

        const updated = {
          voltage: v,
          current: i,
          power: p,
          energyWh: newEnergy,
          repetitions: newReps,
          durationSec: newDuration,
          calories: newCals,
          rpm: newRpm,
          movement: true
        };

        if (activeWorkout) {
          syncTelemetryToBackend({
            workoutId: activeWorkout._id,
            voltage: v,
            current: i,
            power: p,
            rpm: newRpm,
            cumulativeEnergy: newEnergy,
            reps: newReps
          });
        }

        return updated;
      });
      setLastUpdated(new Date());
      setIsStale(false);
    }, 1000);

    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, [isSimulating, activeWorkout]);

  return {
    isOnline,
    ipAddress,
    deviceId,
    wifiConnected,
    rssi,
    telemetry,
    lastUpdated,
    isStale,
    isSimulating,
    setIsSimulating,
    updateESP32Ip,
    refreshConnection: pollPhysicalESP32
  };
};

export default useESP32Telemetry;
