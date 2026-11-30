const CROP_PROFILES = [
  {
    key: 'tomato',
    match: /tomato|టమాటా|टमाटर/i,
    heatThresholdC: 35,
    coldThresholdC: 10,
    heavyRainMm: 18,
    rainProbPct: 70,
    windThresholdKmh: 22,
    blightHumidityPct: 85,
  },
  {
    key: 'chilli',
    match: /chilli|chili|pepper|మిరప|मिर्च/i,
    heatThresholdC: 37,
    coldThresholdC: 11,
    heavyRainMm: 20,
    rainProbPct: 70,
    windThresholdKmh: 22,
    blightHumidityPct: 85,
  },
  {
    key: 'paddy',
    match: /paddy|rice|వరి|धान/i,
    heatThresholdC: 39,
    coldThresholdC: 12,
    heavyRainMm: 35,
    rainProbPct: 80,
    windThresholdKmh: 28,
    blightHumidityPct: 90,
  },
  {
    key: 'cotton',
    match: /cotton|పత్తి|कपास/i,
    heatThresholdC: 41,
    coldThresholdC: 12,
    heavyRainMm: 25,
    rainProbPct: 70,
    windThresholdKmh: 26,
    blightHumidityPct: 88,
  },
  {
    key: 'wheat',
    match: /wheat|గోధుమ|गेहूं/i,
    heatThresholdC: 34,
    coldThresholdC: 5,
    heavyRainMm: 20,
    rainProbPct: 70,
    windThresholdKmh: 22,
    blightHumidityPct: 86,
  },
  {
    key: 'onion',
    match: /onion|ఉల్లి|प्याज/i,
    heatThresholdC: 38,
    coldThresholdC: 9,
    heavyRainMm: 15,
    rainProbPct: 65,
    windThresholdKmh: 24,
    blightHumidityPct: 84,
  },
  {
    key: 'groundnut',
    match: /groundnut|peanut|వేరుశెనగ|मूंगफली/i,
    heatThresholdC: 38,
    coldThresholdC: 12,
    heavyRainMm: 25,
    rainProbPct: 70,
    windThresholdKmh: 25,
    blightHumidityPct: 88,
  },
  {
    key: 'maize',
    match: /maize|corn|మొక్కజొన్న|मक्का/i,
    heatThresholdC: 37,
    coldThresholdC: 10,
    heavyRainMm: 28,
    rainProbPct: 75,
    windThresholdKmh: 24,
    blightHumidityPct: 88,
  },
  {
    key: 'turmeric',
    match: /turmeric|పసుపు|हल्दी/i,
    heatThresholdC: 39,
    coldThresholdC: 12,
    heavyRainMm: 30,
    rainProbPct: 75,
    windThresholdKmh: 25,
    blightHumidityPct: 88,
  },
  {
    key: 'sugarcane',
    match: /sugarcane|చెరకు|गन्ना/i,
    heatThresholdC: 41,
    coldThresholdC: 8,
    heavyRainMm: 38,
    rainProbPct: 80,
    windThresholdKmh: 28,
    blightHumidityPct: 92,
  },
];

const DEFAULT_PROFILE = {
  key: 'general',
  match: /.*/,
  heatThresholdC: 38,
  coldThresholdC: 8,
  heavyRainMm: 22,
  rainProbPct: 70,
  windThresholdKmh: 22,
  blightHumidityPct: 88,
};

export function getCropWeatherProfile(cropName) {
  return CROP_PROFILES.find((p) => p.match.test(cropName)) ?? DEFAULT_PROFILE;
}

function formatDayLabel(index, dateIso, language) {
  if (index === 0) {
    return language === 'te' ? 'ఈరోజు' : language === 'hi' ? 'आज' : 'Today';
  }
  if (index === 1) {
    return language === 'te' ? 'రేపు' : language === 'hi' ? 'कल' : 'Tomorrow';
  }
  const d = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateIso;
  return d.toLocaleDateString(
    language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN',
    { weekday: 'short', month: 'short', day: 'numeric' }
  );
}

function buildLocalizedCopy(hazard, language, cropLabel, dateLabel, metrics) {
  if (language === 'te') {
    switch (hazard) {
      case 'extreme_heat':
        return {
          title: `${cropLabel}: తీవ్రమైన ఎండ / వేడి హెచ్చరిక (${dateLabel})`,
          reason: `ఉష్ణోగ్రత ${metrics.tempMax}°C వరకు చేరవచ్చు (ఈ పంటకు సురక్షిత పరిమితి ${metrics.threshold}°C). పూత రాలిపోయే మరియు తేమ తగ్గే ప్రమాదం ఉంది.`,
          action: `ఉదయం 8 గంటల లోపు లేదా సాయంత్రం 5 గంటల తర్వాత తేలికపాటి నీరు పెట్టండి. మల్చింగ్ చేయడం వల్ల నేల తేమ నిలుస్తుంది.`,
        };
      case 'heavy_rain':
        return {
          title: `${cropLabel}: భారీ వర్షం / నీటి నిల్వ హెచ్చరిక (${dateLabel})`,
          reason: `${metrics.rainProb}% వర్షం అవకాశం (${metrics.rainMm} mm). పొలంలో నీరు నిలిస్తే వేరు కుళ్ళు మరియు ఆకు మచ్చ వ్యాధులు రావచ్చు.`,
          action: `నీటిపారుదల మరియు పిచికారీ ఆపండి. పొలంలో అదనపు నీరు బయటకు వెళ్లేలా కాలువలు శుభ్రం చేయండి.`,
        };
      case 'thunderstorm':
        return {
          title: `${cropLabel}: ఉరుములు, మెరుపులు & ఈదురుగాలుల హెచ్చరిక (${dateLabel})`,
          reason: `ఉరుములతో కూడిన వర్షం సూచన ఉంది. లేత మొక్కలు వంగిపోవడం లేదా కాయలు రాలడం జరగవచ్చు.`,
          action: `మందుల పిచికారీ వాయిదా వేయండి. తీగ పంటలకు మరియు పొడవైన మొక్కలకు ఊత కర్రలు సరిచూడండి.`,
        };
      case 'high_wind':
        return {
          title: `${cropLabel}: బలమైన గాలుల హెచ్చరిక (${dateLabel})`,
          reason: `గాలి వేగం ${metrics.windKmh} km/h గా ఉంది. ఈ సమయంలో పిచికారీ మందులు వృథా అవుతాయి మరియు పంటకు నష్టం కలగవచ్చు.`,
          action: `గాలి తగ్గే వరకు ఎరువులు లేదా పురుగుమందుల పిచికారీ వాయిదా వేయండి.`,
        };
      case 'cold_stress':
        return {
          title: `${cropLabel}: చలి ఉష్ణోగ్రత హెచ్చరిక (${dateLabel})`,
          reason: `కనిష్ట ఉష్ణోగ్రత ${metrics.tempMin}°C కి పడిపోవచ్చు (పరిమితి ${metrics.threshold}°C). ఎదుగుదల మందగించవచ్చు.`,
          action: `సాయంత్రం వేళ తేలికపాటి నీరు పెట్టడం ద్వారా నేల వెచ్చదనాన్ని కాపాడండి.`,
        };
      case 'high_humidity_blight':
      default:
        return {
          title: `${cropLabel}: అధిక తేమ — తెగుళ్ల హెచ్చరిక (${dateLabel})`,
          reason: `గాలిలో తేమ ${metrics.humidity}% ఉంది. ఆకు మచ్చ మరియు బూజు తెగులు వచ్చే అవకాశం ఎక్కువ.`,
          action: `ఉదయాన్నే ఆకులపై మచ్చలు గమనించండి. నీరు అవసరం మేరకు మాత్రమే పెట్టండి.`,
        };
    }
  }

  if (language === 'hi') {
    switch (hazard) {
      case 'extreme_heat':
        return {
          title: `${cropLabel}: भीषण गर्मी की चेतावनी (${dateLabel})`,
          reason: `तापमान ${metrics.tempMax}°C तक पहुँच सकता है (सुरक्षित सीमा ${metrics.threshold}°C)। फूल झड़ने और नमी की कमी का खतरा है।`,
          action: `सुबह जल्दी या शाम के समय हल्की सिंचाई करें। खेत में पलवार (मल्चिंग) से नमी बचाएं।`,
        };
      case 'heavy_rain':
        return {
          title: `${cropLabel}: भारी बारिश / जलभराव चेतावनी (${dateLabel})`,
          reason: `बारिश की संभावना ${metrics.rainProb}% (${metrics.rainMm} mm) है। जलभराव से जड़ सड़न और फफूंद रोग हो सकते हैं।`,
          action: `सिंचाई और छिड़काव रोक दें। खेत से अतिरिक्त पानी निकालने के लिए नालियां साफ रखें।`,
        };
      case 'thunderstorm':
        return {
          title: `${cropLabel}: आंधी-तूफान और बिजली चेतावनी (${dateLabel})`,
          reason: `गरज के साथ तेज बारिश के आसार हैं, जिससे पौधे गिरने या फसल को नुकसान की संभावना है।`,
          action: `दवा का छिड़काव टाल दें और बेल या ऊँची फसलों को सहारा दें।`,
        };
      case 'high_wind':
        return {
          title: `${cropLabel}: तेज हवा की चेतावनी (${dateLabel})`,
          reason: `हवा की रफ्तार ${metrics.windKmh} km/h है। तेज हवा में छिड़काव असरदार नहीं रहता।`,
          action: `हवा धीमी होने तक कीटनाशक या खाद का छिड़काव न करें।`,
        };
      case 'cold_stress':
        return {
          title: `${cropLabel}: अधिक ठंड की चेतावनी (${dateLabel})`,
          reason: `न्यूनतम तापमान ${metrics.tempMin}°C तक गिर सकता है (सीमा ${metrics.threshold}°C)। बढ़वार प्रभावित हो सकती है।`,
          action: `शाम के समय हल्की सिंचाई करें ताकि मिट्टी का तापमान बना रहे।`,
        };
      case 'high_humidity_blight':
      default:
        return {
          title: `${cropLabel}: अधिक नमी — रोग चेतावनी (${dateLabel})`,
          reason: `हवा में नमी ${metrics.humidity}% है, जिससे झुलसा या फफूंद रोग का खतरा बढ़ जाता है।`,
          action: `सुबह पत्तियों की जांच करें और अतिरिक्त सिंचाई से बचें।`,
        };
    }
  }

  switch (hazard) {
    case 'extreme_heat':
      return {
        title: `${cropLabel}: Extreme Heat Alert (${dateLabel})`,
        reason: `Forecast temperature reaches ${metrics.tempMax}°C (above ${metrics.threshold}°C threshold for ${cropLabel}). Risk of flower drop and moisture stress.`,
        action: `Irrigate early morning or late evening to cool the root zone, and apply organic mulch where possible.`,
      };
    case 'heavy_rain':
      return {
        title: `${cropLabel}: Heavy Rainfall Alert (${dateLabel})`,
        reason: `${metrics.rainProb}% rain probability with ${metrics.rainMm} mm expected. Waterlogging can trigger root rot and leaf blight.`,
        action: `Pause irrigation and spraying, and clear field drainage channels to prevent standing water.`,
      };
    case 'thunderstorm':
      return {
        title: `${cropLabel}: Thunderstorm & Squall Alert (${dateLabel})`,
        reason: `Thunderstorm activity forecast. Strong gusts and downpours may lodge stems or damage tender blooms.`,
        action: `Postpone foliar sprays and check staking/bund outlets before storm arrival.`,
      };
    case 'high_wind':
      return {
        title: `${cropLabel}: Strong Wind Alert (${dateLabel})`,
        reason: `Winds are around ${metrics.windKmh} km/h, causing spray drift and physical stress on foliage.`,
        action: `Delay pesticide or foliar nutrient spraying until wind speeds drop below 15 km/h.`,
      };
    case 'cold_stress':
      return {
        title: `${cropLabel}: Cold Stress Alert (${dateLabel})`,
        reason: `Minimum temperature may drop to ${metrics.tempMin}°C (below ${metrics.threshold}°C safe range).`,
        action: `Apply light evening irrigation to buffer soil temperature overnight.`,
      };
    case 'high_humidity_blight':
    default:
      return {
        title: `${cropLabel}: High Humidity Disease Watch (${dateLabel})`,
        reason: `Relative humidity is ${metrics.humidity}%, creating favorable conditions for fungal leaf spots and blight.`,
        action: `Scout lower leaves early morning and avoid overhead irrigation.`,
      };
  }
}

export function evaluateCropWeatherAlerts(crops, weather, language) {
  if (!weather) return [];

  const targetCrops =
    crops && crops.length > 0
      ? crops.map((c) => ({ id: c.id, cropName: c.cropName }))
      : [
          {
            id: 'general_farm',
            cropName:
              language === 'te' ? 'మీ పొలం' : language === 'hi' ? 'आपका खेत' : 'Your Farm',
          },
        ];

  const alerts = [];
  const forecastDays = (weather.daily || []).slice(0, 3);
  const currentTemp = Math.round(weather.current.temperatureC);
  const currentWind = Math.round(weather.current.windKmh);
  const currentHumidity = Math.round(weather.current.humidityPercent);

  for (const crop of targetCrops) {
    const profile =
      crop.id === 'general_farm' ? DEFAULT_PROFILE : getCropWeatherProfile(crop.cropName);
    const seenHazardsForCrop = new Set();

    const todayIso = forecastDays[0]?.date || new Date().toISOString().slice(0, 10);
    const todayLabel = formatDayLabel(0, todayIso, language);

    if (currentWind >= profile.windThresholdKmh) {
      seenHazardsForCrop.add('high_wind');
      const copy = buildLocalizedCopy('high_wind', language, crop.cropName, todayLabel, {
        windKmh: currentWind,
      });
      alerts.push({
        id: `${crop.id}_high_wind_${todayIso}`,
        cropId: crop.id,
        cropName: crop.cropName,
        hazard: 'high_wind',
        severity: currentWind >= profile.windThresholdKmh + 8 ? 'high' : 'moderate',
        dateIso: todayIso,
        dateLabel: todayLabel,
        title: copy.title,
        reason: copy.reason,
        action: copy.action,
        metricBadge: `${currentWind} km/h`,
        reminderCategory: 'pest',
      });
    }

    if (
      currentHumidity >= profile.blightHumidityPct &&
      currentTemp >= 20 &&
      currentTemp <= 34
    ) {
      seenHazardsForCrop.add('high_humidity_blight');
      const copy = buildLocalizedCopy(
        'high_humidity_blight',
        language,
        crop.cropName,
        todayLabel,
        { humidity: currentHumidity }
      );
      alerts.push({
        id: `${crop.id}_high_humidity_blight_${todayIso}`,
        cropId: crop.id,
        cropName: crop.cropName,
        hazard: 'high_humidity_blight',
        severity: 'moderate',
        dateIso: todayIso,
        dateLabel: todayLabel,
        title: copy.title,
        reason: copy.reason,
        action: copy.action,
        metricBadge: `${currentHumidity}% RH`,
        reminderCategory: 'pest',
      });
    }

    forecastDays.forEach((day, idx) => {
      const dayMax = Math.round(idx === 0 ? Math.max(day.tempMax, currentTemp) : day.tempMax);
      const dayMin = Math.round(day.tempMin);
      const rainMm = Math.round(day.precipitationMm);
      const rainProb = Math.round(day.rainProbability);
      const dayLabel = formatDayLabel(idx, day.date, language);

      if (!seenHazardsForCrop.has('extreme_heat') && dayMax >= profile.heatThresholdC) {
        seenHazardsForCrop.add('extreme_heat');
        const copy = buildLocalizedCopy('extreme_heat', language, crop.cropName, dayLabel, {
          tempMax: dayMax,
          threshold: profile.heatThresholdC,
        });
        alerts.push({
          id: `${crop.id}_extreme_heat_${day.date}`,
          cropId: crop.id,
          cropName: crop.cropName,
          hazard: 'extreme_heat',
          severity: dayMax >= profile.heatThresholdC + 3 ? 'high' : 'moderate',
          dateIso: day.date,
          dateLabel: dayLabel,
          title: copy.title,
          reason: copy.reason,
          action: copy.action,
          metricBadge: `${dayMax}°C`,
          reminderCategory: 'irrigation',
        });
      }

      if (
        !seenHazardsForCrop.has('thunderstorm') &&
        (day.weatherCode >= 95 || (idx === 0 && weather.current.weatherCode >= 95))
      ) {
        seenHazardsForCrop.add('thunderstorm');
        const copy = buildLocalizedCopy('thunderstorm', language, crop.cropName, dayLabel, {});
        alerts.push({
          id: `${crop.id}_thunderstorm_${day.date}`,
          cropId: crop.id,
          cropName: crop.cropName,
          hazard: 'thunderstorm',
          severity: 'high',
          dateIso: day.date,
          dateLabel: dayLabel,
          title: copy.title,
          reason: copy.reason,
          action: copy.action,
          metricBadge: `${rainProb}%`,
          reminderCategory: 'other',
        });
      } else if (
        !seenHazardsForCrop.has('heavy_rain') &&
        (rainMm >= profile.heavyRainMm ||
          rainProb >= profile.rainProbPct ||
          day.weatherCode >= 63 ||
          (day.weatherCode >= 80 && day.weatherCode <= 82))
      ) {
        seenHazardsForCrop.add('heavy_rain');
        const copy = buildLocalizedCopy('heavy_rain', language, crop.cropName, dayLabel, {
          rainMm,
          rainProb,
        });
        alerts.push({
          id: `${crop.id}_heavy_rain_${day.date}`,
          cropId: crop.id,
          cropName: crop.cropName,
          hazard: 'heavy_rain',
          severity:
            rainMm >= profile.heavyRainMm * 1.35 || rainProb >= 85 ? 'high' : 'moderate',
          dateIso: day.date,
          dateLabel: dayLabel,
          title: copy.title,
          reason: copy.reason,
          action: copy.action,
          metricBadge: rainMm > 0 ? `${rainMm} mm · ${rainProb}%` : `${rainProb}%`,
          reminderCategory: 'other',
        });
      }

      if (!seenHazardsForCrop.has('cold_stress') && dayMin <= profile.coldThresholdC) {
        seenHazardsForCrop.add('cold_stress');
        const copy = buildLocalizedCopy('cold_stress', language, crop.cropName, dayLabel, {
          tempMin: dayMin,
          threshold: profile.coldThresholdC,
        });
        alerts.push({
          id: `${crop.id}_cold_stress_${day.date}`,
          cropId: crop.id,
          cropName: crop.cropName,
          hazard: 'cold_stress',
          severity: dayMin <= profile.coldThresholdC - 3 ? 'high' : 'moderate',
          dateIso: day.date,
          dateLabel: dayLabel,
          title: copy.title,
          reason: copy.reason,
          action: copy.action,
          metricBadge: `${dayMin}°C`,
          reminderCategory: 'irrigation',
        });
      }
    });
  }

  return alerts.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'high' ? -1 : 1;
    return a.dateIso.localeCompare(b.dateIso);
  });
}
