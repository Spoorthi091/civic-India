
"""
CivicGuard AI - Multilingual Civic Knowledge Assistant
Supports English, Hindi and Telugu.
No external AI API required.
"""

LANGUAGES = ("en", "hi", "te")

GREETINGS = {
    "en": "Hello! Welcome to CivicGuard AI. I can help you understand road safety, traffic rules, environmental protection, civic responsibilities, penalties and emergency support. What would you like to know?",
    "hi": "नमस्ते! CivicGuard AI में आपका स्वागत है। मैं सड़क सुरक्षा, यातायात नियमों, पर्यावरण संरक्षण, नागरिक जिम्मेदारियों और आपातकालीन सहायता के बारे में जानकारी दे सकता हूँ। आप क्या जानना चाहेंगे?",
    "te": "నమస్కారం! CivicGuard AIకి స్వాగతం. రహదారి భద్రత, ట్రాఫిక్ నియమాలు, పర్యావరణ పరిరక్షణ, పౌర బాధ్యతలు మరియు అత్యవసర సహాయం గురించి నేను వివరించగలను. మీకు ఏమి తెలుసుకోవాలి?"
}

EMERGENCY = {
    "en": "If someone is in immediate danger, call India's emergency helpline 112. For a medical emergency, seek ambulance assistance. Move to a safe place if possible and provide your exact location to emergency responders.",
    "hi": "यदि कोई तत्काल खतरे में है, तो भारत की आपातकालीन हेल्पलाइन 112 पर कॉल करें। चिकित्सा आपातकाल में एम्बुलेंस की सहायता लें। संभव हो तो सुरक्षित स्थान पर जाएँ और सहायता कर्मियों को अपना सही स्थान बताएँ।",
    "te": "ఎవరైనా తక్షణ ప్రమాదంలో ఉంటే భారతదేశ అత్యవసర హెల్ప్‌లైన్ 112కు కాల్ చేయండి. వైద్య అత్యవసర పరిస్థితిలో అంబులెన్స్ సహాయం పొందండి. సాధ్యమైతే సురక్షిత ప్రదేశానికి వెళ్లి మీ ఖచ్చితమైన స్థానాన్ని సహాయక సిబ్బందికి తెలియజేయండి."
}

DEFAULT = {
    "en": "I can help with road safety, traffic rules, environmental protection, public cleanliness, public property, penalties and appeals. Please ask a little more specifically. For example: 'Explain road safety' or 'How can we prevent water pollution?'",
    "hi": "मैं सड़क सुरक्षा, यातायात नियमों, पर्यावरण संरक्षण, स्वच्छता, सार्वजनिक संपत्ति, जुर्माने और अपील के बारे में जानकारी दे सकता हूँ। कृपया थोड़ा स्पष्ट प्रश्न पूछें।",
    "te": "నేను రహదారి భద్రత, ట్రాఫిక్ నియమాలు, పర్యావరణ పరిరక్షణ, పరిశుభ్రత, ప్రజా ఆస్తి, జరిమానాలు మరియు అప్పీళ్ల గురించి వివరించగలను. దయచేసి మీ ప్రశ్నను కొంచెం స్పష్టంగా అడగండి."
}

TOPICS = [
    {
        "name": "road",
        "keywords": [
            "road safety", "road rules", "road accident", "safe driving",
            "driving safety", "traffic safety", "speeding", "speed limit",
            "helmet", "two wheeler", "two-wheeler", "bike safety",
            "seatbelt", "seat belt", "drunk driving", "mobile while driving",
            "red light", "traffic signal", "wrong side", "rash driving",
            "హెల్మెట్", "రోడ్డు భద్రత", "రహదారి భద్రత", "ట్రాఫిక్",
            "సీట్ బెల్ట్", "వేగంగా", "సిగ్నల్",
            "सड़क सुरक्षा", "यातायात", "हेलमेट", "सीट बेल्ट",
            "लाल बत्ती", "तेज गति", "गलत दिशा"
        ],
        "en": "Road safety means using roads responsibly and preventing accidents. Always wear a certified helmet on two-wheelers, use a seat belt in cars, follow traffic signals and speed limits, avoid mobile phone use while driving, never drive under the influence of alcohol, and give way to emergency vehicles. Pedestrians should use footpaths and designated crossings.",
        "hi": "सड़क सुरक्षा का अर्थ है जिम्मेदारी से सड़क का उपयोग करना और दुर्घटनाओं को रोकना। दोपहिया वाहन पर प्रमाणित हेलमेट पहनें, कार में सीट बेल्ट लगाएँ, ट्रैफिक सिग्नल और गति सीमा का पालन करें, वाहन चलाते समय मोबाइल का उपयोग न करें और शराब पीकर गाड़ी न चलाएँ। पैदल यात्री फुटपाथ और निर्धारित क्रॉसिंग का उपयोग करें।",
        "te": "రహదారి భద్రత అంటే బాధ్యతగా రోడ్లను ఉపయోగించడం మరియు ప్రమాదాలను నివారించడం. ద్విచక్ర వాహనంపై నాణ్యమైన హెల్మెట్ ధరించండి, కారులో సీట్ బెల్ట్ పెట్టుకోండి, ట్రాఫిక్ సిగ్నల్స్ మరియు వేగ పరిమితులను పాటించండి, డ్రైవింగ్ సమయంలో మొబైల్ వాడకండి, మద్యం సేవించి వాహనం నడపకండి. పాదచారులు ఫుట్‌పాత్‌లు మరియు నిర్ణీత క్రాసింగ్‌లను ఉపయోగించాలి."
    },
    {
        "name": "environment",
        "keywords": [
            "environment", "environmental protection", "pollution",
            "air pollution", "water pollution", "river pollution",
            "water conservation", "save water", "plastic pollution",
            "plastic waste", "climate change", "plant trees",
            "ప్రకృతి", "పర్యావరణం", "కాలుష్యం", "నీటి కాలుష్యం",
            "గాలి కాలుష్యం", "నీటిని ఆదా", "ప్లాస్టిక్",
            "पर्यावरण", "प्रदूषण", "जल प्रदूषण", "वायु प्रदूषण",
            "पानी बचाओ", "प्लास्टिक"
        ],
        "en": "Environmental protection means keeping air, water and land clean. Avoid dumping waste into rivers and lakes, reduce single-use plastics, segregate household waste, conserve water, plant trees and use public transport when possible. Report illegal dumping or pollution to the relevant local authorities.",
        "hi": "पर्यावरण संरक्षण का अर्थ है हवा, पानी और भूमि को स्वच्छ रखना। नदियों और झीलों में कचरा न डालें, एक बार उपयोग होने वाले प्लास्टिक को कम करें, घरेलू कचरे को अलग-अलग रखें, पानी बचाएँ और पेड़ लगाएँ। प्रदूषण या अवैध कचरा फेंकने की सूचना संबंधित स्थानीय अधिकारियों को दें।",
        "te": "పర్యావరణ పరిరక్షణ అంటే గాలి, నీరు మరియు భూమిని శుభ్రంగా ఉంచడం. నదులు మరియు చెరువుల్లో చెత్త వేయకండి, ఒక్కసారి ఉపయోగించే ప్లాస్టిక్‌ను తగ్గించండి, ఇంటి చెత్తను వేరు చేయండి, నీటిని ఆదా చేయండి మరియు మొక్కలు నాటండి. కాలుష్యం లేదా అక్రమంగా చెత్త వేయడాన్ని సంబంధిత అధికారులకు తెలియజేయండి."
    },
    {
        "name": "cleanliness",
        "keywords": [
            "cleanliness", "garbage", "litter", "waste management",
            "dustbin", "waste disposal", "swachh", "sanitation",
            "చెత్త", "పరిశుభ్రత", "శుభ్రత", "చెత్త నిర్వహణ",
            "कचरा", "स्वच्छता", "कूड़ा", "सफाई"
        ],
        "en": "Public cleanliness is everyone's responsibility. Use public dustbins, separate wet and dry waste, avoid littering, do not burn garbage in open spaces and keep drains clear. Follow your municipality's waste collection and recycling guidelines.",
        "hi": "सार्वजनिक स्वच्छता सभी की जिम्मेदारी है। कूड़ेदान का उपयोग करें, गीले और सूखे कचरे को अलग रखें, कूड़ा इधर-उधर न फेंकें और खुले स्थानों पर कचरा न जलाएँ। नगर निगम के कचरा संग्रह और पुनर्चक्रण नियमों का पालन करें।",
        "te": "ప్రజా పరిశుభ్రత ప్రతి ఒక్కరి బాధ్యత. చెత్తను చెత్తబుట్టలో వేయండి, తడి మరియు పొడి చెత్తను వేరు చేయండి, ఎక్కడపడితే అక్కడ చెత్త వేయకండి మరియు బహిరంగ ప్రదేశాల్లో చెత్తను కాల్చకండి. స్థానిక మున్సిపాలిటీ చెత్త సేకరణ నియమాలను పాటించండి."
    },
    {
        "name": "public_property",
        "keywords": [
            "public property", "vandalism", "damage public property",
            "government property", "public assets", "graffiti",
            "ప్రజా ఆస్తి", "ప్రభుత్వ ఆస్తి", "ఆస్తి నష్టం",
            "सार्वजनिक संपत्ति", "सरकारी संपत्ति", "तोड़फोड़"
        ],
        "en": "Public property includes roads, buses, parks, streetlights, public buildings and other shared facilities. Damaging or defacing these facilities can create safety problems and may lead to legal action. Report damage to the responsible local authority.",
        "hi": "सार्वजनिक संपत्ति में सड़कें, बसें, पार्क, स्ट्रीट लाइट और सरकारी भवन शामिल हैं। इन्हें नुकसान पहुँचाने से सुरक्षा संबंधी समस्याएँ हो सकती हैं और कानूनी कार्रवाई भी हो सकती है। नुकसान की सूचना संबंधित अधिकारियों को दें।",
        "te": "ప్రజా ఆస్తుల్లో రోడ్లు, బస్సులు, పార్కులు, వీధి దీపాలు మరియు ప్రభుత్వ భవనాలు ఉంటాయి. వీటిని ధ్వంసం చేయడం వల్ల భద్రతా సమస్యలు ఏర్పడవచ్చు మరియు చట్టపరమైన చర్యలు తీసుకోవచ్చు. నష్టాన్ని సంబంధిత అధికారులకు తెలియజేయండి."
    },
    {
        "name": "appeals",
        "keywords": [
            "appeal", "appeals", "challenge challan", "dispute challan",
            "wrong challan", "traffic fine dispute", "complaint",
            "privacy", "personal data", "data protection",
            "అప్పీల్", "ఫిర్యాదు", "చలాన్", "గోప్యత",
            "अपील", "शिकायत", "गलत चालान", "गोपनीयता"
        ],
        "en": "If you believe a traffic challan or civic notice is incorrect, check the notice details and use the official government or issuing authority's grievance or appeal process. Keep supporting evidence such as photographs or documents. Never share passwords, OTPs or sensitive personal information with unknown people.",
        "hi": "यदि आपको लगता है कि ट्रैफिक चालान या नागरिक नोटिस गलत है, तो उसकी जानकारी जाँचें और संबंधित सरकारी विभाग की आधिकारिक शिकायत या अपील प्रक्रिया का उपयोग करें। फोटो या दस्तावेज़ जैसे प्रमाण सुरक्षित रखें। अपना पासवर्ड या OTP किसी अनजान व्यक्ति के साथ साझा न करें।",
        "te": "ట్రాఫిక్ చలాన్ లేదా పౌర నోటీసు తప్పుగా ఉందని మీరు భావిస్తే, దాని వివరాలను పరిశీలించి సంబంధిత ప్రభుత్వ శాఖ అధికారిక ఫిర్యాదు లేదా అప్పీల్ విధానాన్ని ఉపయోగించండి. ఫోటోలు లేదా పత్రాల వంటి ఆధారాలను భద్రపరచండి. మీ పాస్‌వర్డ్ లేదా OTPని తెలియని వ్యక్తులతో పంచుకోవద్దు."
    }
]

PENALTY_KEYWORDS = [
    "punishment", "penalty", "fine", "fines", "challan", "offence",
    "offense", "legal action", "how much", "amount", "jail",
    "జరిమానా", "శిక్ష", "చలాన్", "నేరం",
    "जुर्माना", "दंड", "सजा", "चालान"
]

PENALTY_ANSWERS = {
    "en": "Penalties depend on the specific violation and the applicable central or state law. Helmet, seat-belt, speeding, signal violations, pollution and damage to public property may have different consequences. The exact current amount must be checked with the official government traffic or legal authority. CivicGuard AI does not provide unverified fine amounts.",
    "hi": "जुर्माना संबंधित उल्लंघन और लागू केंद्रीय या राज्य कानून पर निर्भर करता है। हेलमेट, सीट बेल्ट, तेज गति, सिग्नल उल्लंघन, प्रदूषण और सार्वजनिक संपत्ति को नुकसान पहुँचाने पर अलग-अलग कार्रवाई हो सकती है। सही वर्तमान राशि की पुष्टि आधिकारिक सरकारी या यातायात विभाग से करें। CivicGuard AI अपुष्ट जुर्माने की राशि नहीं बताता।",
    "te": "జరిమానా సంబంధిత ఉల్లంఘన మరియు వర్తించే కేంద్ర లేదా రాష్ట్ర చట్టంపై ఆధారపడి ఉంటుంది. హెల్మెట్, సీట్ బెల్ట్, అధిక వేగం, సిగ్నల్ ఉల్లంఘన, కాలుష్యం మరియు ప్రజా ఆస్తి నష్టానికి వేర్వేరు చర్యలు ఉండవచ్చు. ఖచ్చితమైన ప్రస్తుత మొత్తాన్ని అధికారిక ప్రభుత్వ లేదా ట్రాఫిక్ శాఖ ద్వారా నిర్ధారించండి. CivicGuard AI ధృవీకరించని జరిమానా మొత్తాలను ఇవ్వదు."
}


def _contains(text, keywords):
    return any(word in text for word in keywords)


def answer(q, lang="en"):
    """Return a civic information answer in English, Hindi or Telugu."""

    lang = lang if lang in LANGUAGES else "en"
    text = (q or "").strip().lower()

    if not text:
        return DEFAULT[lang]

    # Emergency questions take priority.
    emergency_words = [
        "emergency", "accident", "ambulance", "112", "fire",
        "help me", "आपात", "दुर्घटना", "అత్యవసర", "ప్రమాదం"
    ]
    if _contains(text, emergency_words):
        return EMERGENCY[lang]

    # Greeting-only questions.
    greeting_words = [
        "hello", "hi", "hey", "good morning", "good evening",
        "good afternoon", "నమస్కారం", "హలో", "नमस्ते", "नमस्कार"
    ]
    cleaned = text.strip(" .,!?\t")
    if cleaned in greeting_words:
        return GREETINGS[lang]

    # Focused penalty answers take priority over general topic answers.
    if _contains(text, PENALTY_KEYWORDS):
        return PENALTY_ANSWERS[lang]

    # Collect every matching topic, not just the strongest one.
    responses = []
    for topic in TOPICS:
        if _contains(text, topic["keywords"]):
            responses.append(topic[lang])

    if responses:
        # Remove duplicate answers while preserving their order.
        unique_responses = list(dict.fromkeys(responses))
        return "\n\n".join(unique_responses)

    return DEFAULT[lang]
