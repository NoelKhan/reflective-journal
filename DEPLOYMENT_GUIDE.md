# Deployment Guide: Reflective Journal

## Web (Next.js)

### 1. Prerequisites

- Vercel account (recommended) or Netlify/Render
- Set environment variables in your hosting dashboard:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Deploy

- From `/apps/web`:
  - Run `./deploy.sh` (uses Vercel CLI)
  - Or push to GitHub and connect repo to Vercel

---

## Mobile (Expo)

### 1. Prerequisites

- Expo account
- Expo CLI installed (`npm i -g expo-cli`)
- Set environment variables in `/apps/mobile/.env` or via EAS

### 2. Deploy

- From `/apps/mobile`:
  - Run `./deploy.sh` (publishes to Expo)
  - For app store builds: use `eas build` (see Expo docs)

---

## Environment Variables

- See `.env.example` in each app for required keys
- Get your Supabase keys from your Supabase project dashboard

---

## Troubleshooting

- **Web:** Check Vercel/Netlify logs for build errors
- **Mobile:** Use `expo start` for local dev, `expo publish` for OTA updates
- **Auth/Storage:** Ensure Supabase keys are correct and database is running

---

## Resources

- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [Expo Docs](https://docs.expo.dev/)
- [Vercel Docs](https://vercel.com/docs)
