import fs from "fs";
import path from "path";
import type { GharAanaDB } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "gharaana.json");

const INITIAL_DATA: GharAanaDB = {
  familyName: "Sharma & Iyer Parivaar",
  dailyPrompt: "What made you smile today, or what did you eat?",
  members: [
    {
      id: "dadi",
      name: "Kamla Dadi",
      relation: "Grandmother · Jaipur",
      role: "grandparent",
      preferredLang: "hi-IN",
      avatarEmoji: "👵🏽",
      magicToken: "dadi-jaipur",
      seniorModeDefault: true,
      statusNote: "Had evening masala chai ☕",
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
    {
      id: "aarav",
      name: "Aarav",
      relation: "Grandson · Bengaluru",
      role: "grandchild",
      preferredLang: "en-IN",
      avatarEmoji: "🧑🏽‍💻",
      magicToken: "aarav-blr",
      seniorModeDefault: false,
      statusNote: "Reached home safe 🏠",
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    },
    {
      id: "priya",
      name: "Priya",
      relation: "Cousin · Chennai",
      role: "grandchild",
      preferredLang: "ta-IN",
      avatarEmoji: "👩🏽‍🎨",
      magicToken: "priya-maa",
      seniorModeDefault: false,
      statusNote: "Cooking sambar & rice",
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
    },
    {
      id: "baba",
      name: "Ramesh Baba",
      relation: "Father · Pune",
      role: "parent",
      preferredLang: "mr-IN",
      avatarEmoji: "👨🏽‍🦳",
      magicToken: "baba-pune",
      seniorModeDefault: false,
      statusNote: "Back from morning walk",
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
  ],
  checkins: [
    {
      id: "chk-1",
      prompt: "What made you smile today, or what did you eat?",
      memberId: "dadi",
      originalText:
        "आज मैंने सुबह गाजर का हलवा बनाया और पड़ोस की छोटी बच्ची को भी खिलाया। बहुत अच्छा लगा।",
      detectedLang: "hi-IN",
      translations: {
        "hi-IN":
          "आज मैंने सुबह गाजर का हलवा बनाया और पड़ोस की छोटी बच्ची को भी खिलाया। बहुत अच्छा लगा।",
        "en-IN":
          "Today morning I made gajar ka halwa and shared it with the little girl next door. It felt really nice.",
        "ta-IN":
          "இன்று காலை நான் கேரட் அல்வா செய்து பக்கத்து வீட்டு சிறுமிக்கும் கொடுத்தேன். மிகவும் மகிழ்ச்சியாக இருந்தது.",
        "mr-IN":
          "आज सकाळी मी गाजराचा हलवा बनवला आणि शेजारच्या छोट्या मुलीलाही खाऊ घातला. खूप छान वाटले.",
      },
      reactions: [
        { memberId: "aarav", emoji: "❤️" },
        { memberId: "priya", emoji: "🙏🏽" },
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: "chk-2",
      prompt: "What made you smile today, or what did you eat?",
      memberId: "aarav",
      originalText:
        "Just got home from office in Bangalore rain! Missing Dadi's gajar halwa so much right now.",
      detectedLang: "en-IN",
      translations: {
        "en-IN":
          "Just got home from office in Bangalore rain! Missing Dadi's gajar halwa so much right now.",
        "hi-IN":
          "बेंगलुरु की बारिश में अभी ऑफिस से घर पहुँचा हूँ! अभी दादी के गाजर के हलवे की बहुत याद आ रही है।",
        "ta-IN":
          "பெங்களூரு மழையில் இப்போதுதான் அலுவலகத்திலிருந்து வீடு வந்தேன்! பாட்டியின் கேரட் அல்வாவை இப்போது மிகவும் மிஸ் செய்கிறேன்.",
        "mr-IN":
          "बेंगळुरूच्या पावसात आत्ताच ऑफिसमधून घरी पोहोचलो! आजीच्या गाजराच्या हलव्याची खूप आठवण येत आहे.",
      },
      reactions: [{ memberId: "dadi", emoji: "🥰" }],
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    },
  ],
  stories: [
    {
      id: "story-diwali-1998",
      authorId: "dadi",
      title: "The Power-Cut Diwali of 1998",
      prompt: "Tell us about a festival memory you will never forget.",
      originalTranscript:
        "1998 की दिवाली में पूरे मोहल्ले की बिजली चली गई थी, तो हम सबने छत पर सौ दीये जलाए और दादाजी ने पुराने गाने गाए।",
      polishedStory:
        "During Diwali in 1998, our entire neighborhood in Jaipur lost electricity right at dusk. Instead of worrying, we carried a hundred clay diyas up to the terrace. Under the open sky, Dada sang old Kishore Kumar songs while the kids lit sparklers. It remains the brightest Diwali our family ever had.",
      translations: {
        "en-IN":
          "During Diwali in 1998, our entire neighborhood in Jaipur lost electricity right at dusk. Instead of worrying, we carried a hundred clay diyas up to the terrace. Under the open sky, Dada sang old Kishore Kumar songs while the kids lit sparklers. It remains the brightest Diwali our family ever had.",
        "hi-IN":
          "1998 की दिवाली पर शाम होते ही पूरे मोहल्ले की बिजली चली गई थी। परेशान होने के बजाय हम सब छत पर सौ मिट्टी के दीये ले गए। खुले आसमान के नीचे दादाजी ने किशोर कुमार के पुराने गाने गाए और बच्चों ने फुलझड़ियाँ जलाईं। वह हमारे परिवार की सबसे उजली दिवाली थी।",
        "ta-IN":
          "1998 தீபாவளியன்று மாலை நேரத்தில் எங்கள் பகுதி முழுவதும் மின்சாரம் தடைபட்டது. கவலைப்படாமல், நாங்கள் நூறு மண் விளக்குகளை மொட்டை மாடிக்கு எடுத்துச் சென்றோம். திறந்த வானத்தின் கீழ் தாத்தா பழைய பாடல்களைப் பாடினார்.",
      },
      yearLabel: "Diwali · 1998",
      nfcTagId: "diwali-1998",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    },
  ],
  artifacts: [
    {
      id: "art-recipe-1",
      uploaderId: "dadi",
      title: "Nani's Winter Gond Ladoo Recipe (Handwritten)",
      kind: "recipe",
      extractedText:
        "सामग्री: 250 ग्राम गेहूं का आटा, 200 ग्राम देसी घी, 100 ग्राम गोंद, 150 ग्राम गुड़, बादाम और इलायची। धीमी आंच पर आटा सुनहरा भूनें।",
      translations: {
        "hi-IN":
          "सामग्री: 250 ग्राम गेहूं का आटा, 200 ग्राम देसी घी, 100 ग्राम गोंद, 150 ग्राम गुड़, बादाम और इलायची। धीमी आंच पर आटा सुनहरा भूनें।",
        "en-IN":
          "Ingredients: 250g whole wheat flour, 200g desi ghee, 100g edible gum (gond), 150g jaggery, almonds, and cardamom. Roast the flour slowly on low flame until golden.",
        "ta-IN":
          "தேவையானவை: 250 கிராம் கோதுமை மாவு, 200 கிராம் நெய், 100 கிராம் கோந்து, 150 கிராம் வெல்லம், பாதாம் மற்றும் ஏலக்காய். மாவை குறைந்த தீயில் பொன்னிறமாக வறுக்கவும்.",
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    },
  ],
  pulses: [
    {
      id: "pulse-1",
      memberId: "aarav",
      zone: "door",
      message: "Aarav tapped the Front Door NFC tag · Reached home safe 🏠",
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    },
    {
      id: "pulse-2",
      memberId: "dadi",
      zone: "tea",
      message: "Kamla Dadi tapped the Kitchen Chai NFC tag ☕",
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
  ],
};

export function readDB(): GharAanaDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DATA, null, 2), "utf-8");
    return structuredClone(INITIAL_DATA);
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as GharAanaDB;
}

export function writeDB(db: GharAanaDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}
