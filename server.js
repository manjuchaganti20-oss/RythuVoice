import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { VERIFIED_SCHEMES } from './src/data/schemes.js';

const PORT = Number(process.env.PORT) || 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Sliding-window rate limiter per IP
const rateBuckets = new Map();
function rateLimit(maxPerMin) {
  return (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - 60_000;
    const timestamps = (rateBuckets.get(ip) || []).filter((t) => t > windowStart);
    if (timestamps.length >= maxPerMin) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
      return;
    }
    timestamps.push(now);
    rateBuckets.set(ip, timestamps);
    next();
  };
}

const LANGUAGE_NAME = {
  te: 'Telugu (తెలుగు script)',
  hi: 'Hindi (हिंदी Devanagari script)',
  en: 'Simple Indian English',
};

function sanitizeLanguage(lang) {
  if (lang === 'te' || lang === 'hi' || lang === 'en') return lang;
  return 'en';
}

function wmoWeatherLabel(code) {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code === 45 || code === 48) return 'Foggy';
  if (code >= 51 && code <= 57) return 'Light drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Cloudy';
}

function deterministicWeatherAdvisory(lang, tempC, humidity, windKmh, nextRainProb) {
  if (lang === 'te') {
    if (nextRainProb >= 60) {
      return `రేపు వర్షం పడే అవకాశం (${nextRainProb}%) ఉంది. పొలానికి నీరు పెట్టడం మరియు పురుగుమందు పిచికారీ చేయడం వాయిదా వేయండి.`;
    }
    if (windKmh >= 18) {
      return `గాలి వేగం ఎక్కువగా ఉంది (${Math.round(windKmh)} km/h). పిచికారీ మందులు చల్లడం మానుకోండి.`;
    }
    if (tempC >= 36 && humidity <= 45) {
      return `వేడి ఎక్కువగా (${Math.round(tempC)}°C) మరియు తేమ తక్కువగా ఉంది. ఉదయం లేదా సాయంత్రం సమయంలో నీరు పెట్టడం మంచిది.`;
    }
    return `వాతావరణం సాధారణంగా ఉంది (${Math.round(tempC)}°C, తేమ ${humidity}%). సాధారణ పంట సంరక్షణ పనులు చేసుకోవచ్చు.`;
  }
  if (lang === 'hi') {
    if (nextRainProb >= 60) {
      return `कल बारिश की संभावना (${nextRainProb}%) है। सिंचाई और दवा का छिड़काव अभी टाल दें।`;
    }
    if (windKmh >= 18) {
      return `हवा तेज चल रही है (${Math.round(windKmh)} km/h)। अभी कीटनाशक का छिड़काव न करें।`;
    }
    if (tempC >= 36 && humidity <= 45) {
      return `तापमान अधिक (${Math.round(tempC)}°C) और नमी कम है। सुबह या शाम के समय सिंचाई करें।`;
    }
    return `मौसम सामान्य है (${Math.round(tempC)}°C, नमी ${humidity}%)। नियमित खेती कार्य किए जा सकते हैं।`;
  }
  if (nextRainProb >= 60) {
    return `Rain is likely (${nextRainProb}% probability). Consider postponing irrigation and foliar spraying.`;
  }
  if (windKmh >= 18) {
    return `Winds are brisk (${Math.round(windKmh)} km/h). Avoid spraying pesticides until winds calm down.`;
  }
  if (tempC >= 36 && humidity <= 45) {
    return `High heat (${Math.round(tempC)}°C) and low humidity. Irrigate early morning or evening to reduce evaporation.`;
  }
  return `Conditions are steady (${Math.round(tempC)}°C, ${humidity}% humidity). Suitable for routine field activities.`;
}

function extractGroundingSources(response) {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const seen = new Set();
  const out = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (uri && (uri.startsWith('https://') || uri.startsWith('http://')) && !seen.has(uri)) {
      seen.add(uri);
      out.push({ title: title || uri, uri });
    }
  }
  return out.slice(0, 6);
}

// Seeded community discussions (clearly labeled as Sample Discussion Threads until signed-in community posts are added)
const communityDiscussions = [
  {
    id: 'comm_seed_1',
    authorName: 'Srinivas Rao (Sample)',
    crop: 'Chilli',
    region: 'Guntur, Andhra Pradesh',
    title: 'Managing thrips & leaf curl during humid evenings',
    body: 'Using blue sticky traps (10 per acre) early in the vegetative stage and checking the underside of top leaves twice a week helped spot thrips before severe leaf curling started.',
    likes: 14,
    reports: 0,
    isSample: true,
    createdAt: new Date(Date.now() - 86_400_000 * 3).toISOString(),
    comments: [
      {
        id: 'comm_c_1',
        authorName: 'Lakshmi Devi (Sample)',
        text: 'Confirmed with our local KVK as well — timely field sanitation and avoiding over-irrigation really reduces buildup.',
        createdAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
      },
    ],
  },
  {
    id: 'comm_seed_2',
    authorName: 'Harpreet Singh (Sample)',
    crop: 'Wheat',
    region: 'Karnal, Haryana',
    title: 'Crown root irrigation timing at 21 days',
    body: 'First light irrigation right around 21 days after sowing gave noticeably stronger tillering compared to delaying it by a week.',
    likes: 11,
    reports: 0,
    isSample: true,
    createdAt: new Date(Date.now() - 86_400_000 * 5).toISOString(),
    comments: [],
  },
  {
    id: 'comm_seed_3',
    authorName: 'Anitha Kumari (Sample)',
    crop: 'Tomato',
    region: 'Madanapalle, Andhra Pradesh',
    title: 'Organic mulching saved moisture during 38°C afternoon peaks',
    body: 'Spreading dried paddy straw along raised tomato beds with morning drip runs kept blossom drop much lower.',
    likes: 19,
    reports: 0,
    isSample: true,
    createdAt: new Date(Date.now() - 86_400_000 * 1).toISOString(),
    comments: [],
  },
];

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'rythuvoice-api', runtime: 'node-express-js' });
  });

  // 1. Multilingual Speech-to-Text Transcription
  app.post('/api/speech/transcribe', rateLimit(40), async (req, res) => {
    try {
      const { audioBase64, mimeType, languageHint } = req.body ?? {};
      if (typeof audioBase64 !== 'string' || audioBase64.length < 100 || audioBase64.length > 14_000_000) {
        res.status(400).json({ error: 'Invalid or missing audio recording.' });
        return;
      }
      const allowedAudio = ['audio/webm', 'audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/mp4'];
      const cleanMime = typeof mimeType === 'string' ? mimeType.split(';')[0].trim().toLowerCase() : 'audio/webm';
      if (!allowedAudio.includes(cleanMime)) {
        res.status(400).json({ error: 'Unsupported audio format.' });
        return;
      }

      const lang = sanitizeLanguage(languageHint);
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: audioBase64,
              },
            },
            {
              text: `Transcribe this Indian farmer's spoken audio accurately. Preferred language hint: ${LANGUAGE_NAME[lang]}. The speaker may mix Telugu or Hindi with English agricultural words (like urea, drip, tomato, mandi, PM-KISAN). Transcribe cleanly in the spoken language script. If the audio is silent, noise-only, or unintelligible, respond with exactly: [UNCLEAR]`,
            },
          ],
        },
      });

      const transcript = (response.text || '').trim();
      const unclear = !transcript || transcript === '[UNCLEAR]' || transcript.toUpperCase().includes('[UNCLEAR]');
      res.json({
        transcript: unclear ? '' : transcript,
        unclear,
      });
    } catch (error) {
      console.error('Transcription error:', error);
      const msg = error instanceof Error ? error.message : 'Speech transcription failed.';
      res.status(500).json({ error: msg });
    }
  });

  // 2. Multilingual Text-to-Speech (Telugu, Hindi, English)
  app.post('/api/speech/tts', rateLimit(60), async (req, res) => {
    try {
      const { text, language } = req.body ?? {};
      if (typeof text !== 'string' || text.trim().length === 0 || text.length > 2500) {
        res.status(400).json({ error: 'Text must be between 1 and 2500 characters.' });
        return;
      }
      const lang = sanitizeLanguage(language);
      const cleanText = text.replace(/[*#_`]/g, '').trim();
      const styleMap = {
        te: 'Warm, respectful, calm Indian agricultural guide speaking clearly in natural Telugu',
        hi: 'Warm, respectful, calm Indian agricultural guide speaking clearly in natural Hindi',
        en: 'Warm, respectful, calm Indian agricultural guide speaking clearly in simple Indian English',
      };

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: styleMap[lang],
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Audio synthesis did not return audio data.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (error) {
      console.error('TTS error:', error);
      const msg = error instanceof Error ? error.message : 'Text-to-speech failed.';
      res.status(500).json({ error: msg });
    }
  });

  // 3. AI Farm Intelligence Agent (Multilingual Conversational Assistant + Follow-up Intelligence)
  app.post('/api/assistant/chat', rateLimit(50), async (req, res) => {
    try {
      const { message, language, history, farmContext, imageBase64, imageMimeType } = req.body ?? {};
      const hasImage = typeof imageBase64 === 'string' && imageBase64.length >= 100 && imageBase64.length <= 14_000_000;
      const cleanMessage = typeof message === 'string' ? message.trim() : '';
      if ((!cleanMessage && !hasImage) || cleanMessage.length > 2000) {
        res.status(400).json({ error: 'Message must be between 1 and 2000 characters.' });
        return;
      }
      const allowedImage = ['image/jpeg', 'image/png', 'image/webp'];
      const cleanImgMime =
        typeof imageMimeType === 'string' ? imageMimeType.split(';')[0].trim().toLowerCase() : 'image/jpeg';
      if (hasImage && !allowedImage.includes(cleanImgMime)) {
        res.status(400).json({ error: 'Only JPEG, PNG, or WEBP images are supported.' });
        return;
      }
      const lang = sanitizeLanguage(language);
      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (item) =>
                item &&
                (item.role === 'user' || item.role === 'assistant') &&
                typeof item.text === 'string' &&
                item.text.length > 0 &&
                item.text.length <= 2000
            )
            .slice(-8)
        : [];

      const contextLines = [];
      if (farmContext && typeof farmContext === 'object') {
        if (typeof farmContext.village === 'string' && farmContext.village) {
          contextLines.push(`Farmer location: ${farmContext.village}, ${farmContext.district || ''}, ${farmContext.state || 'India'}`);
        }
        if (typeof farmContext.soilType === 'string' && farmContext.soilType) {
          contextLines.push(`Soil type: ${farmContext.soilType}`);
        }
        if (typeof farmContext.irrigationMethod === 'string' && farmContext.irrigationMethod) {
          contextLines.push(`Irrigation method: ${farmContext.irrigationMethod}`);
        }
        if (Number(farmContext.farmSizeAcres) > 0) {
          contextLines.push(`Farm size: ${farmContext.farmSizeAcres} acres`);
        }
        if (Array.isArray(farmContext.crops) && farmContext.crops.length > 0) {
          contextLines.push(`Farmer's active crops: ${farmContext.crops.slice(0, 8).join(', ')}`);
        }
      }

      const systemInstruction = `You are RythuVoice AI Farm Intelligence Agent — a warm, respectful, evidence-minded agricultural advisor for Indian farmers.
RULES:
1. Always reply in ${LANGUAGE_NAME[lang]} unless the user explicitly asks to switch language.
2. Personalize advice using the Farmer Profile Context when available (soil, irrigation method, crops, district).
3. If critical context (like crop name, growth stage, or local soil condition) is missing for an accurate answer, still give safe initial guidance AND politely ask 1 short clarifying follow-up question at the end.
4. Keep explanations simple, jargon-free, and pleasant to listen to aloud (short sentences, practical steps).
5. Understand code-mixed speech (Telugu + English or Hindi + English farming terms like urea, drip, leaf curl, mandi, PM-KISAN).
6. Never fabricate market prices, weather numbers, scheme deadlines, or unverified chemical pesticide dosages. Use Google Search grounding when asked about live prices, weather alerts, or official government schemes, citing the source/date when found or stating clearly if unavailable.
7. Advise consulting a local Mandal Agricultural Officer (MAO) or Krishi Vigyan Kendra (KVK) for severe crop outbreaks or chemical prescriptions.
${contextLines.length ? `\nFarmer Profile Context:\n${contextLines.join('\n')}` : ''}`;

      const userParts = [];
      if (hasImage) {
        userParts.push({
          inlineData: {
            mimeType: cleanImgMime,
            data: imageBase64,
          },
        });
      }
      userParts.push({
        text: cleanMessage || 'Please examine this crop or soil photograph and share safe agricultural guidance.',
      });

      const contents = [
        ...safeHistory.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.text }],
        })),
        {
          role: 'user',
          parts: userParts,
        },
      ];

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      const reply = (response.text || '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Assistant returned an empty response.' });
        return;
      }

      const lowerMsg = cleanMessage.toLowerCase();
      let intent = 'general';
      if (/price|mandi|rate|market|ధర|మార్కెట్|भाव|मंडी/.test(lowerMsg)) intent = 'market';
      else if (/weather|rain|temp|వర్షం|వాతావరణం|मौसम|बारिश/.test(lowerMsg)) intent = 'weather';
      else if (/scheme|pm-kisan|pmfby|subsidy|పథకం|योजना/.test(lowerMsg)) intent = 'scheme';
      else if (hasImage || /leaf|yellow|spot|pest|disease|ఆకు|పసుపు|పురుగు|रोग|पीले|पत्ते/.test(lowerMsg)) intent = 'disease';
      else if (/water|fertilizer|sow|irrigate|soil|నీరు|ఎరువు|నేల|सिंचाई|खाद|मिट्टी/.test(lowerMsg)) intent = 'farm_care';

      const sources = extractGroundingSources(response);
      res.json({ reply, intent, sources });
    } catch (error) {
      console.error('Assistant chat error:', error);
      const msg = error instanceof Error ? error.message : 'Assistant request failed.';
      res.status(500).json({ error: msg });
    }
  });

  // 4. AI Crop Doctor (Image + Symptoms)
  app.post('/api/crop-doctor/analyze', rateLimit(25), async (req, res) => {
    try {
      const { imageBase64, mimeType, symptomsText, language } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || imageBase64.length < 100 || imageBase64.length > 14_000_000) {
        res.status(400).json({ error: 'Please upload a valid plant photograph.' });
        return;
      }
      const allowedImage = ['image/jpeg', 'image/png', 'image/webp'];
      const cleanMime = typeof mimeType === 'string' ? mimeType.split(';')[0].trim().toLowerCase() : 'image/jpeg';
      if (!allowedImage.includes(cleanMime)) {
        res.status(400).json({ error: 'Only JPEG, PNG, or WEBP plant photos are supported.' });
        return;
      }
      const lang = sanitizeLanguage(language);
      const userNotes = typeof symptomsText === 'string' ? symptomsText.trim().slice(0, 600) : '';

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: imageBase64,
              },
            },
            {
              text: `Analyze this plant/crop photograph carefully as an agricultural extension guide.
Farmer's additional symptom notes: ${userNotes || 'None provided'}
Output ALL fields in ${LANGUAGE_NAME[lang]}.
SAFETY RULES:
- Never claim 100% certainty; express confidence honestly (e.g. Low / Moderate Visual Match / Preliminary Only).
- Never invent unsupported chemical treatment dosages or dangerous pesticide mixtures.
- Give safe preliminary cultural/hygiene steps (removing severely infected leaves, improving airflow/drainage, safe botanical/neem monitoring) and advise verification by a local Agriculture Officer / KVK before applying chemical sprays.
- If the image is blurry or not a plant, say so clearly and ask for a clearer daylight photo.`,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              cropName: { type: Type.STRING },
              possibleIssue: { type: Type.STRING },
              confidenceLevel: { type: Type.STRING },
              observedSymptoms: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              preliminaryGuidance: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              whenToConsultExpert: { type: Type.STRING },
              spokenSummary: { type: Type.STRING },
            },
            required: [
              'cropName',
              'possibleIssue',
              'confidenceLevel',
              'observedSymptoms',
              'preliminaryGuidance',
              'whenToConsultExpert',
              'spokenSummary',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json({
        ...parsed,
        language: lang,
        analyzedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Crop Doctor error:', error);
      const msg = error instanceof Error ? error.message : 'Crop image analysis failed.';
      res.status(500).json({ error: msg });
    }
  });

  // 5. Live Weather Assistant (Open-Meteo API)
  app.get('/api/weather', rateLimit(60), async (req, res) => {
    try {
      const locationQuery = typeof req.query.location === 'string' ? req.query.location.trim().slice(0, 100) : '';
      const latParam = typeof req.query.lat === 'string' ? Number(req.query.lat) : NaN;
      const lonParam = typeof req.query.lon === 'string' ? Number(req.query.lon) : NaN;
      const lang = sanitizeLanguage(req.query.lang);

      let latitude = 16.5062;
      let longitude = 80.648;
      let locationName = 'Vijayawada';
      let region = 'Andhra Pradesh';
      let country = 'India';

      if (Number.isFinite(latParam) && Number.isFinite(lonParam) && latParam >= -90 && latParam <= 90 && lonParam >= -180 && lonParam <= 180) {
        latitude = latParam;
        longitude = lonParam;
        locationName = locationQuery || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
        region = 'GPS Location';
      } else {
        const searchTerm = locationQuery || 'Vijayawada';
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchTerm)}&count=5&language=en&format=json`;
        const geoResp = await fetch(geoUrl);
        if (!geoResp.ok) {
          throw new Error('Weather geocoding service temporarily unavailable.');
        }
        const geoData = await geoResp.json();
        const results = geoData.results || [];
        if (results.length === 0) {
          res.status(404).json({ error: `Could not find location "${searchTerm}". Try a nearby town or district.` });
          return;
        }
        const indiaMatch = results.find((r) => r.country_code === 'IN') || results[0];
        latitude = indiaMatch.latitude;
        longitude = indiaMatch.longitude;
        locationName = indiaMatch.name;
        region = indiaMatch.admin1 || '';
        country = indiaMatch.country || 'India';
      }

      const forecastUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum` +
        `&timezone=auto&forecast_days=7`;

      const weatherResp = await fetch(forecastUrl);
      if (!weatherResp.ok) {
        throw new Error('Weather forecast API failed.');
      }
      const wData = await weatherResp.json();

      const daily = (wData.daily.time || []).map((date, idx) => ({
        date,
        weatherCode: wData.daily.weather_code[idx] ?? 0,
        conditionLabel: wmoWeatherLabel(wData.daily.weather_code[idx] ?? 0),
        tempMax: wData.daily.temperature_2m_max[idx] ?? 0,
        tempMin: wData.daily.temperature_2m_min[idx] ?? 0,
        rainProbability: wData.daily.precipitation_probability_max[idx] ?? 0,
        precipitationMm: wData.daily.precipitation_sum[idx] ?? 0,
      }));

      const tomorrowRainProb = daily[1]?.rainProbability ?? daily[0]?.rainProbability ?? 0;
      const advisory = deterministicWeatherAdvisory(
        lang,
        wData.current.temperature_2m,
        wData.current.relative_humidity_2m,
        wData.current.wind_speed_10m,
        tomorrowRainProb
      );

      res.json({
        locationName,
        region,
        country,
        latitude,
        longitude,
        updatedAt: wData.current.time,
        forecastPeriod: daily.length ? `${daily[0].date} to ${daily[daily.length - 1].date}` : '7 Days',
        source: 'Open-Meteo Live Weather API',
        current: {
          temperatureC: wData.current.temperature_2m,
          feelsLikeC: wData.current.apparent_temperature,
          humidityPercent: wData.current.relative_humidity_2m,
          windKmh: wData.current.wind_speed_10m,
          precipitationMm: wData.current.precipitation,
          weatherCode: wData.current.weather_code,
          conditionLabel: wmoWeatherLabel(wData.current.weather_code),
        },
        daily,
        farmingAdvisory: advisory,
      });
    } catch (error) {
      console.error('Weather API error:', error);
      const msg = error instanceof Error ? error.message : 'Unable to fetch weather data.';
      res.status(500).json({ error: msg });
    }
  });

  // 6. Smart Irrigation Advisor (Weather + Rainfall Forecast + Manual Soil Moisture Input)
  app.post('/api/irrigation/advise', rateLimit(35), async (req, res) => {
    try {
      const {
        cropName,
        soilType,
        growthStage,
        irrigationMethod,
        soilMoistureInput,
        farmSizeAcres,
        weather,
        language,
      } = req.body ?? {};
      const lang = sanitizeLanguage(language);
      const cleanCrop = typeof cropName === 'string' && cropName.trim() ? cropName.trim().slice(0, 80) : 'Tomato';
      const cleanSoil = typeof soilType === 'string' && soilType.trim() ? soilType.trim().slice(0, 80) : 'Loamy Soil';
      const cleanStage = typeof growthStage === 'string' && growthStage.trim() ? growthStage.trim().slice(0, 60) : 'Vegetative';
      const cleanMethod = typeof irrigationMethod === 'string' && irrigationMethod.trim() ? irrigationMethod.trim().slice(0, 60) : 'Drip';
      const cleanMoisture = typeof soilMoistureInput === 'string' && soilMoistureInput.trim() ? soilMoistureInput.trim().slice(0, 60) : 'Moderately moist';
      const cleanAcres = Number(farmSizeAcres) > 0 ? Number(farmSizeAcres) : 2;

      const dailyList = Array.isArray(weather?.daily) ? weather.daily.slice(0, 5) : [];
      const forecastText = dailyList.length > 0
        ? dailyList.map((d) => `${d.date}: max ${Math.round(d.tempMax)}°C, rainProb ${d.rainProbability}%, rain ${d.precipitationMm}mm`).join(' | ')
        : 'Live forecast not provided; give conservative seasonal guidance.';

      const sensorDisclaimer =
        lang === 'te'
          ? 'గమనిక: నేల తేమ వివరాలు మీరు నమోదు చేసిన పరిశీలన ఆధారంగా మాత్రమే లెక్కించబడ్డాయి (లైవ్ సెన్సార్ కనెక్షన్ లేదు).'
          : lang === 'hi'
            ? 'नोट: मिट्टी की नमी आपके द्वारा दर्ज किए गए अनुभव पर आधारित है (कोई लाइव सेंसर जुड़ा नहीं है)।'
            : 'Note: Soil moisture status is based solely on your manual field observation (no live hardware soil sensor is connected).';

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a practical 5-day irrigation schedule and water estimation for an Indian farmer.
Crop: ${cleanCrop} (${cleanStage} stage), Area: ${cleanAcres} acres
Soil Type: ${cleanSoil}
Irrigation Method: ${cleanMethod}
Farmer's Manual Soil Moisture Observation: ${cleanMoisture}
Weather Forecast (Next 5 Days): ${forecastText}

Output ALL fields in ${LANGUAGE_NAME[lang]}.
RULES:
- Never claim to read live sensor soil moisture; respect the manual observation provided.
- If rain probability >= 60% or rainfall >= 10mm on a day, recommend skipping/reducing irrigation on that day.
- Estimate water need honestly as an approximate agricultural range (e.g., mm or liters/acre range based on crop stage & method).`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendationHeadline: { type: Type.STRING },
              estimatedWaterNeed: { type: Type.STRING },
              rainAdjustmentNote: { type: Type.STRING },
              schedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayLabel: { type: Type.STRING },
                    action: { type: Type.STRING },
                    timing: { type: Type.STRING },
                    waterLevel: { type: Type.STRING },
                  },
                  required: ['dayLabel', 'action', 'timing', 'waterLevel'],
                },
              },
              waterSavingTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              spokenSummary: { type: Type.STRING },
            },
            required: [
              'recommendationHeadline',
              'estimatedWaterNeed',
              'rainAdjustmentNote',
              'schedule',
              'waterSavingTips',
              'spokenSummary',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json({
        ...parsed,
        sensorDisclaimer,
        language: lang,
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Irrigation advisor error:', error);
      const msg = error instanceof Error ? error.message : 'Unable to generate irrigation advisory.';
      res.status(500).json({ error: msg });
    }
  });

  // 7. Agricultural Market Prices (data.gov.in Agmarknet API + Google Search Grounding)
  app.get('/api/market-prices', rateLimit(30), async (req, res) => {
    try {
      const crop = typeof req.query.crop === 'string' ? req.query.crop.trim().slice(0, 60) : 'Tomato';
      const state = typeof req.query.state === 'string' ? req.query.state.trim().slice(0, 60) : '';
      const district = typeof req.query.district === 'string' ? req.query.district.trim().slice(0, 60) : '';
      const lang = sanitizeLanguage(req.query.lang);

      const records = [];
      let dataMode = 'web-grounded';
      const checkedAt = new Date().toISOString();

      const dataGovKey = process.env.DATA_GOV_IN_API_KEY;
      if (dataGovKey && dataGovKey.trim() !== '') {
        try {
          const params = new URLSearchParams({
            'api-key': dataGovKey.trim(),
            format: 'json',
            limit: '12',
          });
          if (crop) params.set('filters[commodity]', crop);
          if (state) params.set('filters[state]', state);
          if (district) params.set('filters[district]', district);

          const agResp = await fetch(
            `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?${params.toString()}`
          );
          if (agResp.ok) {
            const agJson = await agResp.json();
            if (Array.isArray(agJson.records) && agJson.records.length > 0) {
              dataMode = 'agmarknet-api';
              for (const r of agJson.records) {
                records.push({
                  commodity: r.commodity || crop,
                  variety: r.variety || 'Standard',
                  market: r.market || district || 'APMC',
                  district: r.district || district || '-',
                  state: r.state || state || '-',
                  arrivalDate: r.arrival_date || 'Latest Agmarknet',
                  minPrice: r.min_price ? Number(r.min_price) : null,
                  maxPrice: r.max_price ? Number(r.max_price) : null,
                  modalPrice: r.modal_price ? Number(r.modal_price) : null,
                  unit: 'Rs/Quintal',
                  sourceName: 'Agmarknet (data.gov.in)',
                  sourceUrl: 'https://agmarknet.gov.in/',
                });
              }
            }
          }
        } catch (err) {
          console.warn('Agmarknet direct API skipped/failed, falling back to search grounding:', err);
        }
      }

      if (records.length > 0) {
        const sortedByModal = [...records].filter((r) => typeof r.modalPrice === 'number').sort((a, b) => b.modalPrice - a.modalPrice);
        const topMarket = sortedByModal[0];
        res.json({
          query: { crop, state, district },
          available: true,
          summary: topMarket
            ? `Found ${records.length} verified Agmarknet records for ${crop}. Highest modal price reported at ${topMarket.market} (₹${topMarket.modalPrice}/Quintal on ${topMarket.arrivalDate}).`
            : `Found ${records.length} verified Agmarknet records for ${crop}.`,
          records,
          sources: [{ title: 'Agmarknet Official Portal', uri: 'https://agmarknet.gov.in/' }],
          dataMode,
          checkedAt,
        });
        return;
      }

      const ai = getAiClient();
      const locationStr = [district, state, 'India'].filter(Boolean).join(', ');
      const prompt = `Search for the latest reported agricultural mandi market prices (Agmarknet / e-NAM / APMC mandi bhav) for "${crop}" in ${locationStr}, and note any recent multi-market price comparison or trend visible in official reports.
Respond in ${LANGUAGE_NAME[lang]}.
CRITICAL ACCURACY RULES:
- ONLY report prices you directly observe in verified search results, stating the exact market name, date of the price report, and unit (Rs/quintal or Rs/kg).
- NEVER invent, guess, or estimate live prices. If no recent verified mandi price is found for that exact district/crop, clearly state that exact live data for today is unavailable and share the latest dated mandi price found nearby (with its exact date), or state that it could not be verified.
- Keep the explanation clear, brief, and farmer-friendly.`;

      const gResp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const summary = (gResp.text || '').trim();
      const sources = extractGroundingSources(gResp);

      res.json({
        query: { crop, state, district },
        available: summary.length > 0,
        summary: summary || 'Market price information is currently unavailable for this query.',
        records: [],
        sources,
        dataMode: 'web-grounded',
        checkedAt,
      });
    } catch (error) {
      console.error('Market prices error:', error);
      const msg = error instanceof Error ? error.message : 'Unable to fetch market prices.';
      res.status(500).json({ error: msg });
    }
  });

  // 8. Government Schemes List, Eligibility Screener & AI Plain-Language Explainer
  app.get('/api/schemes', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

    const filtered = VERIFIED_SCHEMES.filter((s) => {
      if (category && category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.verifiedSummary.en.toLowerCase().includes(q) ||
        s.verifiedSummary.te.toLowerCase().includes(q) ||
        s.verifiedSummary.hi.toLowerCase().includes(q)
      );
    });
    res.json({ schemes: filtered });
  });

  app.post('/api/schemes/eligibility', (req, res) => {
    const {
      hasCultivableLand,
      isTenantOrSharecropper,
      isIncomeTaxPayer,
      needsCropInsurance,
      needsCropLoan,
      needsSolarPump,
      usesApmcMandi,
      language,
    } = req.body ?? {};
    const lang = sanitizeLanguage(language);

    const matched = [];

    if (hasCultivableLand && !isIncomeTaxPayer) {
      matched.push({
        schemeId: 'pm-kisan',
        reason:
          lang === 'te'
            ? 'మీ పేరుమీద సాగు భూమి ఉంది మరియు ఆదాయపు పన్ను చెల్లింపుదారు కారు.'
            : lang === 'hi'
              ? 'आपके नाम कृषि भूमि है और आप आयकर दाता नहीं हैं।'
              : 'Matches cultivable landholding status and non-taxpayer criteria.',
      });
    }
    if ((hasCultivableLand || isTenantOrSharecropper) && needsCropInsurance) {
      matched.push({
        schemeId: 'pmfby',
        reason:
          lang === 'te'
            ? 'రైతులు మరియు కౌలు రైతులు నోటిఫైడ్ పంటలకు బీమా పొందవచ్చు.'
            : lang === 'hi'
              ? 'भूमि मालिक और बटाईदार किसान अधिसूचित फसलों का बीमा करा सकते हैं।'
              : 'Covers both landholders and tenant/sharecropper farmers for notified crops.',
      });
    }
    if ((hasCultivableLand || isTenantOrSharecropper) && needsCropLoan) {
      matched.push({
        schemeId: 'kcc',
        reason:
          lang === 'te'
            ? 'సాగు ఖర్చులకు తక్కువ వడ్డీ కిసాన్ క్రెడిట్ కార్డు రుణానికి అర్హత ఉంది.'
            : lang === 'hi'
              ? 'खेती खर्च के लिए कम ब्याज दर वाले किसान क्रेडिट कार्ड ऋण के लिए उपयुक्त।'
              : 'Eligible for KCC working-capital credit at subsidized interest.',
      });
    }
    if (hasCultivableLand && needsSolarPump) {
      matched.push({
        schemeId: 'pm-kusum',
        reason:
          lang === 'te'
            ? 'భూమి & నీటి వనరు ఉన్న రైతులు రాష్ట్ర పోర్టల్ ద్వారా సోలార్ పంపు సబ్సిడీకి దరఖాస్తు చేయవచ్చు.'
            : lang === 'hi'
              ? 'भूमि और जल स्रोत वाले किसान राज्य एजेंसी के माध्यम से सोलर पंप सब्सिडी के लिए आवेदन कर सकते हैं।'
              : 'Eligible to apply for standalone/solarized irrigation pumps via state nodal agencies.',
      });
    }
    if (usesApmcMandi) {
      matched.push({
        schemeId: 'enam',
        reason:
          lang === 'te'
            ? 'APMC మండీలలో పంట విక్రయానికి e-NAM డిజిటల్ నమోదు ఉపయోగపడుతుంది.'
            : lang === 'hi'
              ? 'APMC मंडियों में उपज बेचने के लिए e-NAM डिजिटल पंजीकरण उपयोगी है।'
              : 'Digital bidding & direct bank settlement available at integrated APMC mandis.',
      });
    }
    matched.push({
      schemeId: 'soil-health-card',
      reason:
        lang === 'te'
          ? 'అన్ని రైతులు KVK లేదా మండల కేంద్రంలో ఉచిత/ప్రభుత్వ మట్టి పరీక్ష చేయించుకోవచ్చు.'
          : lang === 'hi'
            ? 'सभी किसान KVK या जिला लैब से मृदा स्वास्थ्य कार्ड जांच करा सकते हैं।'
            : 'Open to all farmers across India via state agriculture labs & KVKs.',
    });

    const detailed = matched
      .map((m) => {
        const scheme = VERIFIED_SCHEMES.find((s) => s.id === m.schemeId);
        return scheme ? { ...scheme, matchReason: m.reason } : null;
      })
      .filter(Boolean);

    res.json({
      matches: detailed,
      verificationNote:
        lang === 'te'
          ? 'గమనిక: ఇది ప్రాథమిక అర్హత సూచన మాత్రమే. దయచేసి అధికారిక .gov.in పోర్టల్ లేదా మీ సమీప CSC / RBK లో తుది అర్హతను నిర్ధారించుకోండి.'
          : lang === 'hi'
            ? 'नोट: यह प्रारंभिक पात्रता जांच है। कृपया आधिकारिक .gov.in पोर्टल या नजदीकी CSC / कृषि कार्यालय से अंतिम पुष्टि करें।'
            : 'Note: Preliminary eligibility screening only. Confirm final eligibility at the official .gov.in portal or your local CSC / Agriculture Office.',
    });
  });

  app.post('/api/schemes/explain', rateLimit(30), async (req, res) => {
    try {
      const { question, schemeId, language } = req.body ?? {};
      if (typeof question !== 'string' || question.trim().length === 0 || question.length > 1000) {
        res.status(400).json({ error: 'Please enter or speak a question about a scheme.' });
        return;
      }
      const lang = sanitizeLanguage(language);
      const matchedScheme = VERIFIED_SCHEMES.find((s) => s.id === schemeId);

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Farmer Question: ${question.trim()}
${matchedScheme ? `Selected Scheme: ${matchedScheme.name} (Official URL: ${matchedScheme.officialUrl})` : ''}
Reply in ${LANGUAGE_NAME[lang]}.
INSTRUCTIONS:
- Prioritize official Indian government (.gov.in) sources via Google Search.
- Explain eligibility, benefits, required documents, application steps, and any officially verified deadlines in simple, respectful language.
- Never invent subsidies, amounts, or deadlines. If a state-specific rule or deadline varies, explicitly state that and advise verifying at their local Rythu Bharosa Kendra / CSC / Agriculture Office or official .gov.in portal.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const explanation = (response.text || '').trim();
      const sources = extractGroundingSources(response);
      res.json({
        explanation,
        sources,
        verifiedReference: matchedScheme
          ? {
              name: matchedScheme.name,
              officialUrl: matchedScheme.officialUrl,
            }
          : null,
      });
    } catch (error) {
      console.error('Schemes explain error:', error);
      const msg = error instanceof Error ? error.message : 'Unable to explain scheme details.';
      res.status(500).json({ error: msg });
    }
  });

  // 9. AI Crop Recommendation Engine (with Water Requirements & Possible Risks)
  app.post('/api/crop-recommendation', rateLimit(25), async (req, res) => {
    try {
      const { soilType, location, season, waterAvailability, farmSizeAcres, notes, language } = req.body ?? {};
      const lang = sanitizeLanguage(language);
      const cleanSoil = typeof soilType === 'string' ? soilType.trim().slice(0, 80) : 'Loamy Soil';
      const cleanLoc = typeof location === 'string' ? location.trim().slice(0, 120) : 'India';
      const cleanSeason = typeof season === 'string' ? season.trim().slice(0, 40) : 'Kharif';
      const cleanWater = typeof waterAvailability === 'string' ? waterAvailability.trim().slice(0, 80) : 'Moderate irrigation';
      const cleanSize = Number(farmSizeAcres) > 0 ? Number(farmSizeAcres) : 2;
      const cleanNotes = typeof notes === 'string' ? notes.trim().slice(0, 400) : '';

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Recommend 3 practical, region-appropriate crops for an Indian farmer based on these conditions:
- Location: ${cleanLoc}
- Soil Type: ${cleanSoil}
- Season: ${cleanSeason}
- Water Availability: ${cleanWater}
- Farm Area: ${cleanSize} acres
- Additional Farmer Notes: ${cleanNotes || 'None'}

Output ALL text in ${LANGUAGE_NAME[lang]}.
Be realistic and practical for Indian smallholder farming. Explain clearly why each crop fits, ideal growing conditions (temperature, rainfall/soil pH), expected duration in days, water requirements, possible weather/pest/market risks, and 2-3 safe starter tips. Distinguish AI suitability estimates from verified local KVK guidance and never guarantee financial profit.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cropName: { type: Type.STRING },
                    suitabilityNote: { type: Type.STRING },
                    idealConditions: { type: Type.STRING },
                    expectedDurationDays: { type: Type.INTEGER },
                    waterRequirements: { type: Type.STRING },
                    possibleRisks: { type: Type.STRING },
                    careTips: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    'cropName',
                    'suitabilityNote',
                    'idealConditions',
                    'expectedDurationDays',
                    'waterRequirements',
                    'possibleRisks',
                    'careTips',
                  ],
                },
              },
            },
            required: ['summary', 'recommendations'],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json({
        ...parsed,
        isEstimate: true,
        guidanceNotice:
          lang === 'te'
            ? 'AI అంచనా సూచనలు మాత్రమే — తుది విత్తన రకం & ఎరువుల కోసం మీ సమీప KVK / వ్యవసాయ అధికారి ధృవీకరణ తీసుకోండి.'
            : lang === 'hi'
              ? 'यह AI आधारित अनुमानित सुझाव हैं — बीज किस्म और खाद की पुष्टि अपने नजदीकी KVK या कृषि अधिकारी से करें।'
              : 'AI-estimated suitability recommendations — confirm final variety selection and inputs with your local KVK or Agricultural Extension Officer.',
        language: lang,
      });
    } catch (error) {
      console.error('Crop recommendation error:', error);
      const msg = error instanceof Error ? error.message : 'Unable to generate crop recommendations.';
      res.status(500).json({ error: msg });
    }
  });

  // 10. AI Soil Health Assistant
  app.post('/api/soil-health/analyze', rateLimit(25), async (req, res) => {
    try {
      const {
        soilType,
        cropName,
        ph,
        nitrogen,
        phosphorus,
        potassium,
        organicCarbon,
        reportNotes,
        imageBase64,
        imageMimeType,
        language,
      } = req.body ?? {};
      const lang = sanitizeLanguage(language);
      const hasImage = typeof imageBase64 === 'string' && imageBase64.length >= 100 && imageBase64.length <= 14_000_000;
      const allowedImage = ['image/jpeg', 'image/png', 'image/webp'];
      const cleanMime =
        typeof imageMimeType === 'string' ? imageMimeType.split(';')[0].trim().toLowerCase() : 'image/jpeg';
      if (hasImage && !allowedImage.includes(cleanMime)) {
        res.status(400).json({ error: 'Only JPEG, PNG, or WEBP soil report images are supported.' });
        return;
      }

      const parts = [];
      if (hasImage) {
        parts.push({
          inlineData: { mimeType: cleanMime, data: imageBase64 },
        });
      }
      parts.push({
        text: `Analyze soil health for an Indian farmer and provide practical, safe improvement guidance.
- Soil Type: ${typeof soilType === 'string' ? soilType.slice(0, 80) : 'Not specified'}
- Planned/Current Crop: ${typeof cropName === 'string' && cropName ? cropName.slice(0, 80) : 'General seasonal crops'}
- Soil pH: ${ph ? String(ph).slice(0, 20) : 'Not provided'}
- Nitrogen (N): ${nitrogen ? String(nitrogen).slice(0, 40) : 'Not provided'}
- Phosphorus (P): ${phosphorus ? String(phosphorus).slice(0, 40) : 'Not provided'}
- Potassium (K): ${potassium ? String(potassium).slice(0, 40) : 'Not provided'}
- Organic Carbon: ${organicCarbon ? String(organicCarbon).slice(0, 40) : 'Not provided'}
- Notes / Soil Health Card Details: ${typeof reportNotes === 'string' ? reportNotes.slice(0, 600) : 'None'}

Output ALL text in ${LANGUAGE_NAME[lang]}.
SAFETY RULES:
- Base observations strictly on the provided values or readable soil health card photo. If a value is missing, recommend getting a Soil Health Card test at the nearest Krishi Vigyan Kendra (KVK) or Mandal Soil Testing Lab.
- Emphasize organic matter (FYM, vermicompost, green manure), biofertilizers, drainage, and safe soil practices; never invent risky chemical dosages without lab verification.`,
      });

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              soilSummary: { type: Type.STRING },
              nutrientObservations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              improvementSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suitableCrops: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              spokenSummary: { type: Type.STRING },
            },
            required: [
              'soilSummary',
              'nutrientObservations',
              'improvementSteps',
              'suitableCrops',
              'spokenSummary',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json({ ...parsed, language: lang });
    } catch (error) {
      console.error('Soil health error:', error);
      const msg = error instanceof Error ? error.message : 'Unable to analyze soil health.';
      res.status(500).json({ error: msg });
    }
  });

  // 11. Farm Profit Estimate Endpoint (Deterministic Break-Even & Scenario Calculator — Estimates Only)
  app.post('/api/profit/estimate', (req, res) => {
    const body = req.body ?? {};
    const toPosNum = (v) => Math.max(0, Number(v) || 0);
    const areaAcres = Math.max(0.1, toPosNum(body.areaAcres) || 1);
    const seedCost = toPosNum(body.seedCost);
    const fertilizerCost = toPosNum(body.fertilizerCost);
    const labourCost = toPosNum(body.labourCost);
    const irrigationCost = toPosNum(body.irrigationCost);
    const otherCost = toPosNum(body.otherCost);
    const expectedYieldQtl = toPosNum(body.expectedYieldQtl);
    const expectedPricePerQtl = toPosNum(body.expectedPricePerQtl);

    const totalCost = seedCost + fertilizerCost + labourCost + irrigationCost + otherCost;
    const baseRevenue = expectedYieldQtl * expectedPricePerQtl;
    const baseProfit = baseRevenue - totalCost;
    const breakEvenPricePerQtl = expectedYieldQtl > 0 ? totalCost / expectedYieldQtl : null;
    const breakEvenYieldQtl = expectedPricePerQtl > 0 ? totalCost / expectedPricePerQtl : null;

    res.json({
      isEstimate: true,
      disclaimer: 'Estimates only based on your entered cost and yield assumptions — not guaranteed returns.',
      areaAcres,
      totalCost,
      costPerAcre: Math.round(totalCost / areaAcres),
      breakEvenPricePerQtl: breakEvenPricePerQtl !== null ? Math.round(breakEvenPricePerQtl) : null,
      breakEvenYieldQtl: breakEvenYieldQtl !== null ? Number(breakEvenYieldQtl.toFixed(1)) : null,
      scenarios: {
        conservative: {
          revenue: Math.round(baseRevenue * 0.8),
          profit: Math.round(baseRevenue * 0.8 - totalCost),
        },
        expected: {
          revenue: Math.round(baseRevenue),
          profit: Math.round(baseProfit),
        },
        optimistic: {
          revenue: Math.round(baseRevenue * 1.15),
          profit: Math.round(baseRevenue * 1.15 - totalCost),
        },
      },
    });
  });

  // 12. Farmer Community Discussion API (Seeded + Session Support alongside Firestore)
  app.get('/api/community', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const crop = typeof req.query.crop === 'string' ? req.query.crop.trim().toLowerCase() : '';
    const region = typeof req.query.region === 'string' ? req.query.region.trim().toLowerCase() : '';

    const filtered = communityDiscussions.filter((post) => {
      if (crop && crop !== 'all' && !post.crop.toLowerCase().includes(crop)) return false;
      if (region && !post.region.toLowerCase().includes(region)) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.crop.toLowerCase().includes(q) ||
        post.region.toLowerCase().includes(q)
      );
    });

    res.json({ posts: filtered });
  });

  app.post('/api/community', rateLimit(30), (req, res) => {
    const { authorName, crop, region, title, body } = req.body ?? {};
    if (typeof title !== 'string' || !title.trim() || typeof body !== 'string' || !body.trim()) {
      res.status(400).json({ error: 'Title and message are required.' });
      return;
    }
    const post = {
      id: `comm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      authorName: (typeof authorName === 'string' && authorName.trim() ? authorName.trim() : 'Farmer').slice(0, 80),
      crop: (typeof crop === 'string' && crop.trim() ? crop.trim() : 'General').slice(0, 80),
      region: (typeof region === 'string' && region.trim() ? region.trim() : 'India').slice(0, 100),
      title: title.trim().slice(0, 160),
      body: body.trim().slice(0, 2000),
      likes: 0,
      reports: 0,
      isSample: false,
      createdAt: new Date().toISOString(),
      comments: [],
    };
    communityDiscussions.unshift(post);
    res.status(201).json({ post });
  });

  app.post('/api/community/:id/like', (req, res) => {
    const post = communityDiscussions.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    post.likes += 1;
    res.json({ post });
  });

  app.post('/api/community/:id/comments', rateLimit(40), (req, res) => {
    const post = communityDiscussions.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    const { authorName, text } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Comment text is required.' });
      return;
    }
    const comment = {
      id: `comm_c_${Date.now()}`,
      authorName: (typeof authorName === 'string' && authorName.trim() ? authorName.trim() : 'Farmer').slice(0, 80),
      text: text.trim().slice(0, 1000),
      createdAt: new Date().toISOString(),
    };
    post.comments.push(comment);
    res.status(201).json({ comment, post });
  });

  app.post('/api/community/:id/report', (req, res) => {
    const post = communityDiscussions.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    post.reports += 1;
    res.json({ reported: true, postId: post.id });
  });

  // Vite middleware (dev) or static dist serving (prod)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RythuVoice server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RythuVoice server:', err);
  process.exit(1);
});
