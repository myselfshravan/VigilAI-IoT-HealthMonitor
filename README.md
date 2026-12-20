<p align="center">
  <img src="public/beat_icon.png" alt="VigilAI icon: a heart with a pulse line" width="96" />
</p>

<h1 align="center">VigilAI</h1>

<p align="center">
  <b>An ESP32 health monitor that streams live vitals to a real-time dashboard, flags falls the moment they happen, and answers questions about your vitals out loud.</b>
</p>

<p align="center">
  <a href="https://github.com/myselfshravan/VigilAI-IoT-HealthMonitor/actions/workflows/ci.yml"><img src="https://github.com/myselfshravan/VigilAI-IoT-HealthMonitor/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license" /></a>
</p>

Falls kill an estimated 684,000 people a year. They are the second leading cause of unintentional injury death worldwide, with the highest death rates among adults over 60 ([WHO](https://www.who.int/news-room/fact-sheets/detail/falls)). VigilAI is a wearable sensor rig plus a live dashboard, built for elderly and physically challenged people and the people who look after them.

## Try it in 60 seconds, no hardware

```bash
git clone https://github.com/myselfshravan/VigilAI-IoT-HealthMonitor.git
cd VigilAI-IoT-HealthMonitor
npm install
npm run dev
```

Open **http://localhost:8080/?demo**. A built-in simulator drives the whole dashboard: the vital cards tick every second, the chart scrolls, and 15 seconds in a simulated fall trips the red **Fall Detected!** banner. A **DEMO · simulated vitals** badge stays on screen, and demo mode never reads or writes Firebase.

Requires Node.js 22.13+ (CI runs Node 24).

## What it does

- **Live vitals, streamed.** Heart rate, SpO₂, temperature, air pressure, GPS position and 3-axis motion go from the ESP32 to Firebase Realtime Database, and the dashboard shows them the moment they land.
- **Warning and danger bands.** The streaming chart draws warning and danger lines for every metric, so an out-of-range reading stands out at a glance.
- **Instant fall alerts.** When the device flags a fall, a red **Fall Detected!** banner takes over the top of the dashboard.
- **Ask about your vitals, out loud.** On the Voice page you speak a question. Whisper (`whisper-large-v3-turbo`) transcribes it, `openai/gpt-oss-20b` answers with your live readings as context, and Orpheus speaks the answer back. All three run on Groq.
- **Chat assistant.** You can type questions about the same live vitals instead. Each reply shows its response time, and the conversation is saved in your browser.
- **Remote sensor-mode switch.** Tap BPM, Temp, Accel or ECG on the dashboard to change what the device measures, with no reflashing.
- **Firestore backups.** Turn on backups and the recent readings are saved to Cloud Firestore every 1, 5, 10 or 30 minutes.
- **Demo mode.** Add `?demo` to the URL, or build with `VITE_DEMO_MODE=true`, and a deterministic simulator replaces the database. That makes it easy to try the app, record it or deploy a public demo.

## How it works

```mermaid
flowchart LR
  subgraph rig["ESP32 sensor rig"]
    sensors["MAX30100 · BMP180 · ADXL · GPS · ECG"] --> esp["ESP32"]
  end
  esp -->|"readings + fall Alert"| rtdb[("Firebase Realtime Database")]
  rtdb -->|"live updates (onValue)"| app["React dashboard"]
  app -->|"writes STATUS (sensor mode)"| rtdb
  rtdb -->|"STATUS"| esp
  app -.->|"opt-in backups"| fs[("Cloud Firestore")]
  app -->|"question + live vitals"| groq["Groq: Whisper → gpt-oss-20b → Orpheus"]
  groq -->|"spoken answer"| app
  sim["Vitals simulator (?demo)"] -.->|"replaces Firebase in demo mode"| app
```

The device writes its latest reading to the root of the Realtime Database. The dashboard subscribes to that root, keeps a rolling window of readings for the chart, and writes back exactly one field, `STATUS`, to switch the sensor mode.

### Data contract

The JSON at the database root:

```json
{
  "BPM": 72,
  "SPO2": 98,
  "Temp": 36.6,
  "Pressure": 1009.5,
  "Lat": 12.9716,
  "Long": 77.5946,
  "Compass": { "X": 0.1, "Y": 2.1, "Z": 9.7 },
  "Alert": 0,
  "STATUS": "1"
}
```

| Field | Unit | Written by | Meaning | Dashboard bands |
|---|---|---|---|---|
| `BPM` | beats per minute | device | Heart rate (MAX30100) | warning outside 50–120, danger outside 40–150 |
| `SPO2` | % | device | Blood oxygen saturation (MAX30100) | warning below 92, danger below 88 |
| `Temp` | °C | device | Temperature | warning outside 35.5–37.8, danger outside 35–38.5 |
| `Pressure` | hPa | device | Barometric air pressure (BMP180) | warning outside 990–1010, danger outside 985–1015 |
| `Lat`, `Long` | degrees | device | GPS position | |
| `Compass.X`, `.Y`, `.Z` | accelerometer axes | device | Motion (ADXL). A Y value above 3 or below 1 counts as a fall | |
| `Alert` | 0 or 1 | device | `1` means a fall was detected and raises the banner | |
| `STATUS` | `"1"`–`"4"` | dashboard | Sensor mode: `1` BPM, `2` Temp, `3` Accel, `4` ECG | |

Missing fields fall back to defaults, and a real `0` is always shown as `0`.

## Hardware

| Component          | Purpose                          |
|--------------------|----------------------------------|
| ESP32 Dev Board    | Core microcontroller             |
| MAX30100           | Heart rate and SpO₂ monitoring   |
| ECG Sensor         | Cardiac activity monitoring      |
| ADXL Accelerometer | Fall detection (X, Y, Z axes)    |
| BMP180             | Temperature and pressure         |
| GPS Module         | Real-time location tracking      |

## Configure

Copy the example env file:

```bash
cp .env.example .env.local
```

- **`VITE_GROQ_API_KEY`** powers the Chat and Voice pages. Get a key at [console.groq.com](https://console.groq.com/keys). The dashboard and demo mode work without it. Vite compiles every `VITE_` value into the browser bundle, so anyone who loads the app can read this key. Give it a spend limit.
- **`VITE_DEMO_MODE=true`** builds a demo-only app: every visitor gets simulated vitals, and `?demo=0` cannot switch it back to live data.
- **Your own Firebase project:** replace `firebaseConfig` in [`src/components/MockDataProvider.tsx`](src/components/MockDataProvider.tsx) with your project's web config, then have the device write the fields above to the database root.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:8080 |
| `npm test` | Vitest + Testing Library: boots the whole app against a mocked Firebase and covers the live path, demo mode, the Chat request and the fall alert |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

CI runs `npm ci`, `npm test` and `npm run build` on pushes to `main` and on pull requests ([workflow](.github/workflows/ci.yml)).

## Project map

```
src/
├── pages/        Index (dashboard), Chat, Voice, About, Profile
├── components/   MockDataProvider (live or demo data source), StreamingChart,
│                 ChartControls, SensorData, ui/ (shadcn/ui)
├── lib/          vitals-simulator, demo-mode, vitals-context (vitals text for the AI)
└── test/         app-level tests with Firebase mocked
```

Built with React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts, Firebase and Groq.

## Roadmap

- [ ] On-device ML anomaly detection (TensorFlow Lite or Edge Impulse)
- [ ] Fall detection with an ESP32-CAM
- [ ] Wake word ("Help") through an onboard microphone
- [ ] Cough and sneeze detection from audio
- [ ] LLM-written contextual alerts and daily health summaries
- [ ] Predictive analytics and personalized care plans
- [ ] Secure doctor and caregiver portal
- [ ] SMS and email alerts

## References and inspiration

- [Patient Health Monitoring Using IoT and AI (MDPI)](https://www.mdpi.com/2673-4591/66/1/31)
- [IoT for Healthcare Monitoring (Springer)](https://journalofbigdata.springeropen.com/articles/10.1186/s40537-024-01038-w)
- [AI-Enabled IoT Health Systems (ScienceDirect)](https://www.sciencedirect.com/science/article/pii/S0045790621004699)

## Credits

Built by Shravan Revanna ([@myselfshravan](https://github.com/myselfshravan)).

## License

[MIT](LICENSE)

VigilAI is a research project, not a certified medical device.
