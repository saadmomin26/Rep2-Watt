/**
 * ESP32 REST API Communication Service
 * Rep2Watt Smart Energy Generating Machine System
 */

const DEFAULT_IP = '192.168.1.100';
const STORAGE_KEY = 'esp32_ip_address';

/**
 * Format IP/URL to standard http://IP format
 */
export const formatESP32Url = (rawIp) => {
  if (!rawIp) return `http://${DEFAULT_IP}`;
  let cleaned = rawIp.trim();
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = `http://${cleaned}`;
  }
  return cleaned.replace(/\/+$/, '');
};

/**
 * Get current configured ESP32 Base URL
 */
export const getESP32BaseUrl = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return formatESP32Url(saved || DEFAULT_IP);
};

/**
 * Save new ESP32 IP address
 */
export const saveESP32Ip = (ipAddress) => {
  const formatted = formatESP32Url(ipAddress);
  localStorage.setItem(STORAGE_KEY, formatted);
  return formatted;
};

/**
 * Generic fetch wrapper with timeout
 */
const fetchWithTimeout = async (url, options = {}, timeoutMs = 3000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    clearTimeout(id);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

/**
 * Fetch ESP32 Device Status (/api/status)
 */
export const fetchESP32Status = async (customUrl = null) => {
  const baseUrl = customUrl ? formatESP32Url(customUrl) : getESP32BaseUrl();
  const data = await fetchWithTimeout(`${baseUrl}/api/status`, { method: 'GET' }, 3000);
  return data;
};

/**
 * Fetch Live Telemetry (/api/telemetry)
 */
export const fetchESP32Telemetry = async (customUrl = null) => {
  const baseUrl = customUrl ? formatESP32Url(customUrl) : getESP32BaseUrl();
  const data = await fetchWithTimeout(`${baseUrl}/api/telemetry`, { method: 'GET' }, 2500);
  return data;
};

/**
 * Start Workout Session on ESP32 (/api/session/start)
 */
export const startESP32Session = async (workoutId, customUrl = null) => {
  const baseUrl = customUrl ? formatESP32Url(customUrl) : getESP32BaseUrl();
  const data = await fetchWithTimeout(`${baseUrl}/api/session/start`, {
    method: 'POST',
    body: JSON.stringify({ workoutId, timestamp: Date.now() })
  }, 3000);
  return data;
};

/**
 * Stop Workout Session on ESP32 (/api/session/stop)
 */
export const stopESP32Session = async (workoutId, customUrl = null) => {
  const baseUrl = customUrl ? formatESP32Url(customUrl) : getESP32BaseUrl();
  const data = await fetchWithTimeout(`${baseUrl}/api/session/stop`, {
    method: 'POST',
    body: JSON.stringify({ workoutId, timestamp: Date.now() })
  }, 3000);
  return data;
};

/**
 * Reset Session Telemetry on ESP32 (/api/reset)
 */
export const resetESP32Session = async (customUrl = null) => {
  const baseUrl = customUrl ? formatESP32Url(customUrl) : getESP32BaseUrl();
  const data = await fetchWithTimeout(`${baseUrl}/api/reset`, {
    method: 'POST',
    body: JSON.stringify({ timestamp: Date.now() })
  }, 3000);
  return data;
};

export default {
  formatESP32Url,
  getESP32BaseUrl,
  saveESP32Ip,
  fetchESP32Status,
  fetchESP32Telemetry,
  startESP32Session,
  stopESP32Session,
  resetESP32Session
};
