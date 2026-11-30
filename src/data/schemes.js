export const VERIFIED_SCHEMES = [
  {
    id: 'pm-kisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    shortName: 'PM-KISAN',
    category: 'income-support',
    level: 'Central',
    officialUrl: 'https://pmkisan.gov.in/',
    officialDomain: 'pmkisan.gov.in',
    deadlineStatus: {
      en: 'Ongoing registration (open year-round); complete e-KYC before each 4-monthly installment cycle.',
      te: 'సంవత్సరం పొడవునా నమోదు అందుబాటులో ఉంటుంది; ప్రతి విడతకు ముందు e-KYC పూర్తి చేయాలి.',
      hi: 'पूरे वर्ष पंजीकरण खुला है; प्रत्येक किस्त से पहले e-KYC पूरा करना आवश्यक है।',
    },
    verifiedSummary: {
      en: 'Central income support scheme providing Rs. 6,000 per year in three equal installments of Rs. 2,000 directly into eligible landholding farmer bank accounts.',
      te: 'అర్హులైన భూమి కలిగిన రైతుల బ్యాంకు ఖాతాలకు సంవత్సరానికి రూ. 6,000 (మూడు విడతలుగా రూ. 2,000 చొప్పున) నేరుగా అందించే కేంద్ర ప్రభుత్వ ఆదాయ మద్దతు పథకం.',
      hi: 'पात्र भूमिधारक किसान परिवारों के बैंक खातों में सीधे तीन किस्तों में प्रति वर्ष 6,000 रुपये (2,000 रुपये प्रति किस्त) की आय सहायता प्रदान करने वाली केंद्रीय योजना।',
    },
    eligibility: {
      en: [
        'Landholding farmer families with cultivable land in their name as per state land records',
        'Valid Aadhaar linked to an active bank account (e-KYC mandatory)',
        'Excludes institutional landholders, income tax payers, and constitutional/senior government post holders',
      ],
      te: [
        'రాష్ట్ర భూ రికార్డుల ప్రకారం సాగు భూమి కలిగిన రైతు కుటుంబాలు',
        'బ్యాంకు ఖాతాతో లింక్ అయిన చెల్లుబాటు అయ్యే ఆధార్ (e-KYC తప్పనిసరి)',
        'ఆదాయపు పన్ను చెల్లింపుదారులు మరియు ప్రభుత్వ ఉన్నతాధికారులు అర్హులు కారు',
      ],
      hi: [
        'राज्य भूमि रिकॉर्ड के अनुसार खेती योग्य भूमि वाले किसान परिवार',
        'सक्रिय बैंक खाते से जुड़ा वैध आधार और अनिवार्य e-KYC',
        'आयकर दाता और उच्च सरकारी पद धारक इस योजना से बाहर हैं',
      ],
    },
    benefits: {
      en: [
        'Rs. 6,000 per year transferred via Direct Benefit Transfer (DBT)',
        'Paid in three four-monthly installments of Rs. 2,000 each',
      ],
      te: [
        'DBT ద్వారా సంవత్సరానికి రూ. 6,000 నేరుగా ఖాతాలో జమ',
        'ప్రతి నాలుగు నెలలకు ఒకసారి రూ. 2,000 చొప్పున మూడు విడతలు',
      ],
      hi: [
        'डीबीटी (DBT) के माध्यम से प्रति वर्ष 6,000 रुपये सीधे खाते में',
        'हर चार महीने में 2,000 रुपये की तीन समान किस्तें',
      ],
    },
    documents: {
      en: ['Aadhaar Card', 'Land ownership records (Pattadar Passbook / Khatauni)', 'Aadhaar-seeded Bank Account', 'Mobile number for OTP e-KYC'],
      te: ['ఆధార్ కార్డు', 'భూమి పట్టాదారు పాస్‌బుక్ / 1-B', 'ఆధార్ లింక్ అయిన బ్యాంకు ఖాతా', 'e-KYC కోసం మొబైల్ నంబర్'],
      hi: ['आधार कार्ड', 'भूमि स्वामित्व दस्तावेज़ (खतौनी / पासबुक)', 'आधार से जुड़ा बैंक खाता', 'e-KYC के लिए मोबाइल नंबर'],
    },
    applicationSteps: {
      en: [
        'Visit pmkisan.gov.in and select "New Farmer Registration" or go to your nearest Common Service Centre (CSC) / Rythu Bharosa Kendra.',
        'Enter Aadhaar number, state, mobile number, and upload land passbook / khatauni details.',
        'Complete mandatory e-KYC via Aadhaar OTP on pmkisan.gov.in or biometric authentication at a CSC.',
        'Verify your Aadhaar seeding with your bank branch and track status under "Know Your Status".',
      ],
      te: [
        'pmkisan.gov.in వెబ్‌సైట్‌లో "New Farmer Registration" ఎంచుకోండి లేదా మీ సమీప CSC / రైతు భరోసా కేంద్రాన్ని సంప్రదించండి.',
        'ఆధార్ నంబర్, రాష్ట్రం, మొబైల్ నంబర్ మరియు భూమి పాస్‌బుక్ వివరాలను నమోదు చేయండి.',
        'pmkisan.gov.in లో OTP ద్వారా లేదా CSC కేంద్రంలో బయోమెట్రిక్ ద్వారా e-KYC పూర్తి చేయండి.',
        'బ్యాంకు ఖాతాకు ఆధార్ లింక్ (NPCI seeding) నిర్ధారించుకొని స్థితిని తనిఖీ చేయండి.',
      ],
      hi: [
        'pmkisan.gov.in पर जाकर "New Farmer Registration" चुनें या नजदीकी CSC / कृषि केंद्र जाएं।',
        'आधार संख्या, राज्य, मोबाइल नंबर और भूमि खतौनी/पासबुक विवरण दर्ज करें।',
        'आधार OTP या CSC बायोमेट्रिक के माध्यम से अनिवार्य e-KYC पूरा करें।',
        'बैंक खाते में आधार सीडिंग की पुष्टि करें और "Know Your Status" से किस्त स्थिति देखें।',
      ],
    },
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    shortName: 'PMFBY Crop Insurance',
    category: 'insurance',
    level: 'Central',
    officialUrl: 'https://pmfby.gov.in/',
    officialDomain: 'pmfby.gov.in',
    deadlineStatus: {
      en: 'Seasonal cutoff dates announced per state/district before Kharif and Rabi sowing closures (check pmfby.gov.in).',
      te: 'ఖరీఫ్ మరియు రబీ సీజన్లకు ముందు రాష్ట్రం/జిల్లా వారీగా చివరి తేదీలు ప్రకటించబడతాయి (pmfby.gov.in లో చూడండి).',
      hi: 'खरीफ और रबी मौसम के लिए राज्य/जिला के अनुसार अलग अंतिम तिथि घोषित की जाती है (pmfby.gov.in पर जांचें)।',
    },
    verifiedSummary: {
      en: 'Government-sponsored crop insurance covering yield losses from non-preventable natural calamities, pests, and post-harvest damage with low farmer premiums.',
      te: 'ప్రకృతి వైపరీత్యాలు, చీడపీడలు మరియు కోత అనంతర నష్టాల నుండి పంటలకు తక్కువ ప్రీమియంతో బీమా రక్షణ కల్పించే కేంద్ర పంట బీమా పథకం.',
      hi: 'प्राकृतिक आपदाओं, कीटों और कटाई के बाद होने वाले नुकसान से फसलों को कम प्रीमियम पर सुरक्षा देने वाली सरकारी फसल बीमा योजना।',
    },
    eligibility: {
      en: [
        'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas',
        'Available for both loanee and non-loanee farmers (voluntary enrollment)',
      ],
      te: [
        'నోటిఫైడ్ ప్రాంతాలలో నోటిఫైడ్ పంటలు పండించే రైతులు మరియు కౌలు రైతులు',
        'పంట రుణం తీసుకున్న వారు మరియు తీసుకోని రైతులు ఇద్దరూ దరఖాస్తు చేసుకోవచ్చు',
      ],
      hi: [
        'अधिसूचित क्षेत्रों में अधिसूचित फसलें उगाने वाले सभी किसान और बटाईदार',
        'ऋणी और गैर-ऋणी दोनों किसानों के लिए स्वैच्छिक रूप से उपलब्ध',
      ],
    },
    benefits: {
      en: [
        'Uniform farmer premium ceiling: 2% for Kharif, 1.5% for Rabi, and 5% for commercial/horticultural crops',
        'Covers prevented sowing, standing crop loss, localized calamities (hailstorm/inundation), and post-harvest losses',
      ],
      te: [
        'రైతు చెల్లించే గరిష్ట ప్రీమియం: ఖరీఫ్‌కు 2%, రబీకి 1.5%, వాణిజ్య పంటలకు 5%',
        'విత్తనాలు వేయలేకపోవడం, పంట నష్టం మరియు అకాల వర్ష నష్టాలకు బీమా కవరేజీ',
      ],
      hi: [
        'किसान के लिए कम प्रीमियम: खरीफ 2%, रबी 1.5%, और बागवानी/वाणिज्यिक फसलें 5%',
        'बुवाई न होने, खड़ी फसल नुकसान और कटाई के बाद के नुकसान का कवर',
      ],
    },
    documents: {
      en: ['Aadhaar Card', 'Land records or tenancy agreement', 'Sowing certificate / crop details', 'Bank passbook'],
      te: ['ఆధార్ కార్డు', 'భూమి పత్రాలు లేదా కౌలు ఒప్పందం', 'విత్తన ధృవీకరణ పత్రం', 'బ్యాంకు పాస్‌బుక్'],
      hi: ['आधार कार्ड', 'भूमि रिकॉर्ड या किरायेदारी प्रमाण', 'बुवाई प्रमाण पत्र', 'बैंक पासबुक'],
    },
    applicationSteps: {
      en: [
        'Check whether your crop and taluka/mandal are notified for the current season on pmfby.gov.in.',
        'Enroll through pmfby.gov.in ("Farmer Corner"), your bank branch (for crop loan accounts), or a CSC center before the notified cutoff date.',
        'Keep your application receipt number safe to report localized crop loss within 72 hours via the Krishi Rakshak helpline (14447) or Crop Insurance App.',
      ],
      te: [
        'pmfby.gov.in లో మీ మండలం మరియు పంట ఈ సీజన్‌లో నోటిఫై చేయబడిందో లేదో చూడండి.',
        'నిర్ణీత గడువులోపు pmfby.gov.in, మీ బ్యాంకు లేదా CSC కేంద్రం ద్వారా బీమా నమోదు చేసుకోండి.',
        'పంట నష్టం జరిగితే 72 గంటల్లో కృషి రక్షక్ హెల్ప్‌లైన్ (14447) లేదా యాప్ ద్వారా తెలియజేయడానికి రసీదు భద్రపరుచుకోండి.',
      ],
      hi: [
        'pmfby.gov.in पर जांचें कि आपका ब्लॉक और फसल वर्तमान मौसम के लिए अधिसूचित है।',
        'अंतिम तिथि से पहले बैंक शाखा, CSC केंद्र या pmfby.gov.in के "Farmer Corner" से नामांकन करें।',
        'फसल नुकसान की स्थिति में 72 घंटे के भीतर कृषि रक्षक हेल्पलाइन (14447) या क्रॉप इंश्योरेंस ऐप पर सूचना देने के लिए रसीद सुरक्षित रखें।',
      ],
    },
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    shortName: 'Kisan Credit Card',
    category: 'credit',
    level: 'Central',
    officialUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    officialDomain: 'myscheme.gov.in',
    deadlineStatus: {
      en: 'Open year-round through Public Sector, Rural Cooperative, and Regional Rural Banks.',
      te: 'సంవత్సరం పొడవునా జాతీయ బ్యాంకులు, గ్రామీణ బ్యాంకులు మరియు సహకార బ్యాంకులలో దరఖాస్తు చేసుకోవచ్చు.',
      hi: 'सरकारी, ग्रामीण और सहकारी बैंकों के माध्यम से पूरे वर्ष आवेदन उपलब्ध है।',
    },
    verifiedSummary: {
      en: 'Timely institutional credit facility for short-term crop cultivation, post-harvest expenses, and allied activities with interest subvention for prompt repayment.',
      te: 'పంట సాగు ఖర్చులు, ఎరువులు, విత్తనాలు మరియు కోత అనంతర అవసరాలకు తక్కువ వడ్డీకి బ్యాంకు రుణం అందించే కిసాన్ క్రెడిట్ కార్డ్ పథకం.',
      hi: 'खेती, बीज-खाद और कटाई के बाद के खर्चों के लिए कम ब्याज दर पर समय पर कृषि ऋण प्रदान करने वाली किसान क्रेडिट कार्ड योजना।',
    },
    eligibility: {
      en: [
        'Individual or joint owner-cultivators, tenant farmers, oral lessees, and sharecroppers',
        'Self Help Groups (SHGs) or Joint Liability Groups (JLGs) of farmers',
      ],
      te: [
        'సొంత భూమి ఉన్న రైతులు, కౌలు రైతులు మరియు భాగస్వామ్య సాగుదారులు',
        'రైతు స్వయం సహాయక సంఘాలు (SHGs) లేదా JLGs',
      ],
      hi: [
        'व्यक्तिगत या संयुक्त भूमि मालिक किसान, बटाईदार और पट्टेदार किसान',
        'किसानों के स्वयं सहायता समूह (SHG) या संयुक्त देयता समूह (JLG)',
      ],
    },
    benefits: {
      en: [
        'Revolving credit limit valid for 5 years based on cropping pattern and acreage',
        'Interest subvention under Modified Interest Subvention Scheme reduces effective rate to 4% per annum on timely repayment (up to Rs. 3 lakh)',
      ],
      te: [
        'పంట విస్తీర్ణం ఆధారంగా 5 సంవత్సరాల వరకు చెల్లుబాటు అయ్యే రివాల్వింగ్ రుణ పరిమితి',
        'సకాలంలో రుణం తిరిగి చెల్లిస్తే రూ. 3 లక్షల వరకు కేవలం 4% వడ్డీ రేటు',
      ],
      hi: [
        'फसल और भूमि के आधार पर 5 वर्षों के लिए रिवॉल्विंग क्रेडिट सीमा',
        'समय पर भुगतान करने पर 3 लाख रुपये तक के ऋण पर प्रभावी ब्याज दर केवल 4% वार्षिक',
      ],
    },
    documents: {
      en: ['Completed bank KCC form', 'Aadhaar / PAN / Voter ID', 'Landholding documents', 'Passport-size photos'],
      te: ['బ్యాంకు KCC దరఖాస్తు ఫారం', 'ఆధార్ / ఓటరు గుర్తింపు కార్డు', 'భూమి పత్రాలు', 'పాస్‌పోర్ట్ సైజ్ ఫోటోలు'],
      hi: ['बैंक केसीसी आवेदन पत्र', 'आधार / पैन / मतदाता पहचान पत्र', 'भूमि दस्तावेज़', 'पासपोर्ट आकार की फोटो'],
    },
    applicationSteps: {
      en: [
        'Visit your nearest bank branch or CSC / JanSamarth portal to request the simplified 1-page KCC application form.',
        'Submit Aadhaar, land record copy, crop details, and passport photos.',
        'Bank verifies land scale-of-finance and issues KCC limit linked to RuPay debit card.',
      ],
      te: [
        'సమీప బ్యాంకు లేదా CSC కేంద్రం నుండి KCC దరఖాస్తు ఫారం తీసుకోండి.',
        'ఆధార్, భూమి పత్రాలు మరియు పంట వివరాలను సమర్పించండి.',
        'బ్యాంకు పరిశీలన తర్వాత RuPay కిసాన్ కార్డుతో రుణ పరిమితి మంజూరు అవుతుంది.',
      ],
      hi: [
        'नजदीकी बैंक शाखा, CSC या जनसमर्थ पोर्टल से सरल KCC आवेदन पत्र प्राप्त करें।',
        'आधार, भूमि रिकॉर्ड और फसल विवरण जमा करें।',
        'बैंक सत्यापन के बाद RuPay किसान कार्ड के साथ क्रेडिट सीमा जारी की जाती है।',
      ],
    },
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card (SHC) Scheme',
    shortName: 'Soil Health Card',
    category: 'soil',
    level: 'Central',
    officialUrl: 'https://soilhealth.dac.gov.in/',
    officialDomain: 'soilhealth.dac.gov.in',
    deadlineStatus: {
      en: 'Continuous soil testing service through District Soil Testing Labs and KVKs.',
      te: 'జిల్లా మట్టి పరీక్ష ప్రయోగశాలలు మరియు KVK ల ద్వారా నిరంతరం అందుబాటులో ఉంటుంది.',
      hi: 'जिला मृदा परीक्षण प्रयोगशालाओं और KVK के माध्यम से वर्ष भर उपलब्ध।',
    },
    verifiedSummary: {
      en: 'Provides farmers with soil nutrient status reports (12 parameters) and crop-wise fertilizer dosage recommendations to improve soil fertility and reduce excess chemical input.',
      te: 'రైతుల పొలంలోని మట్టిని 12 అంశాలపై పరీక్షించి, ఏ ఎరువులు ఎంత మోతాదులో వాడాలో తెలిపే భూసార పరీక్ష కార్డు పథకం.',
      hi: 'किसानों को खेत की मिट्टी की जांच (12 पोषक तत्व) और फसल के अनुसार संतुलित उर्वरक उपयोग की सलाह देने वाली मृदा स्वास्थ्य कार्ड योजना।',
    },
    eligibility: {
      en: ['All farmers across India can have their farm soil tested through state agriculture departments / KVKs'],
      te: ['దేశంలోని రైతులందరూ రాష్ట్ర వ్యవసాయ శాఖ లేదా KVK ద్వారా మట్టి పరీక్ష చేయించుకోవచ్చు'],
      hi: ['भारत के सभी किसान राज्य कृषि विभाग या केवीके (KVK) के माध्यम से मिट्टी की जांच करा सकते हैं'],
    },
    benefits: {
      en: [
        'Tests Nitrogen, Phosphorus, Potassium (NPK), pH, EC, Organic Carbon, and micronutrients',
        'Helps cut unnecessary fertilizer expenditure and prevents soil degradation',
      ],
      te: [
        'నత్రజని, భాస్వరం, పొటాష్ (NPK), pH, సేంద్రియ కర్బనం మరియు సూక్ష్మ పోషకాల పరీక్ష',
        'అనవసరపు ఎరువుల ఖర్చును తగ్గించి భూసారాన్ని కాపాడుతుంది',
      ],
      hi: [
        'नाइट्रोजन, फास्फोरस, पोटाश (NPK), pH, और सूक्ष्म पोषक तत्वों की जांच',
        'अनावश्यक खाद के खर्च को कम करता है और मिट्टी की उर्वरा शक्ति बढ़ाता है',
      ],
    },
    documents: {
      en: ['Aadhaar number', 'Farm survey / land parcel details', 'Soil sample collected with local Agriculture Extension Officer'],
      te: ['ఆధార్ నంబర్', 'పొలం సర్వే నంబర్ వివరాలు', 'వ్యవసాయ విస్తరణ అధికారితో సేకరించిన మట్టి నమూనా'],
      hi: ['आधार संख्या', 'खेत का खसरा/सर्वे नंबर', 'कृषि विस्तार अधिकारी के माध्यम से मिट्टी का नमूना'],
    },
    applicationSteps: {
      en: [
        'Collect soil sample from 6-inch depth across 4-5 spots in your field before sowing.',
        'Hand over the labeled sample with survey number to your Village/Mandal Agriculture Officer or nearest KVK.',
        'Download your Soil Health Card online from soilhealth.dac.gov.in or receive a printed card.',
      ],
      te: [
        'విత్తే ముందు పొలంలో 4-5 చోట్ల 6 అంగుళాల లోతు నుండి మట్టి నమూనా సేకరించండి.',
        'మీ సర్వే నంబర్ వివరాలతో స్థానిక వ్యవసాయ అధికారి లేదా KVK లో అందించండి.',
        'soilhealth.dac.gov.in నుండి లేదా వ్యవసాయ కేంద్రం నుండి భూసార కార్డును పొందండి.',
      ],
      hi: [
        'बुवाई से पहले खेत में 4-5 स्थानों से 6 इंच गहराई की मिट्टी का नमूना इकट्ठा करें।',
        'खसरा/सर्वे नंबर के साथ ग्राम कृषि अधिकारी या KVK में जमा करें।',
        'soilhealth.dac.gov.in से ऑनलाइन मृदा स्वास्थ्य कार्ड डाउनलोड करें या प्रिंट प्राप्त करें।',
      ],
    },
  },
  {
    id: 'enam',
    name: 'National Agriculture Market (e-NAM)',
    shortName: 'e-NAM Digital Mandi',
    category: 'market',
    level: 'Central',
    officialUrl: 'https://www.enam.gov.in/',
    officialDomain: 'enam.gov.in',
    deadlineStatus: {
      en: 'Open registration year-round at e-NAM integrated APMC mandis.',
      te: 'e-NAM అనుసంధాన APMC మార్కెట్లలో సంవత్సరం పొడవునా నమోదు చేసుకోవచ్చు.',
      hi: 'e-NAM से जुड़ी APMC मंडियों में पूरे वर्ष पंजीकरण उपलब्ध है।',
    },
    verifiedSummary: {
      en: 'Pan-India electronic trading portal networking existing APMC mandis to enable transparent price discovery and online payment for agricultural produce.',
      te: 'దేశవ్యాప్తంగా ఉన్న APMC మార్కెట్లను అనుసంధానించి రైతులకు పారదర్శక ధరలు మరియు ఆన్‌లైన్ చెల్లింపులు అందించే జాతీయ డిజిటల్ మార్కెట్ (e-NAM).',
      hi: 'देश भर की APMC मंडियों को जोड़कर किसानों को पारदर्शी मूल्य और सीधे ऑनलाइन भुगतान दिलाने वाला राष्ट्रीय डिजिटल कृषि बाजार (e-NAM)।',
    },
    eligibility: {
      en: ['Farmers bringing notified agricultural commodities to e-NAM integrated APMC mandis'],
      te: ['e-NAM అనుసంధానమైన APMC మార్కెట్లకు పంట తెచ్చే రైతులందరూ అర్హులు'],
      hi: ['e-NAM से जुड़ी APMC मंडियों में उपज लाने वाले सभी किसान पंजीकरण कर सकते हैं'],
    },
    benefits: {
      en: [
        'Transparent e-bidding among registered traders across mandis',
        'Assaying facilities and direct digital bank settlement',
      ],
      te: [
        'రిజిస్టర్డ్ వ్యాపారుల మధ్య పారదర్శక ఈ-వేలం',
        'నాణ్యత పరీక్ష మరియు నేరుగా బ్యాంకు ఖాతాలోకి డబ్బు జమ',
      ],
      hi: [
        'पंजीकृत व्यापारियों के बीच पारदर्शी ई-नीलामी',
        'गुणवत्ता जांच सुविधा और सीधे बैंक खाते में भुगतान',
      ],
    },
    documents: {
      en: ['Aadhaar or Voter ID', 'Bank account details (IFSC & account number)', 'Mobile number for e-NAM registration'],
      te: ['ఆధార్ లేదా ఓటరు ఐడీ', 'బ్యాంకు ఖాతా వివరాలు (IFSC & ఖాతా నంబర్)', 'మొబైల్ నంబర్'],
      hi: ['आधार या मतदाता पहचान पत्र', 'बैंक खाता विवरण (IFSC और खाता संख्या)', 'मोबाइल नंबर'],
    },
    applicationSteps: {
      en: [
        'Register at enam.gov.in ("Registration -> Farmer") or at your local e-NAM APMC mandi gate kiosk.',
        'Provide Aadhaar/ID, mobile number, and bank account IFSC details for direct DBT payment.',
        'Use the e-NAM portal or mobile app to create a lot entry and compare live mandi bids.',
      ],
      te: [
        'enam.gov.in లో లేదా మీ సమీప APMC మార్కెట్ గేట్ వద్ద రైతుగా నమోదు చేసుకోండి.',
        'ఆధార్ మరియు బ్యాంకు ఖాతా IFSC వివరాలను జత చేయండి.',
        'మార్కెట్‌లో పంట నాణ్యత పరీక్ష తర్వాత ఈ-వేలం ధరలను పోల్చి విక్రయించండి.',
      ],
      hi: [
        'enam.gov.in या स्थानीय e-NAM मंडी गेट कियोस्क पर किसान के रूप में पंजीकरण करें।',
        'सीधे भुगतान के लिए आधार और बैंक खाता IFSC विवरण जोड़ें।',
        'लॉट एंट्री बनाकर पारदर्शी ई-नीलामी और मंडी भाव की तुलना करें।',
      ],
    },
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM (Solar Pump & Feeder Solarization)',
    shortName: 'PM-KUSUM Solar',
    category: 'irrigation',
    level: 'Central',
    officialUrl: 'https://pmkusum.mnre.gov.in/',
    officialDomain: 'pmkusum.mnre.gov.in',
    deadlineStatus: {
      en: 'Application windows open periodically by each state renewable energy agency (check pmkusum.mnre.gov.in).',
      te: 'రాష్ట్ర పునరుత్పాదక ఇంధన సంస్థల నోటిఫికేషన్ల ప్రకారం దరఖాస్తులు తెరవబడతాయి (pmkusum.mnre.gov.in లో చూడండి).',
      hi: 'राज्य अक्षय ऊर्जा एजेंसियों की अधिसूचना के अनुसार समय-समय पर आवेदन खुलते हैं (pmkusum.mnre.gov.in जांचें)।',
    },
    verifiedSummary: {
      en: 'Supports farmers to install standalone solar agricultural pumps or solarize grid-connected pumps with government subsidy, reducing daytime irrigation costs.',
      te: 'వ్యవసాయ బోర్లకు సోలార్ పంపుసెట్లను ప్రభుత్వ రాయితీతో ఏర్పాటు చేసుకోవడానికి సహాయం చేసే పీఎం-కుసుమ్ పథకం.',
      hi: 'सिंचाई खर्च कम करने के लिए किसानों को सरकारी सब्सिडी पर सौर कृषि पंप लगाने में मदद करने वाली पीएम-कुसुम योजना।',
    },
    eligibility: {
      en: ['Individual farmers, farmer groups, FPOs, and cooperatives applying via state nodal renewable energy agencies'],
      te: ['రాష్ట్ర పునరుత్పాదక ఇంధన సంస్థ ద్వారా దరఖాస్తు చేసుకునే రైతులు మరియు FPOలు'],
      hi: ['राज्य अक्षय ऊर्जा एजेंसी के माध्यम से आवेदन करने वाले किसान, किसान समूह और FPO'],
    },
    benefits: {
      en: [
        'Central + State subsidy covering up to 60% of benchmark solar pump cost (varies by state/category)',
        'Reliable daytime power for irrigation without diesel expense',
      ],
      te: [
        'సోలార్ పంపు వ్యయంపై కేంద్ర + రాష్ట్ర ప్రభుత్వాల రాయితీ (రాష్ట్రాన్ని బట్టి మారుతుంది)',
        'డీజిల్ ఖర్చు లేకుండా పగటిపూట నమ్మకమైన నీటిపారుదల విద్యుత్',
      ],
      hi: [
        'सौर पंप की लागत पर केंद्र और राज्य सरकार की ओर से सब्सिडी (राज्य के अनुसार)',
        'डीजल के खर्च के बिना दिन के समय सिंचाई के लिए बिजली',
      ],
    },
    documents: {
      en: ['Aadhaar Card', 'Land ownership documents & water source proof', 'Bank passbook', 'State portal application receipt'],
      te: ['ఆధార్ కార్డు', 'భూమి పత్రాలు మరియు నీటి వనరు ఆధారం', 'బ్యాంకు పాస్‌బుక్'],
      hi: ['आधार कार्ड', 'भूमि दस्तावेज़ और जल स्रोत प्रमाण', 'बैंक पासबुक'],
    },
    applicationSteps: {
      en: [
        'Check your State Nodal Agency listing on pmkusum.mnre.gov.in to avoid fake websites.',
        'Submit land records, pump capacity requirement (HP), and Aadhaar on the official state portal.',
        'Pay only the farmer beneficiary share after official sanction letter verification.',
      ],
      te: [
        'pmkusum.mnre.gov.in లో మీ రాష్ట్ర అధికారిక ఏజెన్సీ లింకును సరిచూసుకోండి.',
        'భూమి పత్రాలు, పంపు సామర్థ్యం (HP) వివరాలతో రాష్ట్ర పోర్టల్‌లో దరఖాస్తు చేయండి.',
        'అధికారిక మంజూరు లేఖ వచ్చిన తర్వాత మాత్రమే రైతు వాటా చెల్లించండి.',
      ],
      hi: [
        'नकली वेबसाइट से बचने के लिए pmkusum.mnre.gov.in पर अपने राज्य की आधिकारिक एजेंसी की जांच करें।',
        'आधिकारिक राज्य पोर्टल पर भूमि दस्तावेज़ और पंप क्षमता (HP) विवरण के साथ आवेदन करें।',
        'आधिकारिक स्वीकृति पत्र मिलने के बाद ही किसान हिस्सा राशि जमा करें।',
      ],
    },
  },
];
