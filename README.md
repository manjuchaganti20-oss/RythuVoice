# RythuVoice AI — Advanced Hackathon Edition

Voice-first, multilingual agricultural intelligence platform built strictly in **JavaScript (React.js + Node.js/Express)** for Indian farmers across Telugu, Hindi, and English.

## Key Capabilities

1. **AI Farm Intelligence Agent & Voice AI**: Multilingual speech-to-text, natural-language advice in Telugu/Hindi/English, follow-up suggestions, and text-to-speech playback (`/api/speech/transcribe`, `/api/speech/tts`, `/api/assistant/chat`).
2. **Smart Farm Profile**: Stores preferred language, village/district/state, farm acreage, soil type, irrigation method, main crops, and sowing date in Firebase Firestore + offline browser cache.
3. **AI Crop Planning & Soil Health Advisor**: Recommends seasonal crops with water requirements, possible risks, and AI estimate vs KVK verification disclaimers (`/api/crop-recommendation`, `/api/soil-health/analyze`).
4. **Smart Irrigation Advisor**: Weather-linked 5-day irrigation schedule integrating rainfall probability and manual soil moisture observation (`/api/irrigation/advise`).
5. **AI Crop Doctor & Health History**: Multimodal plant leaf photo inspection without fabricated chemical dosages, plus saved diagnosis history (`/api/crop-doctor/analyze`).
6. **Smart Weather Intelligence**: Live Open-Meteo current weather, 7-day forecast, 5-day Recharts trend chart with condition icons, and crop-specific heat/rain/wind/humidity alerts (`/api/weather`).
7. **Smart Mandi Price Analysis**: Non-fabricated mandi rates via data.gov.in Agmarknet API / web grounding + Recharts market comparison charts (`/api/market-prices`).
8. **Satellite Farm Intelligence**: Interactive Leaflet Esri World Imagery + OpenStreetMap polygon boundary tool with geodesic Acre/Hectare area measurement and explicit imagery delay disclosures.
9. **Government Scheme AI Assistant**: Verified `.gov.in` scheme registry, interactive eligibility questionnaire (`/api/schemes/eligibility`), application steps, and multilingual AI explainer (`/api/schemes/explain`).
10. **Farm Profit & Break-Even Analyzer**: Deterministic cost breakdown, Recharts visualization, What-If sensitivity sliders, and 3 return scenarios labeled *Estimates Only — Not Guaranteed Returns* (`/api/profit/estimate`).
11. **Farmer Community Forum**: Searchable discussions by crop and region with posting, likes, threaded replies, sharing, and moderation reporting (`/api/community`).
12. **My Farm, Reminders & Offline Access**: Recharts crop growth progress bars, task scheduling, PWA Service Worker caching for low-connectivity rural areas, and **Hackathon Demonstration Mode**.

## Technology Stack

- **Frontend**: React 19 (`.jsx`), Vite, Tailwind CSS v4, Recharts, Leaflet, `motion/react`, `lucide-react`
- **Backend**: Node.js & Express (`server.js`), `@google/genai`, Open-Meteo API, Agmarknet API
- **Database & Auth**: Firebase Firestore & Google Authentication

## Environment Variables

Configure keys in your environment (see `.env.example`):

- `GEMINI_API_KEY`: Google Gemini API key for server-side multimodal, voice transcription/TTS, and search-grounded AI endpoints.
- `DATA_GOV_IN_API_KEY` *(optional)*: Direct Agmarknet market price API key.

## Setup & Run Commands

```bash
# Install dependencies
npm install

# Run full-stack development server (Express + Vite middleware on port 3000)
npm run dev

# Build production bundle and run production server
npm run build
npm run start

# Run ESLint check
npm run lint
```

## Main Files Modified / Created

- `server.js`: Pure ESM Node/Express backend serving all REST endpoints and Vite/static frontend.
- `vite.config.js`, `package.json`, `index.html`, `eslint.config.mjs`: JavaScript-only build, PWA, and lint configuration.
- `src/main.jsx`, `src/App.jsx`: Application shell, navigation, Hackathon Demo Mode banner, and routing across 16 views.
- `src/hooks/*.js`, `src/lib/*.js`, `src/data/*.js`, `src/i18n/translations.js`: Pure JS state, Firestore sync, offline caching, crop alert logic, demo dataset, and multilingual dictionary.
- `src/components/*.jsx`: All upgraded and newly added UI modules (`DashboardView.jsx`, `VoiceAssistantView.jsx`, `CropDoctorView.jsx`, `CropSoilAdvisorView.jsx`, `IrrigationAdvisorView.jsx`, `WeatherView.jsx`, `MarketPricesView.jsx`, `SatelliteFarmView.jsx`, `SchemesView.jsx`, `ProfitAnalyzerView.jsx`, `CommunityView.jsx`, `MyFarmView.jsx`, `RemindersView.jsx`, `HistoryView.jsx`, `SettingsView.jsx`, `HackathonDemoModal.jsx`, `WelcomeView.jsx`, etc.).
