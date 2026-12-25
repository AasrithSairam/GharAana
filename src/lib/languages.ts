import type { SarvamLangCode } from "./types";

export interface LanguageMeta {
  code: SarvamLangCode;
  name: string;
  nativeName: string;
  ttsSpeaker: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: "hi-IN", name: "Hindi", nativeName: "हिन्दी", ttsSpeaker: "anushka" },
  { code: "en-IN", name: "English (India)", nativeName: "English", ttsSpeaker: "anushka" },
  { code: "ta-IN", name: "Tamil", nativeName: "தமிழ்", ttsSpeaker: "anushka" },
  { code: "te-IN", name: "Telugu", nativeName: "తెలుగు", ttsSpeaker: "anushka" },
  { code: "mr-IN", name: "Marathi", nativeName: "मराठी", ttsSpeaker: "anushka" },
  { code: "bn-IN", name: "Bengali", nativeName: "বাংলা", ttsSpeaker: "anushka" },
  { code: "gu-IN", name: "Gujarati", nativeName: "ગુજરાતી", ttsSpeaker: "anushka" },
  { code: "kn-IN", name: "Kannada", nativeName: "ಕನ್ನಡ", ttsSpeaker: "anushka" },
  { code: "ml-IN", name: "Malayalam", nativeName: "മലയാളം", ttsSpeaker: "anushka" },
  { code: "pa-IN", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", ttsSpeaker: "anushka" },
  { code: "od-IN", name: "Odia", nativeName: "ଓଡ଼ିଆ", ttsSpeaker: "anushka" },
];

export function getLangMeta(code: string): LanguageMeta {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[1]
  );
}

export interface SeniorStrings {
  greeting: string;
  tapToListen: string;
  tapToSpeak: string;
  listening: string;
  stopRecording: string;
  todaysQuestion: string;
  localizedDailyPrompt: string;
  familyUpdates: string;
  hearStory: string;
  tellStory: string;
  reachedHome: string;
  blessings: string;
}

const SENIOR_UI: Partial<Record<SarvamLangCode, SeniorStrings>> = {
  "hi-IN": {
    greeting: "नमस्ते! घरआना में आपका स्वागत है",
    tapToListen: "परिवार की बातें सुनें",
    tapToSpeak: "बोलकर जवाब भेजें",
    listening: "सुन रहे हैं... बोलिए",
    stopRecording: "रोकें और भेजें",
    todaysQuestion: "आज का सवाल",
    localizedDailyPrompt: "आज आपको किस बात से खुशी मिली, या आज खाने में क्या बनाया?",
    familyUpdates: "आज घर का हाल",
    hearStory: "कहानी सुनें",
    tellStory: "नई कहानी सुनाएं",
    reachedHome: "घर पहुँच गए",
    blessings: "आशीर्वाद भेजें",
  },
  "ta-IN": {
    greeting: "வணக்கம்! கர்ஆனாவுக்கு நல்வரவு",
    tapToListen: "குடும்ப செய்திகளைக் கேளுங்கள்",
    tapToSpeak: "பேசி பதில் அனுப்புங்கள்",
    listening: "கேட்கிறோம்... பேசுங்கள்",
    stopRecording: "நிறுத்தி அனுப்பு",
    todaysQuestion: "இன்றைய கேள்வி",
    localizedDailyPrompt: "இன்று உங்களை சிரிக்க வைத்தது எது, அல்லது இன்று என்ன சமைத்தீர்கள்?",
    familyUpdates: "இன்றைய குடும்ப நிலவரம்",
    hearStory: "கதையைக் கேளுங்கள்",
    tellStory: "புதிய கதை சொல்லுங்கள்",
    reachedHome: "வீடு வந்துவிட்டேன்",
    blessings: "ஆசீர்வாதம் அனுப்பு",
  },
  "mr-IN": {
    greeting: "नमस्कार! घरआना मध्ये स्वागत आहे",
    tapToListen: "कुटुंबाचे संदेश ऐका",
    tapToSpeak: "बोलून उत्तर पाठवा",
    listening: "ऐकत आहोत... बोला",
    stopRecording: "थांबवा आणि पाठवा",
    todaysQuestion: "आजचा प्रश्न",
    localizedDailyPrompt: "आज तुम्हाला कशामुळे आनंद झाला, किंवा आज जेवणात काय केले?",
    familyUpdates: "आज घरातील हालचाल",
    hearStory: "गोष्ट ऐका",
    tellStory: "नवीन गोष्ट सांगा",
    reachedHome: "घरी पोहोचलो",
    blessings: "आशीर्वाद पाठवा",
  },
  "en-IN": {
    greeting: "Namaste! Welcome to GharAana",
    tapToListen: "Listen to Family Updates",
    tapToSpeak: "Tap & Speak Your Reply",
    listening: "Listening... speak now",
    stopRecording: "Stop & Send",
    todaysQuestion: "Today's Question",
    localizedDailyPrompt: "What made you smile today, or what did you eat?",
    familyUpdates: "Family Check-Ins Today",
    hearStory: "Hear Story",
    tellStory: "Tell a Story",
    reachedHome: "Reached Home Safe",
    blessings: "Send Blessing",
  },
};

export function getSeniorStrings(code: SarvamLangCode): SeniorStrings {
  return SENIOR_UI[code] ?? SENIOR_UI["en-IN"]!;
}
