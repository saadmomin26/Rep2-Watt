/**
 * Telemetry Service
 * Rep2Watt Smart Energy Generating Machine System
 */

import api from '../utils/api';

/**
 * Forward ESP32 Telemetry reading to Node.js backend database & sockets
 */
export const syncTelemetryToBackend = async (telemetryPayload) => {
  try {
    const res = await api.post('/energy/telemetry', telemetryPayload);
    return res.data;
  } catch (error) {
    // Silent fail if backend offline
    return { success: false, error: error.message };
  }
};

/**
 * Estimate calorie expenditure based on energy generated & duration
 * (Non-medical estimation formula)
 */
export const calculateEstimatedCalories = (energyWh = 0, durationSec = 0) => {
  // Base metabolic expenditure + mechanical energy burn (1 Wh ~= 0.86 kcal equivalent work + efficiency cost)
  const durationMinutes = durationSec / 60;
  const baseMetabolicKcal = durationMinutes * 1.2; // ~1.2 kcal/min light-moderate exercise
  const mechanicalKcal = energyWh * 1.5; // ~1.5 kcal burned per Wh produced at ~65% human muscle efficiency
  return Math.round(baseMetabolicKcal + mechanicalKcal);
};

export default {
  syncTelemetryToBackend,
  calculateEstimatedCalories
};
