/**
 * useThingSpeakTelemetry.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Rep2Watt – ThingSpeak Telemetry Hook
 *
 * Polls the ThingSpeak channel every POLL_INTERVAL_MS for the latest
 * four-parameter telemetry from the ESP32.
 *
 * Returned telemetry shape:
 * {
 *   repetitions:     number,   // A3144 Hall Effect count
 *   powerWatts:      number,   // Power generated (W)
 *   caloriesBurned:  number,   // Estimated calories (kcal)
 *   durationSeconds: number,   // Session duration (s)
 *   timestamp:       string,   // ISO timestamp of last upload
 * }
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchLatestTelemetry, checkThingSpeakStatus } from '../services/thingSpeakApi';

// Poll ThingSpeak every 15 seconds (ThingSpeak free plan updates ~every 15s)
const POLL_INTERVAL_MS = 15000;

// Initial blank telemetry (all zeros, not fake data)
const EMPTY_TELEMETRY = {
  repetitions:     0,
  powerWatts:      0,
  caloriesBurned:  0,
  durationSeconds: 0,
  timestamp:       null,
};

export function useThingSpeakTelemetry() {
  const [telemetry, setTelemetry]       = useState(EMPTY_TELEMETRY);
  const [isOnline, setIsOnline]         = useState(false);   // true = ThingSpeak reachable & has data
  const [lastUpdated, setLastUpdated]   = useState(null);    // timestamp of last successful fetch
  const [error, setError]               = useState(null);    // last error message (if any)
  const [isLoading, setIsLoading]       = useState(true);    // true on first fetch

  const intervalRef = useRef(null);
  const isMountedRef = useRef(true);

  const poll = useCallback(async () => {
    try {
      const data = await fetchLatestTelemetry();

      if (!isMountedRef.current) return;

      if (data) {
        setTelemetry(data);
        setIsOnline(true);
        setLastUpdated(new Date());
        setError(null);
      } else {
        // Channel exists but ESP32 has not uploaded yet
        setIsOnline(false);
        setError('ESP32 has not sent data yet. Waiting for first upload...');
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setIsOnline(false);
      setError(err.message || 'ThingSpeak unreachable');
      console.warn('[ThingSpeak] Poll failed:', err.message);
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    // Initial fetch immediately
    poll();

    // Then poll on interval
    intervalRef.current = setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [poll]);

  /**
   * formatDuration – converts durationSeconds to MM:SS display string
   */
  const formatDuration = (secs) => {
    if (!secs || secs <= 0) return '00:00';
    const mins = Math.floor(secs / 60);
    const s    = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return {
    telemetry,
    isOnline,
    isLoading,
    lastUpdated,
    error,
    formatDuration,
    // Force a manual refresh
    refresh: poll,
  };
}
