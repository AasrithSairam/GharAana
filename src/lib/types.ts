export type SarvamLangCode =
  | "en-IN"
  | "hi-IN"
  | "ta-IN"
  | "te-IN"
  | "mr-IN"
  | "bn-IN"
  | "gu-IN"
  | "kn-IN"
  | "ml-IN"
  | "pa-IN"
  | "od-IN";

export type MemberRole = "grandparent" | "parent" | "grandchild";

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  role: MemberRole;
  preferredLang: SarvamLangCode;
  avatarEmoji: string;
  magicToken: string;
  seniorModeDefault: boolean;
  statusNote?: string;
  lastSeenAt: string;
}

export interface CheckInReaction {
  memberId: string;
  emoji: string;
}

export type MoodSignal =
  | "celebration"
  | "routine"
  | "missing_family"
  | "health";

export interface DailyCheckIn {
  id: string;
  prompt: string;
  memberId: string;
  originalText: string;
  detectedLang: SarvamLangCode;
  translations: Partial<Record<SarvamLangCode, string>>;
  moodSignal?: MoodSignal;
  reactions: CheckInReaction[];
  createdAt: string;
}

export interface KathaStory {
  id: string;
  authorId: string;
  title: string;
  prompt: string;
  originalTranscript: string;
  polishedStory: string;
  translations: Partial<Record<SarvamLangCode, string>>;
  yearLabel: string;
  photoDataUrl?: string;
  nfcTagId?: string;
  createdAt: string;
}

export interface YaadArtifact {
  id: string;
  uploaderId: string;
  title: string;
  kind: "letter" | "recipe" | "invite";
  extractedText: string;
  translations: Partial<Record<SarvamLangCode, string>>;
  imageDataUrl?: string;
  createdAt: string;
}

export interface PulseEvent {
  id: string;
  memberId: string;
  zone: "door" | "fridge" | "photo" | "tea";
  message: string;
  createdAt: string;
}

export interface GharAanaDB {
  familyName: string;
  dailyPrompt: string;
  members: FamilyMember[];
  checkins: DailyCheckIn[];
  stories: KathaStory[];
  artifacts: YaadArtifact[];
  pulses: PulseEvent[];
}
