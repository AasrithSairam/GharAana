<div align="center">

# 🏡 GharAana

**Voice-first family stories, daily check-ins, and doorway rituals across Indian languages — powered by Sarvam AI.**

Built for the **Sarvam AI Year-End Hackathon** · **Track: Call Family More (Resolution 06)**

</div>

---

## Preview

| **Home (4-Room Family Ledger)** | **Aaj Ka Haal (Daily Check-Ins)** |
| :---: | :---: |
| ![Home](docs/screenshots/home.png) | ![Aaj Ka Haal](docs/screenshots/aaj-ka-haal.png) |

<details>
<summary>📖 <strong>Katha Vault & 📱 Grandparent Senior Mode</strong></summary>
<br />
<p align="center">
  <img src="docs/screenshots/katha-vault.png" alt="Katha Vault" width="600" />
  <br /><br />
  <img src="docs/screenshots/senior-mode.png" alt="Senior Mode for Kamla Dadi" width="320" />
</p>
</details>

---

## Why GharAana?

- **Noisy group chats vs. real closeness:** Family threads get buried in forwards, while busy schedules and time zones push phone calls to "next weekend."
- **The generational tech wall:** Logins, passwords, small buttons, and typing leave grandparents out.
- **The language & script gap:** Younger generations often speak English or Hinglish/Tanglish, while elders are most comfortable speaking and listening in their native Indian language.
- **Fading family history:** Elders' memories, handwritten letters, and family recipes stay locked in aging notebooks or never get recorded.

**GharAana** (*"coming home"*) bridges all four with **1-tap browser links**, **voice-first check-ins**, and **physical NFC tags** — designed with the warmth of Indian matchbox print and 1970s family photo albums.

---

## Modules & Sarvam AI Stack

| Module | Route | What It Does | Sarvam AI Models |
| :--- | :--- | :--- | :--- |
| **Senior Mode & Family Links** | `/?member=dadi-jaipur` | Zero-login browser links with oversized, localized **Listen** & **Speak** controls. | `bulbul:v3` |
| **Aaj Ka Haal** | `/aaj-ka-haal` | Custom daily prompts + voice check-ins transcribed, translated for every relative, and analyzed for gentle *"Call Today"* care nudges. | `saaras:v4`, `mayura:v1`, `bulbul:v3`, `sarvam-prism` |
| **Katha Vault** | `/katha-vault` | Patient AI interviewer that chats with elders and binds spoken memories + photos into bilingual keepsake cards. | `sarvam-105b-conversations`, `sarvam-105b`, `saaras:v4`, `sarvam-translate:v1` |
| **Purani Yaadein** | `/purani-yaadein` | Upload a photo or PDF of an old handwritten Indic letter or recipe card to extract, translate, and read aloud. | `sarvam-vision-v1`, `sarvam-translate:v1`, `bulbul:v3` |
| **Ghar Ka Pulse & NFC Tags** | `/nfc-pulse` & `/tap` | Physical NFC stickers for **Front Door** (safe arrival + voice briefing), **Fridge** (Senior Mode), and **Talking Photo Frames**. | `bulbul:v3`, `saaras:v4`, `mayura:v1` |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 (custom paper/ink/sindoor-red print tokens + `Fraunces` & `Anek` Devanagari/Tamil/Latin)
- **AI & Speech:** Sarvam AI REST APIs (`saaras:v4`, `bulbul:v3`, `mayura:v1`, `sarvam-translate:v1`, `sarvam-105b`, `sarvam-105b-conversations`, `sarvam-prism`, `sarvam-vision-v1`)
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
   *(Without an API key, GharAana runs in local preview mode using browser speech synthesis so every flow remains testable.)*

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in your browser:**
   - Family Ledger: `http://localhost:3000`
   - Grandparent Senior Mode: `http://localhost:3000/?member=dadi-jaipur`

---

## Physical NFC Sticker URLs

Write any of these URLs onto a standard NTAG215 NFC sticker, or test them directly from the **NFC & Pulse** section:

- **Front Door ("Ghar Aana" Arrival):** `/tap?zone=door&member=aarav-blr`
- **Elder Fridge / Bedside:** `/tap?zone=fridge&member=dadi-jaipur`
- **Talking Photo Frame:** `/tap?story=diwali-1998&member=aarav-blr`
