# pTick

**Author: Kavyanjali Bouddha**

pTick is a responsive learning dashboard for discovering educational videos, planning career paths, taking short mock tests, matching zodiac-based learning styles, joining a community room, and tracking local learning progress.

## Features

- Live YouTube video discovery by topic
- Community chat room with browser-local persistence
- Local sign-up, sign-in, profile photo, and appearance settings
- Career direction finder with skills, projects, and a 4-week path
- Zodiac learning-style match with famous minds and recommendations
- Mock test with automatic scoring and answer explanations
- Saved learning session count
- Light, dark, and system appearance modes
- Responsive Instagram-style mobile navigation

## Technology

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- YouTube Data API v3
- Supabase client/schema foundation
- Browser localStorage

## Routes

- `/` - Dashboard
- `/explore` - YouTube video discovery
- `/community` - Local chat room
- `/career` - Career direction finder
- `/zodiac` - Learning-style match
- `/mock-test` - Practice test
- `/profile` - Local profile and settings
- `/auth` - Local sign-up/sign-in prototype
- `/api/youtube` - YouTube search API

## Run Locally

Requirements: Node.js 20.9 or newer.

```powershell
cd C:\Users\hp\ptick
npm install
npm run dev
```

Open http://localhost:3000.

## Environment

The YouTube route requires a project-root `.env.local` file:

```dotenv
YOUTUBE_API_KEY=your_real_youtube_api_key
```

Supabase placeholders are prepared but not required for the local demo. The Supabase SQL foundation is in `supabase/schema.sql`.

Never commit `.env.local`, YouTube keys, Supabase secret keys, or service-role keys.

## Validation

```powershell
npm run lint
npm run build
npm run start
```

## Data Status

Auth, chat, profile photos, appearance settings, zodiac matches, mock-test attempts, and learning sessions are browser-local demo data. Real cross-device accounts and chat require Supabase configuration and running the SQL schema.

## GitHub

Repository name: `ptick`

Description:

```text
pTick is a colorful learning dashboard for discovering coding videos, tracking progress, taking mock tests, exploring career paths, and matching learning styles.
```

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open https://kavi-svg.github.io/ptick/?v=a9c716a  with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details. 

link here  - https://kavi-svg.github.io/ptick/?v=a9c716a
