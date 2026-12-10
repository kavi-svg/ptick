# pTick — be progressive

pTick is a learning dashboard for exploring skills, planning career paths, practicing with mock tests, and tracking learning sessions.

## Live site

**Open pTick:** [https://kavi-svg.github.io/ptick/](https://kavi-svg.github.io/ptick/)

The site is hosted on GitHub Pages, so it stays online when VS Code is closed. VS Code is only needed when you want to edit the project. The live site updates automatically after changes are pushed to the `main` branch.

> `http://localhost:3000` is only for local development. It works while the local development server is running; use the GitHub Pages link for the always-available site.

## Features

- Dashboard with shortcuts to learning areas and weekly session count
- Explore learning topics and open matching YouTube search results
- Community chat demo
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

To check a production build:

```powershell
npm run lint
npm run build
```

## Deployment

GitHub Actions builds the Next.js static export and deploys it to GitHub Pages whenever code is pushed to `main`. The deployment workflow is in `.github/workflows/deploy.yml`.

## Demo data and limitations

This version is a static site. Sign-in, profile settings, chat, learning sessions, and preferences are browser-local demo data; they are not shared across browsers or devices. YouTube searches open YouTube in a new tab. Supabase client/schema files are provided as a foundation but are not connected to the live demo.

## Technology

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS
- GitHub Pages and GitHub Actions
- Browser `localStorage`
- Supabase foundation

## Author

Kavyanjali Bouddha
