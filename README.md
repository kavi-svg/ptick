# pTick — be progressive

pTick is a learning dashboard for exploring skills, planning career paths, practicing with mock tests, and tracking learning sessions.

## Live site

**Open pTick:** [https://kavi-svg.github.io/ptick/](https://kavi-svg.github.io/ptick/)

The site is hosted on GitHub Pages, so it stays online when VS Code is closed. VS Code is only needed when you want to edit the project. The live site updates automatically after changes are pushed to the `main` branch.

> `http://localhost:3000` is only for local development. It works while the local development server is running; use the GitHub Pages link for the always-available site.

## Features

- Dashboard with shortcuts to learning areas and weekly session count
- Explore learning topics and open matching YouTube search results
- Learning Room with embedded Python/AI lessons, a 20-minute study timer, daily streaks, and 10-day achievements
- Community chat demo
- Browser-only demo sign-in/sign-out when Supabase is not configured
- Career direction finder with skills, projects, and a four-week path
- Zodiac learning-style match and recommendations
- Mock test with scoring and answer explanations
- Profile, appearance settings, and saved learning-session count
- Responsive layout with mobile navigation

## Pages

| Page | Path |
| --- | --- |
| Dashboard | `/` |
| Explore | `/explore/` |
| Community | `/community/` |
| Career | `/career/` |
| Zodiac match | `/zodiac/` |
| Mock test | `/mock-test/` |
| Profile | `/profile/` |
| Sign in demo | `/auth/` |

## Run locally

Requirements: Node.js 20.9 or newer.

```powershell
git clone https://github.com/kavi-svg/ptick.git
cd ptick
npm ci
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). Keep the terminal and development server running while using the local link.

### Connect Supabase

The Supabase MCP server is for AI development tools; it does not configure this
website. To enable app sign-in, shared Learning Room progress, and live chat:

1. In Supabase, open **Project Settings → API** and copy the project URL and
   publishable (or legacy anon) key.
2. Add these values to `.env.local` in the project root:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   ```

3. Run `supabase/schema.sql` in the Supabase SQL Editor for a new database. For
   an existing database, run
   `supabase/migrations/20261211_community_messages.sql` first, then
   `supabase/migrations/20261211_learning_room_progress.sql` and
   `supabase/migrations/20261211_learning_progress.sql` and
   `supabase/migrations/20261211_learning_activity_intensity.sql`. These
   migrations create missing chat, activity-day, and lesson-progress tables,
   enable session-count heatmap data, and refresh the API schema cache.
4. Restart the dev server. For GitHub Pages, add the same variables as GitHub
   Actions secrets/variables and rebuild/redeploy the site.

The anon/publishable key is intended for browser use; keep service-role keys
private and never put them in `NEXT_PUBLIC_*` variables.

To check a production build:

```powershell
npm run lint
npm run build
```

## Deployment

GitHub Actions builds the Next.js static export and deploys it to GitHub Pages whenever code is pushed to `main`. The deployment workflow is in `.github/workflows/deploy.yml`.

## Demo data and limitations

Without Supabase app credentials, Learning Room streaks, completed lessons,
chat, profile settings, and preferences are stored in the browser and are not
shared across devices. The browser demo sign-in stores only a display name and
email; it does not authenticate or store a password. A learning day is recorded
after the 20-minute timer finishes while the Learning Room page is visible.
With credentials configured and the schema installed, real sign-in, chat, and
Learning Room progress use Supabase. Curated lessons play inside the Learning
Room; Explore searches open YouTube in a new tab.

## Technology

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS
- GitHub Pages and GitHub Actions
- Browser `localStorage`
- Supabase foundation

## Author

Kavyanjali Bouddha
