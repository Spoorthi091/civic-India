"""Retrieval-based civic assistant (keyword RAG over a verified educational knowledge base) in en/hi/te."""

KB = [
    {
        "k": ["helmet", "two-wheeler", "bike", "motorcycle", "हेलमेट", "दोपहिया", "హెల్మెట్", "బైక్"],
        "en": "Helmet safety: Always wear a BIS-certified, properly strapped helmet on a two-wheeler (both rider and pillion). It reduces the risk of fatal head injuries. Check the Rules page for verified legal provisions.",
        "hi": "हेलमेट सुरक्षा: दोपहिया वाहन चलाते समय चालक और पीछे बैठने वाले दोनों हमेशा सही ढंग से बंधा हेलमेट पहनें। यह गंभीर सिर की चोट से बचाता है।",
        "te": "హెల్మెట్ భద్రత: ద్విచక్ర వాహనంపై ప్రయాణించేటప్పుడు డ్రైవర్ మరియు వెనుక కూర్చున్న వ్యక్తి ఇద్దరూ సరిగ్గా బెల్ట్ కట్టిన హెల్మెట్ ధరించాలి. ఇది తీవ్రమైన తల గాయాల నుండి రక్షిస్తుంది.",
    },
    {
        "k": ["seatbelt", "seat belt", "car", "सीटबेल्ट", "कार", "సీటు బెల్ట్", "కారు"],
        "en": "Seatbelt safety: Always fasten your seatbelt before driving or sitting in a car. Seatbelts prevent passengers from being thrown forward during sudden braking or collisions.",
        "hi": "सीटबेल्ट सुरक्षा: कार चलाते या बैठते समय हमेशा सीटबेल्ट लगाएं। अचानक ब्रेक या दुर्घटना में यह गंभीर चोट से बचाती है।",
        "te": "సీటు బెల్ట్ భద్రత: కారులో ప్రయాణించే ముందు ఎల్లప్పుడూ సీటు బెల్ట్ పెట్టుకోండి. ప్రమాద సమయంలో ఇది ప్రాణాలను కాపాడుతుంది.",
    },
    {
        "k": ["red light", "signal", "traffic", "wrong side", "parking", "सिग्नल", "लाल बत्ती", "पार्किंग", "సిగ్నల్", "రెడ్ లైట్", "పార్కింగ్"],
        "en": "Traffic discipline: Stop behind the stop-line at red lights, never drive on the wrong side, and park only in designated zones so emergency vehicles and pedestrians are never blocked.",
        "hi": "यातायात अनुशासन: लाल बत्ती पर स्टॉप लाइन के पीछे रुकें, गलत दिशा में वाहन न चलाएं और केवल निर्धारित स्थान पर ही पार्क करें।",
        "te": "ట్రాఫిక్ క్రమశిక్షణ: రెడ్ లైట్ వద్ద ఆగండి, రాంగ్ సైడ్‌లో డ్రైవ్ చేయవద్దు, మరియు కేటాయించిన ప్రదేశాలలో మాత్రమే పార్క్ చేయండి.",
    },
    {
        "k": ["river", "lake", "water", "pollution", "नदी", "झील", "पानी", "ప్రదూషణ", "నది", "చెరువు", "నీరు"],
        "en": "Rivers and lakes: Never dump garbage, plastic, chemicals, or puja waste into rivers or lakes. Clean water bodies protect public health and aquatic life.",
        "hi": "नदी और झील: पानी में कचरा, प्लास्टिक, रसायन या पूजा सामग्री न फेंकें। स्वच्छ जल स्रोत जन स्वास्थ्य और पर्यावरण की रक्षा करते हैं।",
        "te": "నదులు మరియు చెరువులు: నీటిలో చెత్త, ప్లాస్టిక్ లేదా వ్యర్థాలు వేయవద్దు. శుభ్రమైన నీరు ప్రజారోగ్యాన్ని కాపాడుతుంది.",
    },
    {
        "k": ["clean", "garbage", "litter", "waste", "dustbin", "सफाई", "कचरा", "कूड़ा", "శుభ్రత", "చెత్త"],
        "en": "Cleanliness: Always use dustbins, segregate wet and dry waste, and report overflowing garbage or civic issues on the Report Issue page.",
        "hi": "स्वच्छता: हमेशा कूड़ेदान का उपयोग करें, गीला और सूखा कचरा अलग रखें, और कचरे की समस्या की शिकायत रिपोर्ट पेज से करें।",
        "te": "శుభ్రత: ఎల్లప్పుడూ చెత్త డబ్బాలను వాడండి, తడి మరియు పొడి చెత్తను వేరు చేయండి, సమస్యలను రిపోర్ట్ పేజీలో తెలియజేయండి.",
    },
    {
        "k": ["property", "damage", "vandal", "bench", "streetlight", "संपत्ति", "नुकसान", "ఆస్తి", "నష్టం"],
        "en": "Public property: Buses, streetlights, parks, signs, and benches belong to every citizen. Protecting public infrastructure keeps communities safe and saves taxpayer money.",
        "hi": "सार्वजनिक संपत्ति: बसें, स्ट्रीटलाइट, पार्क, बोर्ड और बेंच सभी नागरिकों की हैं। इनकी सुरक्षा करना हम सभी का कर्तव्य है।",
        "te": "ప్రజా ఆస్తి: బస్సులు, వీధి దీపాలు, పార్కులు, బెంచీలు అందరివి. ప్రజా ఆస్తులను కాపాడటం ప్రతి పౌరుడి బాధ్యత.",
    },
    {
        "k": ["appeal", "dispute", "notice", "privacy", "facial", "अपील", "शिकायत", "निजता", "అప్పీల్", "గోప్యత"],
        "en": "Privacy & Appeals: CivicGuard AI never uses facial recognition and never issues automatic fines. Every detection is reviewed by a human, and you can dispute any notice in Violation History.",
        "hi": "निजता और अपील: CivicGuard AI फेस रिकग्निशन का उपयोग नहीं करता और अपने आप जुर्माना नहीं लगाता। हर रिकॉर्ड की मानव समीक्षा होती है और आप इतिहास पेज से अपील कर सकते हैं।",
        "te": "గోప్యత & అప్పీల్: CivicGuard AI ఫేషియల్ రికగ్నిషన్ వాడదు మరియు ఆటోమేటిక్ జరిమానాలు విధించదు. ప్రతి గుర్తింపును మనిషి సమీక్షిస్తారు మరియు మీరు హిస్టరీ పేజీలో అప్పీల్ చేయవచ్చు.",
    },
    {
        "k": ["elder", "respect", "behave", "manners", "public", "बुजुर्ग", "व्यवहार", "పెద్దలు", "ప్రవర్తన"],
        "en": "Civic manners: Queue patiently, offer seats to elders, pregnant women, and persons with disabilities, keep noise low in public places, and help others.",
        "hi": "नागरिक व्यवहार: कतार में प्रतीक्षा करें, बुजुर्गों, गर्भवती महिलाओं और दिव्यांगों को सीट दें, और सार्वजनिक स्थानों पर शोर कम रखें।",
        "te": "పౌర మర్యాద: వరుసలో వేచి ఉండండి, పెద్దలు, గర్భిణులు, దివ్యాంగులకు సీటు ఇవ్వండి, బహిరంగ ప్రదేశాల్లో శబ్దం తగ్గించండి.",
    },
]

EMERGENCY = {
    "en": "Emergency helpline: Call 112 (India National Emergency Number) for police, ambulance, or fire. Move to a safe spot first.",
    "hi": "आपातकालीन सहायता: पुलिस, एम्बुलेंस या फायर के लिए 112 पर कॉल करें। पहले सुरक्षित स्थान पर जाएं।",
    "te": "అత్యవసర సహాయం: పోలీసు, అంబులెన్స్ లేదా అగ్నిమాపక సేవల కోసం 112కు కాల్ చేయండి. ముందుగా సురక్షిత ప్రదేశానికి వెళ్ళండి.",
}

DEFAULT = {
    "en": "I can help with road safety (helmets, seatbelts, signals), cleanliness, river protection, public property, privacy safeguards, and appeals. Ask me anything or call 112 in an emergency.",
    "hi": "मैं सड़क सुरक्षा (हेलमेट, सीटबेल्ट, सिग्नल), स्वच्छता, नदी संरक्षण, सार्वजनिक संपत्ति, निजता और अपील में मदद कर सकता हूं। आपात स्थिति में 112 पर कॉल करें।",
    "te": "నేను రోడ్డు భద్రత (హెల్మెట్, సీటు బెల్ట్, సిగ్నల్స్), శుభ్రత, నదుల రక్షణ, ప్రజా ఆస్తి, గోప్యత మరియు అప్పీళ్ల గురించి సహాయం చేయగలను. అత్యవసరంలో 112కు కాల్ చేయండి.",
}


def answer(q, lang="en"):
    lang = lang if lang in ("en", "hi", "te") else "en"
    t = (q or "").lower()
    if any(w in t for w in ("emergency", "accident", "112", "ambulance", "आपात", "दुर्घटना", "అత్యవసర", "ప్రమాద")):
        return EMERGENCY[lang]
    best = max(KB, key=lambda e: sum(w in t for w in e["k"]))
    return best[lang] if any(w in t for w in best["k"]) else DEFAULT[lang]
