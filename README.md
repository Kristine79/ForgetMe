# Forgethim – No Contact Shield

> A compassionate mental health app for breakup recovery and enforcing No Contact protocols.

![TypeScript](https://img.shields.io/badge/TypeScript-99.3%25-blue)
![License](https://img.shields.io/badge/License-Proprietary-red)
![Status](https://img.shields.io/badge/Status-Active-brightgreen)

**Забудь бывшего.** Forgethim is a dedicated sanctuary designed to help you enforce No Contact and build resilience during breakup recovery. With AI-powered coaching, emotional tracking, gamification, and healing tools, you're never alone in your journey.

🌐 **Live App:** https://forgethim.vercel.app

---

## ✨ Features

### 🛡️ Protection & Urge Management
- **Trigger Blocker** – Block access to social media and messaging apps during vulnerable moments
- **Urge Intercept** – Get grounded when cravings to contact your ex strike
- **Protection Mode** – Activate a cooldown period (1–24 hours) to freeze all trigger links
- **Anti-Relapse Planning** – Create personalized emergency action plans powered by AI

### 📔 Emotional Tools
- **Reality Check Cards** – Combat cognitive distortions with evidence-based truths (25+ pre-made + custom)
- **Journal** – Track emotions, triggers, and coping strategies
- **Recovery Timeline** – Monitor your healing progress over time
- **Support Contacts** – Quick access to your support network

### 🧠 AI Coaching
- **AI Friend** – Multi-turn conversations with Gemini for emotional support
- **Personalized Advice** – AI generates crisis strategies based on *your* vulnerabilities and coping steps
- **Available 24/7** – No judgment, always ready to listen

### 🌱 Gamification & Healing
- **Garden** – Grow digital plants by completing recovery milestones (journal entries, urge intercepts, protection mode)
- **Achievement Badges** – Unlock badges for consistency, resilience, and growth
- **Streaks** – Build daily habits and track your longest recovery streak
- **Leaderboard** – Connect with other users and celebrate collective healing (optional, Firebase-backed)

### 📬 Future Letters
- **Letter to Self** – Write letters to your future self, scheduled for delivery
- **Healing Reminders** – Receive uplifting messages when you need them most

### 🗺️ Location & Audio Anchors
- **Location Triggers** – Map places that trigger memories and set protective zones
- **Audio Anchors** – Record personal mantras and healing affirmations for grounding

### 🌍 Multilingual
- **English & Russian** – Full i18n support for global healing

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ 
- **Gemini API Key** (free at [ai.google.dev](https://ai.google.dev))
- **Firebase Project** (optional, for cloud sync and leaderboard)

### Installation

1. **Clone the repo**
   ```bash
   git clone https://github.com/Kristine79/Forgethim.git
   cd Forgethim
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Create .env.local
   echo "VITE_GEMINI_API_KEY=your-gemini-api-key-here" > .env.local
   ```

   Optional Firebase setup:
   ```bash
   echo "VITE_FIREBASE_API_KEY=..." >> .env.local
   echo "VITE_FIREBASE_PROJECT_ID=..." >> .env.local
   # ... add other Firebase credentials
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 in your browser.

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

---

## 📁 Project Structure

```
Forgethim/
├── src/
│   ├── components/          # React UI components (tabs, modals, forms)
│   │   ├── JournalTab.tsx
│   │   ├── Garden/          # Gamification & plant growth
│   │   ├── AICoach/         # AI coaching interface
│   │   ├── FutureLetter/    # Letter writing & delivery
│   │   ├── LocationTriggers/ # Map-based trigger zones
│   │   └── ...
│   ├── utils/
│   │   ├── db.ts            # LocalStorage abstraction with pub/sub
│   │   ├── gardenEngine.ts  # Plant growth & XP logic
│   │   ├── gamification.ts  # Achievement checking
│   │   ├── letterScheduler.ts # Letter delivery scheduling
│   │   └── ...
│   ├── services/
│   │   └── firebaseService.ts # Firebase Firestore sync
│   ├── lib/
│   │   └── firebase.ts       # Firebase initialization
│   ├── types/               # TypeScript interfaces
│   ├── App.tsx              # Main app shell & routing
│   └── main.tsx             # React DOM entry point
├── server.ts                # Express backend + Gemini API routes
├── vite.config.ts           # Vite + PWA + Tailwind config
├── package.json
└── README.md
```

### Key Files
- **`server.ts`** – Express server with two AI endpoints:
  - `POST /api/anti-relapse` – Generate emergency coping steps
  - `POST /api/coach` – Multi-turn AI coaching
- **`src/utils/db.ts`** – Core data layer with localStorage persistence, Firebase sync, and pub/sub events
- **`src/App.tsx`** – Main navigation, PIN lock, onboarding, and tab routing

---

## 🔧 API Routes

### POST `/api/anti-relapse`
Generate personalized crisis strategies during a relapse craving.

**Request:**
```json
{
  "vulnerabilities": ["Late night boredom", "Seeing mutual friends"],
  "blockerSteps": ["Leave phone in other room", "Go for a walk"],
  "letterToSelf": "You are strong and worthy of healing..."
}
```

**Response:**
```json
{
  "advice": "1. Call your support contact immediately...\n2. Go for a 15-minute walk...\n..."
}
```

### POST `/api/coach`
Multi-turn AI coaching conversation.

**Request:**
```json
{
  "messages": ["User: I'm feeling weak today...", "Assistant: Tell me more..."],
  "locale": "en"
}
```

**Response:**
```json
{
  "reply": "I hear you. It's completely normal to have difficult days..."
}
```

---

## 🎮 Gamification System

### Plants & Garden
- Start with a **Lotus** (symbol of resilience)
- Unlock new species by reaching milestones
- Plants grow through XP earned via:
  - Journal entries (+10 XP)
  - Urge intercepts (+50 XP)
  - Protection mode (+25 XP/hour)

### Achievements
- **First Step** – Complete your first journal entry
- **No Contact Guardian** – Activate Protection Mode for 7+ hours
- **Reflect & Heal** – Write 10 journal entries
- **Unshakeable** – Reach 7-day streak
- And 10+ more...

### Streaks
- Consecutive days with at least one recovery action
- Longest streak tracked and celebrated
- Resets if no action for 24 hours

---

## 🔐 Security & Privacy

- **No Account Required** – Start using immediately with anonymous Firebase auth
- **Local-First** – All data stored in browser localStorage by default
- **Optional Cloud Sync** – Enable Firebase to sync across devices
- **PIN Protection** – Secure your app with a 4-digit PIN
- **No Third-Party Tracking** – Zero analytics except Firebase (optional)

---

## 🛠️ Development

### Scripts
```bash
npm run dev        # Start dev server with Vite HMR
npm run build      # Build frontend + backend
npm start          # Run production server
npm run lint       # Type-check with TypeScript
npm run clean      # Remove dist/ and build artifacts
```

### Tech Stack
- **Frontend:** React 19, TypeScript, Vite
- **Backend:** Express, Node.js
- **Styling:** Tailwind CSS 4 + Vite plugin
- **Animations:** Framer Motion
- **AI:** Google Gemini 2.5 Flash
- **Database:** LocalStorage + Firebase Firestore (optional)
- **Deployment:** Vercel

### Contributing
This is a proprietary project. Contributions are not currently accepted from the public.

For questions or proposals, please contact the author directly.

---

## 📖 How It Works

### User Journey
1. **Onboarding** – Welcome screen + setup guide
2. **Home Tab** – View your triggers and activate Protection Mode
3. **Journal** – Log emotions, triggers, and what helped
4. **Reality Checks** – Counter cognitive distortions
5. **AI Coaching** – Chat with AI Friend when struggling
6. **Garden** – Watch your plants grow as you heal
7. **Letters** – Write to your future self and receive reminders
8. **Achievements** – Unlock badges for consistency and progress

### Data Flow
```
React Components
       ↓
db.ts (localStorage)
       ↓
Firebase Firestore (optional cloud sync)
       ↓
Leaderboard & User Profiles
```

---

## 🌟 Why Forgethim?

- **Evidence-Based** – Grounded in No Contact principles and grief recovery research
- **Non-Judgmental** – AI coaching is empathetic and practical, not clinical
- **Gamified Healing** – Make recovery rewarding and fun
- **Mobile-First PWA** – Works offline, installable on phones
- **Multilingual** – Support for English and Russian
- **Privacy-Focused** – Your data belongs to you

---

## 🆘 Support & Resources

- **FAQ Tab** – Common questions about No Contact and recovery
- **AI Friend** – Available 24/7 for support
- **Support Contacts** – Add trusted people to reach out to
- **Reality Checks** – 25+ pre-made cards + ability to add custom ones

If you're in crisis, please reach out to a mental health professional or crisis hotline:
- **US:** 988 Suicide & Crisis Lifeline
- **Russia:** 051 (Crisis helpline)
- **Other:** Find local resources at findahelpline.com

---

## 📝 License

This project is licensed under a **Proprietary License** – see [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Inspired by No Contact principles and breakup recovery literature
- Built with ❤️ for anyone healing from a breakup
- Thanks to Google AI Studio for the Gemini integration template

---

## 📞 Contact & Feedback

Have ideas? Found a bug? Want to discuss the project?

- **GitHub Issues** – Bug reports only (no feature requests for closed-source projects)
- **Email** – kristine79@example.com (optional)

---

**Remember: Healing is not linear, but it is possible. You've got this. 💙**

*Last updated: June 2026*
