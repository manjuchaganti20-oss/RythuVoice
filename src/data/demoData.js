const daysAgoIso = (days) => {
  const d = new Date(Date.now() - days * 86400000);
  return d.toISOString().slice(0, 10);
};

export const DEMO_FARM_PROFILE = {
  uid: 'demo-farmer',
  displayName: 'Ramesh Reddy (Demo)',
  email: 'demo-farmer@rythuvoice.example',
  preferredLanguage: 'te',
  village: 'Mangalagiri',
  district: 'Guntur',
  state: 'Andhra Pradesh',
  farmSizeAcres: 4.5,
  soilType: 'Black Cotton Soil',
  irrigationMethod: 'Drip',
  mainCropsSummary: 'Chilli (Teja), Tomato, Paddy',
  primarySowingDate: daysAgoIso(48),
  voiceAutoPlay: true,
};

export const DEMO_CROPS = [
  {
    id: 'demo_crop_chilli',
    userId: 'demo-farmer',
    cropName: 'Chilli',
    variety: 'Teja (S17)',
    areaAcres: 2.0,
    sowingDate: daysAgoIso(52),
    stage: 'Flowering',
    notes: 'Drip fertigation scheduled weekly; watching for thrips after humid nights.',
  },
  {
    id: 'demo_crop_tomato',
    userId: 'demo-farmer',
    cropName: 'Tomato',
    variety: 'Arka Rakshak',
    areaAcres: 1.5,
    sowingDate: daysAgoIso(36),
    stage: 'Vegetative / Fruit Set',
    notes: 'Bamboo staking completed; mulch applied around raised beds.',
  },
  {
    id: 'demo_crop_paddy',
    userId: 'demo-farmer',
    cropName: 'Paddy',
    variety: 'BPT 5204',
    areaAcres: 1.0,
    sowingDate: daysAgoIso(68),
    stage: 'Panicle Initiation',
    notes: 'Maintaining 2-3 cm standing water in lower bund plot.',
  },
];

export const DEMO_REMINDERS = [
  {
    id: 'demo_rem_1',
    userId: 'demo-farmer',
    title: 'Early morning drip irrigation for Chilli Teja plot',
    category: 'irrigation',
    cropName: 'Chilli',
    dueDate: daysAgoIso(-1),
    completed: false,
    notes: 'Run drip for 45 mins before 8 AM to minimize heat stress.',
  },
  {
    id: 'demo_rem_2',
    userId: 'demo-farmer',
    title: 'Inspect lower Tomato leaves for early blight spots',
    category: 'pest',
    cropName: 'Tomato',
    dueDate: daysAgoIso(-2),
    completed: false,
    notes: 'Check after morning dew dries.',
  },
  {
    id: 'demo_rem_3',
    userId: 'demo-farmer',
    title: 'PM-KISAN Aadhaar e-KYC verification check',
    category: 'other',
    cropName: '',
    dueDate: daysAgoIso(-5),
    completed: false,
    notes: 'Verify status at Rythu Bharosa Kendra.',
  },
];

export const DEMO_EXPENSE_PRESET = {
  id: 'demo_exp_chilli',
  userId: 'demo-farmer',
  cropName: 'Chilli (Teja) — Demo Estimate',
  areaAcres: 2,
  seedCost: 7500,
  fertilizerCost: 14000,
  labourCost: 22000,
  irrigationCost: 5500,
  otherCost: 6000,
  expectedYieldQtl: 22,
  expectedPricePerQtl: 6200,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const DEMO_TELUGU_VOICE_PROMPT =
  'నా మిరప పంటలో ఆకులు ముడుచుకుంటున్నాయి, మరియు వర్షం పడే అవకాశం ఉంది. ఏ జాగ్రత్తలు తీసుకోవాలి?';

export const DEMO_TELUGU_CONVERSATION = {
  conv: {
    id: 'demo_conv_telugu',
    userId: 'demo-farmer',
    title: 'మిరప ఆకు ముడత & వర్షపు జాగ్రత్తలు (Demo)',
    language: 'te',
    lastMessage: 'పూత దశలో ఉన్న మిరపకు నీరు నిలవకుండా చూసుకోండి మరియు గాలి ఎక్కువగా ఉంటే పిచికారీ వాయిదా వేయండి.',
    messageCount: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  messages: [
    {
      id: 'demo_msg_u1',
      role: 'user',
      text: DEMO_TELUGU_VOICE_PROMPT,
      language: 'te',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo_msg_a1',
      role: 'assistant',
      text: 'రమేశ్ గారు, పూత దశలో ఉన్న మిరప ఆకులు ముడుచుకోవడం త్రిప్స్ లేదా నల్లి వల్ల కావచ్చు. వర్షం సూచన ఉన్నప్పుడు పొలంలో నీరు నిలవకుండా కాలువలు శుభ్రం చేయండి, మరియు వర్షం పడే ముందు పురుగుమందు పిచికారీ చేయవద్దు. ఆకుల అడుగు భాగాన్ని పరిశీలించి, తీవ్రత ఎక్కువగా ఉంటే మీ మండల వ్యవసాయ అధికారి (MAO) లేదా KVK సలహాతో తగిన చికిత్స ప్రారంభించండి.',
      language: 'te',
      intent: 'disease',
      createdAt: new Date().toISOString(),
    },
  ],
};
