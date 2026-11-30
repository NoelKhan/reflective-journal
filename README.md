# 📓 Reflective Journal

A modern journaling application for web and mobile with support for text, photos, audio, and video entries.

## Features

- ✍️ **Dated Journal Pages** - Calendar-based navigation with ruled lines (3 lines per hour, 5am-12am)
- 📸 **Photo Entries** - Capture or upload images
- 🎤 **Audio Recording** - Voice memos and audio journals
- 🎥 **Video Journals** - Personal video diary entries
- 📝 **Reflective Blog** - Transform entries into blog posts
- 📱 **Cross-Platform** - Web + iOS + Android
- 🔐 **Private** - Supabase authentication; entries and media are stored per user

## Tech Stack

| Component | Technology                     |
| --------- | ------------------------------ |
| Monorepo  | TurboRepo                      |
| Web       | Next.js 16 (App Router)        |
| Mobile    | Expo (React Native)            |
| Styling   | Tailwind CSS + NativeWind      |
| State     | Zustand                        |
| Backend   | Supabase (Auth + DB + Storage) |
| Language  | TypeScript                     |

## Project Structure

```text
reflective-journal/
├── apps/
│   ├── web/                 # Next.js web application
│   └── mobile/              # Expo React Native app
├── packages/
│   ├── ui/                  # Shared UI components
│   ├── core/                # Business logic & types
│   └── api/                 # API client & Supabase config
├── turbo.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Expo CLI (for mobile development)

### Installation

```bash
# Install dependencies
npm install

# Start development
npm run dev          # Start all apps
npm run dev:web      # Web only
npm run dev:mobile   # Mobile only
```

### Environment Variables

Copy `apps/web/.env.example` to `apps/web/.env.local` and `apps/mobile/.env.example` to
`apps/mobile/.env`, then fill in your project's values:

```env
# apps/web/.env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# apps/mobile/.env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

You can find these in your [Supabase project settings](https://app.supabase.com/project/_/settings/api).

---

## Deployment

### Web (Vercel/Netlify/Render)

- Deploy `/apps/web` as a Next.js app
- Set environment variables in your hosting dashboard
- Recommended: [Vercel](https://vercel.com/) for easiest Next.js deployment

### Mobile (Expo Go/Build)

- Use Expo Go for development: `cd apps/mobile && expo start`
- For production builds: [EAS Build](https://docs.expo.dev/build/introduction/)
- Publish to App Store/Play Store via Expo

---

## Contributing

Pull requests are welcome! Please lint and test before submitting.

### Quick Start for Contributors

```sh
npm install
npm run dev
# or for web/mobile only:
npm run dev:web
npm run dev:mobile
```

---

## Troubleshooting

- **Supabase errors:** Double-check your keys and project URL in `apps/web/.env.local` or `apps/mobile/.env`.
- **Mobile build issues:** Ensure Expo CLI is installed and up to date.
- **Web deployment:** Make sure environment variables are set in your hosting provider.

---

## Journal Page Layout

Each daily journal page features:

- **Header**: Date, weather, mood selector

- **Time Slots**: 5am to 12am (midnight) with 3 ruled lines per hour
- **Media Panel**: Quick access to add photos, audio, video
- **Responsive**: Scales beautifully from mobile to desktop

## License

MIT License - Feel free to use and modify for personal use.
