# 🌐 Language Translation Tool

> **CodeAlpha AI Internship — Task 1**  
> A production-grade, premium language translation web application built with React, TypeScript, and modern web technologies.

---

## 📋 Overview

LinguaFlow is a professional language translation tool that enables seamless translation between **100+ languages** with advanced features including real-time text translation, auto-detection, text-to-speech, translation history, analytics dashboard, and full dark mode support. Designed with a glassmorphism UI, smooth animations, and enterprise-grade state management.

---

## ✨ Features

- **100+ Languages** — Full language support with flag icons, native names, and language group filtering
- **Auto Language Detection** — Smart detection using script ranges and keyword analysis
- **Real-time Translation** — Powered by MyMemory API with LocalForage caching (24h TTL)
- **Dark Mode** — Fully themed dark mode with CSS custom properties, persisted to localStorage
- **Text-to-Speech** — Web Speech API with adjustable speed (0.5x–2x), pause/resume support
- **Translation History** — Sortable, searchable, paginated history with favorites and CSV export
- **Statistics Dashboard** — KPI cards, weekly bar chart, top language pairs, top translated phrases
- **Quality Badges** — Color-coded confidence indicators (Excellent/Good/Fair/Poor)
- **Character Counter** — 10,000 char limit with animated progress bar and word count
- **File Upload** — Drag-and-drop .txt file support with auto-insertion
- **Download Translations** — Export as .txt or .csv
- **Share Translations** — Web Share API integration
- **Copy to Clipboard** — With success toast notification
- **Undo/Redo** — 30-level undo stack for input changes
- **Keyboard Shortcuts** — Ctrl/Cmd+Enter to translate
- **Smart Swap** — Reverse source/target languages instantly
- **Settings Panel** — API key management, formal tone toggle, domain/context selector, speech rate control
- **Toast Notifications** — Framer Motion animated toast system for success/error/info/warning
- **Error Boundary** — Graceful React crash recovery
- **Skeleton Loading** — Animated placeholder states during API calls
- **Responsive Design** — Mobile-first, tablet, desktop via Tailwind breakpoints
- **Accessibility** — ARIA labels, keyboard navigation, focus indicators, screen reader support
- **Code Splitting** — Optimized chunk splitting for vendor, animations, and utilities

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | React 19 with Hooks |
| **Language** | TypeScript (strict mode) |
| **Build Tool** | Vite 8 |
| **Styling** | Tailwind CSS 4 with custom theme |
| **State Management** | Zustand 5 |
| **Animations** | Framer Motion 12 |
| **HTTP Client** | Axios with interceptors |
| **Caching** | LocalForage (IndexedDB wrapper) |
| **Icons** | Lucide React |
| **API** | MyMemory Translation API (free, no key required) |

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/BerattCelikk/CodeAlpha_Task1_Language_Translation_Tool.git

# Navigate to project directory
cd CodeAlpha_Task1_Language_Translation_Tool

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173` by default.

---

## 🏗️ Building for Production

```bash
npm run build
```

The output will be in the `dist/` directory. Preview with:

```bash
npm run preview
```

### Build Output

```
dist/
├── index.html                    (1.00 kB)
├── assets/
│   ├── index-*.css               (39.21 kB)
│   └── index-*.js                (476.10 kB)
```

---

## 🧠 Architecture

```
src/
├── components/         # React components
│   ├── Header          # Navigation, theme toggle, settings
│   ├── TranslationPanel # Main split-view translation interface
│   ├── SourceInput     # Textarea with undo, file upload, char counter
│   ├── OutputDisplay   # Translation output, copy, download, TTS, share
│   ├── LanguageSelector # Searchable dropdown with flags & groups
│   ├── TranslationHistory # Modal with pagination, search, CSV export
│   ├── StatsDashboard  # KPI cards, charts, top pairs/phrases
│   ├── SettingsModal   # API keys, preferences, speech rate
│   ├── Toast           # Animated notification system
│   ├── Skeleton        # Loading placeholder components
│   └── ErrorBoundary   # React crash recovery
├── hooks/              # Custom React hooks
│   ├── useTranslation        # API calls + caching + debounce
│   ├── useLanguageDetection  # Script-based auto-detection
│   ├── useSpeechSynthesis    # Web Speech API wrapper
│   ├── useDebounce           # Generic debounce hook
│   ├── useTheme              # Dark/light/system theme
│   └── useLocalForage        # IndexedDB persistence
├── stores/             # Zustand global state
│   └── appStore        # All app state, actions, persistence
├── utils/              # Utilities
│   ├── constants       # 100+ languages, API URLs, config
│   ├── api             # Axios instance with interceptors
│   ├── cache           # LocalForage caching strategy
│   ├── formatters      # Date, number, quality formatters
│   ├── validators      # API key, text, URL validation
│   └── helpers         # debounce, truncate, word count
├── types/              # TypeScript type definitions
└── styles/             # Global CSS with Tailwind 4 theme
```

---

## 🔌 API Integration

The app uses the **MyMemory Translation API** (free tier, no API key required):

```
https://api.mymemory.translated.net/get?q={text}&langpair={source}|{target}
```

**Features:**
- Automatic request debouncing (500ms)
- Response caching with 24-hour TTL via LocalForage (IndexedDB)
- Retry logic with exponential backoff
- Rate limiting awareness
- Fallback to cached results on network failure
- Optional user-provided API key for higher rate limits

---

## 🎨 Design System

- **Typography**: Inter (UI), Geist (Display) via Google Fonts
- **Color Palette**: Deep Blue (#1F4788) primary, Teal (#0EA5A8) secondary
- **Spacing System**: 8px base unit
- **Borders**: Subtle, with dark mode variants
- **Shadows**: Layered shadow system (card, elevated, glass)
- **Animations**: 300ms transitions, Framer Motion page/slide/fade animations
- **Dark Mode**: First-class citizen with CSS custom properties

---

## 📸 Screenshots

| Translation Interface | Dark Mode |
|----------------------|-----------|
| Split-panel design with language selectors, source input, translation output, and action bar | Full dark theme with adjusted colors, contrast, and shadows |

| History Modal | Statistics Dashboard |
|---------------|---------------------|
| Paginated table with search, favorites, and CSV export | KPI cards, weekly chart, top language pairs, top phrases |

| Settings Panel | Language Selector |
|----------------|-------------------|
| API key management, formal tone, domain context, speech rate | Searchable dropdown with 100+ languages, flags, and group filters |

---

## ✅ Accessibility

- WCAG 2.1 AA compliant
- ARIA labels on all interactive elements
- Keyboard navigation (Tab, Enter, Space)
- Visible focus indicators (blue outline)
- Screen reader announcements
- `prefers-reduced-motion` support
- High contrast mode compatible

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Berat Celik** — AI Intern at CodeAlpha  
[GitHub](https://github.com/BerattCelikk) | [LinkedIn](https://linkedin.com/in/berattcelikk)

---

> Built with ❤️ as part of the CodeAlpha AI Internship Program
