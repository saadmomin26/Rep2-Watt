# Rep2Watt: Smart Energy Generating Lat Pulldown System

Rep2Watt is an IoT-enabled fitness technology platform that converts kinetic energy from gym workout equipment (such as a lat pulldown machine) into measurable electrical energy. It features real-time telemetry, workout performance analytics, energy tracking, and an interactive web dashboard.

---

## 🌟 Architecture Overview

```
 Gym Equipment + Sensors
        ↓
     ESP32 Central Controller (GPIO / ADC)
        ├──────────────────────┬──────────────────────┐
        ↓                      ↓                      ↓
   SSD1306 OLED           ThingSpeak Cloud      Local / REST API
                               ↓                      ↓
                         React Web App  ←→  Express.js Backend + MongoDB
                                            (Socket.io Real-time Telemetry)
```

---

## 📂 Project Structure

- **`esp32/` & `hardware/`**: Firmware for ESP32 central controller (`Rep2Watt_ESP32.ino`) reading Hall effect sensor (reps), ACS712 current sensor, voltage divider, and sending data to ThingSpeak and OLED.
- **`backend/`**: Node.js & Express API with MongoDB, JWT authentication, Socket.io live streaming, and workout/energy analytics endpoints.
- **`frontend/`**: Vite + React modern web application with Tailwind CSS, Recharts analytics, real-time telemetry display, and workout history.

---

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT Secret
npm start
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. ESP32 Firmware

1. Open `hardware/Rep2Watt_ESP32.ino` in Arduino IDE.
2. Install required libraries:
   - Adafruit GFX Library
   - Adafruit SSD1306
   - ArduinoJson
3. Configure Wi-Fi SSID, Password, and ThingSpeak API keys.
4. Upload to the ESP32 board.

---

## 🔒 Security Note

Never commit `.env` files, production credentials, or private API keys to GitHub. Use `.env.example` as a template for environment configuration.
