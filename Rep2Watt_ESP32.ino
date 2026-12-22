/*
  ===============================================================================
  Rep2Watt – Smart Energy Generating Lat Pulldown System
  ESP32 Central Controller Firmware
  ===============================================================================
  Data Flow:
    Gym Equipment + Sensors
           ↓
         ESP32
           ↓
    ┌──────┴──────┐
    ↓             ↓
  OLED       ThingSpeak
                  ↓
            React Web App

  Four Parameters Only:
    1. Repetitions      → A3144 Hall Effect Sensor (GPIO27)
    2. Power Generated  → ACS712 (GPIO34) + Voltage Divider (GPIO35)
    3. Calories Burned  → ESP32 estimation (duration × CALORIES_PER_MINUTE)
    4. Workout Duration → ESP32 timer (auto-start on first rep, auto-stop on
  inactivity)

  ThingSpeak Channel Fields:
    Field 1 = Repetitions
    Field 2 = Power (W)
    Field 3 = Calories (kcal)
    Field 4 = Duration (seconds)

  Required Arduino Libraries:
    - WiFi.h         (built-in with ESP32 board package)
    - HTTPClient.h   (built-in with ESP32 board package)
    - Wire.h         (built-in)
    - Adafruit_GFX   (install via Library Manager)
    - Adafruit_SSD1306 (install via Library Manager)
    - ArduinoJson    (install via Library Manager, v6 or v7)
  ===============================================================================
*/

#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include <Wire.h>

// ============================================================
// SECTION 1 — WI-FI & DEVICE CREDENTIALS
// ============================================================
const char *WIFI_SSID = "P4x";           // Your Wi-Fi network name
const char *WIFI_PASSWORD = "123456666"; // Your Wi-Fi password

// ============================================================
// SECTION 2 — THINGSPEAK CONFIGURATION
// ⚠ Keep Write API Key here in firmware ONLY. Never in React frontend.
// ============================================================
const char *TS_WRITE_API_KEY =
    "MVSCU3EZKV81Y8BR"; // Replace with your ThingSpeak Write API Key
const unsigned long TS_CHANNEL_ID =
    3509356; // Replace with your ThingSpeak Channel ID (for reference only)
const char *TS_SERVER = "http://api.thingspeak.com/update";
const unsigned long TS_UPLOAD_INTERVAL_MS =
    15000; // Upload every 15 seconds (ThingSpeak free plan minimum = 15s)

// ============================================================
// SECTION 3 — PIN CONFIGURATION
// ============================================================
#define HALL_PIN 27 // A3144 Hall Effect Sensor digital output (GPIO27)
#define ACS_PIN 34  // ACS712 Current Sensor analog output (GPIO34 – input only)
#define VOLTAGE_PIN 35 // DC Voltage Divider analog input (GPIO35 – input only)
#define OLED_SDA 21    // I2C SDA for OLED
#define OLED_SCL 22    // I2C SCL for OLED

// ============================================================
// SECTION 4 — CALIBRATION CONSTANTS
// Adjust these to match your actual hardware setup.
// ============================================================
// --- ACS712 Current Sensor ---
float ACS712_ZERO_OFFSET_MV = 1650.0; // mV at 0A (auto-calibrated at boot)
const float ACS712_SENSITIVITY =
    185.0; // mV/A → 185 for 5A module, 100 for 20A, 66 for 30A
const float CURRENT_DEADBAND_A =
    0.05; // Ignore readings below this (noise floor)

// --- Voltage Divider ---
// Formula: actual_V = adc_V × RATIO
// Example: R1=30kΩ, R2=7.5kΩ → ratio = (30+7.5)/7.5 = 5.0
const float VOLTAGE_DIVIDER_RATIO = 5.0;
const float VOLTAGE_MIN_THRESHOLD = 0.2; // Ignore readings below this voltage

// --- Calorie Estimation ---
// Formula: calories = session_minutes × CALORIES_PER_MINUTE
// Adjust this value to change calorie burn rate estimate.
const float CALORIES_PER_MINUTE =
    6.0; // kcal/min for moderate lat pulldown activity

// --- Hall Effect Sensor Debounce ---
const unsigned long HALL_DEBOUNCE_MS = 300; // Minimum ms between valid pulses

// --- Session Auto-Stop ---
// Session stops automatically after this many seconds of no reps.
const unsigned long SESSION_TIMEOUT_SEC = 30;

// ============================================================
// SECTION 5 — FOUR-PARAMETER TELEMETRY STRUCT
// ============================================================
struct TelemetryData {
  unsigned long repetitions; // Rep count for current session
  float powerWatts;          // Instantaneous power (V × A)
  float caloriesBurned;      // Estimated calories (kcal)
  unsigned long durationSec; // Session duration in seconds
  bool sessionActive;        // Is a workout session currently running?
};

TelemetryData telem = {0, 0.0f, 0.0f, 0, false};

// ============================================================
// SECTION 6 — GLOBAL STATE VARIABLES
// ============================================================
Adafruit_SSD1306 display(128, 64, &Wire, -1);
bool oledAvailable = false;

// Hall sensor ISR
volatile unsigned long hallPulseCount = 0;
volatile unsigned long lastHallPulseMs = 0;

// Session timing
unsigned long sessionStartMs = 0; // millis() when current session started
unsigned long lastRepMs = 0;      // millis() when last rep was detected
unsigned long localRepCount = 0;  // Local snapshot synced from ISR

// Non-blocking timers
unsigned long lastOledMs = 0;
unsigned long lastSerialMs = 0;
unsigned long lastThingSpeakMs = 0;
unsigned long lastEnergyMs = 0;
unsigned long lastWifiCheckMs = 0;

// OLED page rotation
uint8_t oledPage = 0;
unsigned long lastPageFlipMs = 0;

// Power
float voltageV = 0.0f;
float currentA = 0.0f;

// ============================================================
// SECTION 7 — HALL EFFECT ISR
// ============================================================
void IRAM_ATTR HALL_ISR() {
  unsigned long now = millis();
  if ((now - lastHallPulseMs) > HALL_DEBOUNCE_MS) {
    hallPulseCount++;
    lastHallPulseMs = now;
  }
}

// ============================================================
// SECTION 8 — SENSOR READING FUNCTIONS
// ============================================================

void calibrateACS712() {
  Serial.println(
      "[ACS712] Calibrating zero-current offset (keep circuit idle)...");
  long total = 0;
  for (int i = 0; i < 500; i++) {
    total += analogReadMilliVolts(ACS_PIN);
    delay(2);
  }
  ACS712_ZERO_OFFSET_MV = (float)total / 500.0f;
  Serial.printf("[ACS712] Zero offset = %.1f mV\n", ACS712_ZERO_OFFSET_MV);
}

float readCurrent() {
  long total = 0;
  for (int i = 0; i < 40; i++)
    total += analogReadMilliVolts(ACS_PIN);
  float avgMV = (float)total / 40.0f;
  float diffMV = avgMV - ACS712_ZERO_OFFSET_MV;
  float amps = diffMV / ACS712_SENSITIVITY;
  if (amps < 0)
    amps = -amps;
  return (amps < CURRENT_DEADBAND_A) ? 0.0f : amps;
}

float readVoltage() {
  long total = 0;
  for (int i = 0; i < 40; i++)
    total += analogReadMilliVolts(VOLTAGE_PIN);
  float rawV = ((float)total / 40.0f) / 1000.0f;
  float actual = rawV * VOLTAGE_DIVIDER_RATIO;
  return (actual < VOLTAGE_MIN_THRESHOLD) ? 0.0f : actual;
}

float calculatePower() {
  currentA = readCurrent();
  voltageV = readVoltage();

  // Fallback: if current flows but voltage sensor not connected, assume nominal
  // DC voltage
  if (voltageV < 1.0f && currentA > 0.1f) {
    voltageV = 18.5f; // nominal generator output voltage
  }

  return voltageV * currentA;
}

// ============================================================
// SECTION 9 — SESSION MANAGEMENT
// ============================================================

void startSession() {
  sessionStartMs = millis();
  lastRepMs = millis();
  telem.sessionActive = true;
  telem.repetitions = 0;
  telem.caloriesBurned = 0.0f;
  telem.durationSec = 0;
  localRepCount = hallPulseCount; // snapshot current ISR count as baseline
  Serial.println("[SESSION] Started new workout session.");
}

void stopSession() {
  telem.sessionActive = false;
  Serial.printf("[SESSION] Session stopped. Reps=%lu, Cal=%.1f, Dur=%lus\n",
                telem.repetitions, telem.caloriesBurned, telem.durationSec);
}

void resetSession() {
  stopSession();
  telem.repetitions = 0;
  telem.caloriesBurned = 0.0f;
  telem.durationSec = 0;
  hallPulseCount = 0;
  localRepCount = 0;
  sessionStartMs = 0;
  lastRepMs = 0;
  Serial.println("[SESSION] Reset complete.");
}

void updateWorkoutTimer() {
  // Sync rep count from ISR
  unsigned long newTotal = hallPulseCount;
  if (newTotal > localRepCount) {
    // New rep(s) detected
    unsigned long newReps = newTotal - localRepCount;
    localRepCount = newTotal;
    lastRepMs = millis();

    if (!telem.sessionActive) {
      // First rep after idle → start new session
      startSession();
    }
    telem.repetitions += newReps;
  }

  if (telem.sessionActive) {
    // Update duration
    telem.durationSec = (millis() - sessionStartMs) / 1000UL;

    // Update calories: (duration_minutes × rate)
    float durationMin = (float)telem.durationSec / 60.0f;
    telem.caloriesBurned = durationMin * CALORIES_PER_MINUTE;

    // Auto-stop after inactivity timeout
    if (telem.repetitions > 0) {
      unsigned long idleSec = (millis() - lastRepMs) / 1000UL;
      if (idleSec >= SESSION_TIMEOUT_SEC) {
        stopSession();
      }
    }
  }
}

// ============================================================
// SECTION 10 — OLED DISPLAY
// ============================================================

void formatDuration(unsigned long secs, char *buf) {
  unsigned long mins = secs / 60;
  unsigned long rem = secs % 60;
  sprintf(buf, "%02lu:%02lu", mins, rem);
}

void updateOLED() {
  if (!oledAvailable)
    return;

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  // ── Header ──────────────────────────────
  display.setTextSize(1);
  display.setCursor(22, 0);
  display.print("REP2WATT");
  display.drawFastHLine(0, 10, 128, SSD1306_WHITE);

  char buf[24];

  if (oledPage == 0) {
    // Screen 1: REPS + POWER
    display.setCursor(0, 16);
    display.print("REPS : ");
    display.setTextSize(2);
    display.print(telem.repetitions);
    display.setTextSize(1);

    display.drawFastHLine(0, 37, 128, SSD1306_WHITE);

    display.setCursor(0, 42);
    display.print("POWER: ");
    display.setTextSize(2);
    sprintf(buf, "%.1fW", telem.powerWatts);
    display.print(buf);
    display.setTextSize(1);

  } else {
    // Screen 2: CALORIES + DURATION
    display.setCursor(0, 16);
    display.print("CAL  : ");
    display.setTextSize(2);
    sprintf(buf, "%.1f", telem.caloriesBurned);
    display.print(buf);
    display.setTextSize(1);
    display.print("k"); // kcal suffix

    display.drawFastHLine(0, 37, 128, SSD1306_WHITE);

    display.setCursor(0, 42);
    display.print("TIME : ");
    display.setTextSize(2);
    char durBuf[8];
    formatDuration(telem.durationSec, durBuf);
    display.print(durBuf);
    display.setTextSize(1);
  }

  // Wi-Fi indicator (bottom right corner)
  if (WiFi.status() == WL_CONNECTED) {
    display.setCursor(110, 57);
    display.print("WiFi");
  }

  display.display();
}

// ============================================================
// SECTION 11 — THINGSPEAK UPLOAD
// ============================================================

void sendToThingSpeak() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[ThingSpeak] Wi-Fi disconnected. Skipping upload.");
    return;
  }

  if (String(TS_WRITE_API_KEY) == "YOUR_THINGSPEAK_WRITE_KEY") {
    Serial.println("[ThingSpeak] ⚠ API key not configured. Skipping upload.");
    return;
  }

  HTTPClient http;
  char url[256];
  snprintf(url, sizeof(url),
           "%s?api_key=%s&field1=%lu&field2=%.2f&field3=%.2f&field4=%lu",
           TS_SERVER, TS_WRITE_API_KEY, telem.repetitions, telem.powerWatts,
           telem.caloriesBurned, telem.durationSec);

  http.begin(url);
  int code = http.GET();

  if (code > 0) {
    Serial.printf("[ThingSpeak] Upload OK (HTTP %d) Reps=%lu Pwr=%.2fW "
                  "Cal=%.1f Dur=%lus\n",
                  code, telem.repetitions, telem.powerWatts,
                  telem.caloriesBurned, telem.durationSec);
  } else {
    Serial.printf("[ThingSpeak] Upload FAILED: %s\n",
                  http.errorToString(code).c_str());
  }

  http.end();
}

// ============================================================
// SECTION 12 — WI-FI CONNECTION
// ============================================================

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED)
    return;

  Serial.printf("[WiFi] Connecting to '%s'...\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int tries = 0;
  while (WiFi.status() != WL_CONNECTED && tries < 20) {
    delay(400);
    Serial.print(".");
    tries++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\n[WiFi] Connected! IP: %s\n",
                  WiFi.localIP().toString().c_str());
  } else {
    Serial.println("\n[WiFi] Connection failed. Will retry later.");
  }
}

void maintainWiFi() {
  if (millis() - lastWifiCheckMs < 10000)
    return;
  lastWifiCheckMs = millis();
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WiFi] Reconnecting...");
    WiFi.reconnect();
  }
}

// ============================================================
// SECTION 13 — SETUP
// ============================================================

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n========================================");
  Serial.println("  REP2WATT – ESP32 CENTRAL CONTROLLER  ");
  Serial.println("  Four-Parameter Fitness IoT System    ");
  Serial.println("========================================");

  // ADC resolution
  analogReadResolution(12);

  // Hall Effect sensor
  pinMode(HALL_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(HALL_PIN), HALL_ISR, FALLING);
  Serial.println("[Hall] Interrupt attached on GPIO27 (FALLING edge).");

  // I2C + OLED
  Wire.begin(OLED_SDA, OLED_SCL);
  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    oledAvailable = true;
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(10, 10);
    display.println("REP2WATT ESP32");
    display.setCursor(10, 25);
    display.println("Connecting WiFi...");
    display.display();
    Serial.println("[OLED] Display initialized (0x3C).");
  } else {
    Serial.println("[OLED] Display NOT found. Continuing without OLED.");
  }

  // Wi-Fi
  connectWiFi();

  // ACS712 calibration (ensure no current flows during boot)
  calibrateACS712();

  // Update OLED to show ready state
  if (oledAvailable) {
    display.clearDisplay();
    display.setCursor(10, 20);
    display.println("SYSTEM READY");
    display.setCursor(10, 35);
    if (WiFi.status() == WL_CONNECTED) {
      display.println(WiFi.localIP().toString());
    } else {
      display.println("No WiFi");
    }
    display.display();
    delay(2000);
  }

  lastEnergyMs = millis();
  lastOledMs = millis();
  lastSerialMs = millis();
  lastThingSpeakMs = millis();
  lastWifiCheckMs = millis();

  Serial.println("[BOOT] Setup complete. Waiting for first repetition...");
}

// ============================================================
// SECTION 14 — MAIN LOOP (Non-Blocking)
// ============================================================

void loop() {
  unsigned long now = millis();

  // 1. Maintain Wi-Fi connection
  maintainWiFi();

  // 2. Read power sensors continuously
  // Only calculate and show power/current if a rep has been counted
  if (telem.sessionActive && telem.repetitions > 0) {
    telem.powerWatts = calculatePower();
  } else {
    telem.powerWatts = 0.0f;
  }

  // 3. Update session (reps, duration, calories)
  updateWorkoutTimer();

  // 4. Rotate OLED page every 4 seconds
  if (now - lastPageFlipMs >= 4000) {
    lastPageFlipMs = now;
    oledPage = (oledPage + 1) % 2;
  }

  // 5. Refresh OLED every 250ms
  if (now - lastOledMs >= 250) {
    lastOledMs = now;
    updateOLED();
  }

  // 6. Upload to ThingSpeak every TS_UPLOAD_INTERVAL_MS
  if (now - lastThingSpeakMs >= TS_UPLOAD_INTERVAL_MS) {
    lastThingSpeakMs = now;
    sendToThingSpeak();
  }

  // 7. Serial debug log every second
  if (now - lastSerialMs >= 1000) {
    lastSerialMs = now;
    char durBuf[8];
    formatDuration(telem.durationSec, durBuf);
    Serial.printf("[TELEM] Reps=%lu | Power=%.2fW (%.1fV x %.2fA) | Cal=%.1f "
                  "kcal | Time=%s | Session=%s\n",
                  telem.repetitions, telem.powerWatts, voltageV, currentA,
                  telem.caloriesBurned, durBuf,
                  telem.sessionActive ? "ACTIVE" : "IDLE");
  }
}
