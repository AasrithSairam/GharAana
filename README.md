# GharAana

> Voice-first family stories, daily check-ins, and physical NFC rituals across Indian languages — powered by Sarvam AI.

Built for the **Sarvam AI Year-End Hackathon** · **Track: Call Family More (Resolution 06)**

---

## The Problem

- **Noisy group chats vs. real closeness:** Family chat threads get buried in forwards, while busy schedules and time zones push real phone calls to "next weekend."
- **The generational tech wall:** Most family apps require logins, passwords, small buttons, and typing — leaving grandparents out.
- **The language and script gap:** Younger generations often speak English or Hinglish/Tanglish, while elders are most comfortable speaking and listening in their native Indian language.
- **Fading family history:** Elders' memories, handwritten letters, and family recipes stay locked in aging notebooks or never get recorded.

## What GharAana Does

**GharAana** (*"coming home"*) is a zero-friction, voice-first family space where every generation connects naturally in their own language — using **1-tap Magic Links** and **physical NFC stickers** so grandparents only need to tap and speak.

---

## Modules & Sarvam AI Architecture

| Module | Purpose | Sarvam AI Models |
| :--- | :--- | :--- |
| **Magic Access & Senior Mode** | Zero-login browser links (`/?member=dadi-jaipur`) with high-contrast, localized **Listen** and **Speak** controls. | `bulbul:v4-flash` |
| **Aaj Ka Haal** *(Daily Check-Ins)* | One daily prompt answered via 15s voice notes, transcribed and translated into every family member's language. | `saaras:v4`, `mayura:v1`, `bulbul:v4-flash` |
| **Katha Vault** *(Guided Storytelling)* | Patient AI voice interviewer that chats with elders and turns spoken memories into multilingual keepsake cards. | `sarvam-105b-conversations`, `sarvam-105b`, `saaras:v4`, `sarvam-translate:v1`, `bulbul:v4-flash` |
| **Purani Yaadein** *(Letter & Recipe Revival)* | Upload a photo or PDF of an old handwritten Indic letter or recipe card to extract, translate, and read aloud. | `sarvam-vision-v1`, `sarvam-translate:v1`, `bulbul:v4-flash` |
| **Ghar Ka Pulse & NFC Triggers** | Physical NFC stickers for **Front Door** (safe arrival + voice briefing), **Fridge** (Senior Mode), and **Talking Photo Frames**. | `bulbul:v4-flash`, `saaras:v4`, `mayura:v1` |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **AI & Speech:** Sarvam AI REST APIs (`saaras:v4`, `bulbul:v4-flash`, `mayura:v1`, `sarvam-translate:v1`, `sarvam-105b`, `sarvam-105b-conversations`, `sarvam-vision-v1`)
- **Storage:** Zero-setup local JSON store (`data/gharaana.json`) pre-seeded with a multi-generational demo family

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add your Sarvam AI API key:**
   Copy `.env.example` to `.env.local` (or `.env`) and set your key from [dashboard.sarvam.ai](https://dashboard.sarvam.ai):
   ```env
   SARVAM_API_KEY=your_sarvam_api_key_here
   ```
   *Without an API key, GharAana runs in Demo Mode using browser speech synthesis so all flows remain testable.*

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in your browser:**
   - Family Hub: `http://localhost:3000`
   - Grandparent Senior Mode: `http://localhost:3000/?member=dadi-jaipur`

---

## Physical NFC Sticker URLs

Write any of these URLs onto a standard NTAG215 NFC sticker, or trigger them directly from the **NFC & Pulse** view:

- **Front Door ("Ghar Aana" Arrival):** `/tap?zone=door&member=aarav-blr`
- **Elder Fridge / Bedside:** `/tap?zone=fridge&member=dadi-jaipur`
- **Talking Photo Frame:** `/tap?story=diwali-1998&member=aarav-blr`
