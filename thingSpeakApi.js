/**
 * thingSpeakApi.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Rep2Watt – ThingSpeak REST API Client
 *
 * Data flow:
 *   ESP32 → ThingSpeak → (this service) → React Dashboard
 *
 * ThingSpeak Channel Field Mapping:
 *   field1 = repetitions      (A3144 Hall Effect count)
 *   field2 = powerWatts       (ACS712 + Voltage divider, W)
 *   field3 = caloriesBurned   (ESP32 estimation, kcal)
 *   field4 = durationSeconds  (ESP32 session timer, s)
 *
 * ⚠ SECURITY NOTES:
 *   - Only the PUBLIC READ API KEY is used here (safe to use in frontend).
 *   - The WRITE API KEY must stay in the ESP32 firmware ONLY.
 *   - If your channel is PUBLIC, you can omit the read key entirely.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// Replace these two values with your actual ThingSpeak channel details.
const THINGSPEAK_CHANNEL_ID  = '3509356';         // Replace: your Channel ID (string or number)
const THINGSPEAK_READ_API_KEY = '';               // Replace: your Read API Key (leave blank if channel is Public)

const TS_BASE_URL = 'https://api.thingspeak.com';

// ─── Build URL helper ─────────────────────────────────────────────────────────
function buildFeedUrl(results = 1) {
  let url = `${TS_BASE_URL}/channels/${THINGSPEAK_CHANNEL_ID}/feeds.json?results=${results}`;
  if (THINGSPEAK_READ_API_KEY) {
    url += `&api_key=${THINGSPEAK_READ_API_KEY}`;
  }
  return url;
}

// ─── Parse a single feed entry into our telemetry object ─────────────────────
function parseFeedEntry(entry) {
  if (!entry) return null;
  return {
    repetitions:     parseInt(entry.field1)   || 0,
    powerWatts:      parseFloat(entry.field2) || 0,
    caloriesBurned:  parseFloat(entry.field3) || 0,
    durationSeconds: parseInt(entry.field4)   || 0,
    timestamp:       entry.created_at         || new Date().toISOString(),
  };
}

// ─── Main: fetch latest telemetry (most recent 1 feed entry) ─────────────────
export async function fetchLatestTelemetry() {
  const url = buildFeedUrl(1);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`ThingSpeak HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();

  if (!data.feeds || data.feeds.length === 0) {
    return null; // Channel exists but no data uploaded yet
  }

  return parseFeedEntry(data.feeds[data.feeds.length - 1]);
}

// ─── Fetch recent history for charts (last N entries) ────────────────────────
export async function fetchTelemetryHistory(results = 20) {
  const url = buildFeedUrl(results);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`ThingSpeak HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();

  if (!data.feeds || data.feeds.length === 0) return [];

  return data.feeds
    .map(parseFeedEntry)
    .filter(Boolean);
}

// ─── Check if ThingSpeak is reachable & channel has data ─────────────────────
export async function checkThingSpeakStatus() {
  try {
    const url = `${TS_BASE_URL}/channels/${THINGSPEAK_CHANNEL_ID}/feeds.json?results=1${THINGSPEAK_READ_API_KEY ? '&api_key=' + THINGSPEAK_READ_API_KEY : ''}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return { online: false, reason: `HTTP ${response.status}` };
    const data = await response.json();
    const hasData = data.feeds && data.feeds.length > 0 && data.feeds[0].field1 !== null;
    return { online: true, hasData, channelId: THINGSPEAK_CHANNEL_ID };
  } catch (err) {
    return { online: false, reason: err.message };
  }
}

export { THINGSPEAK_CHANNEL_ID };
