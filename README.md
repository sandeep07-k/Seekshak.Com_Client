# Seekshak.com — Client Frontend

Web frontend for **Seekshak.com**, built with **React 18**, **Vite**, **React Router v6**, **Tailwind CSS**, and **Lucide Icons**. Connects **students** and **tutors** with free tuition posting, free tutor applications, direct **Pay-Per-Unlock** contact reveal, mutual **demo confirmation**, private **Tutor KYC** verification, in-app notifications, and an **Admin Console**.

Companion backend: [Seekshak.Com_Server](https://github.com/sandeep07-k/Seekshak.Com_Server)

## Tech Stack
- **React 18** + **Vite 6**
- **Tailwind CSS 3** (brand colors centralized in `src/index.css`)
- **React Router 6**
- **Lucide React** icons

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
- **Local development:** leave `VITE_API_BASE_URL` empty (Vite proxies `/api` and `/uploads` to `http://localhost:5000` automatically via `vite.config.js`).
- **Production:** set `VITE_API_BASE_URL` to your deployed backend URL (e.g., `https://your-api.onrender.com`).

### 3. Run Locally
Make sure `Seekshak.Com_Server` is running on port `5000`, then:
```bash
npm run dev
```
Open `http://localhost:5173`.

## Scripts
- `npm run dev` — Start Vite dev server (port `5173`)
- `npm run build` — Build production bundle into `dist/`
- `npm run preview` — Preview production build locally

## Routes & Features

### Public
- `/` — Landing page with quick Tutor/Tuition search, how it works, live top tutors & latest posts
- `/how-it-works` — Student (free) vs Tutor (pay-per-unlock + 48h bad-lead protection) overview
- `/tutors` & `/tutors/:userId` — Searchable tutor directory (`verifiedOnly`, subject, city, mode, sort), public profile, student reviews
- `/tuitions` & `/tuitions/:id` — Active tuition board (lookup by `_id` or `tuitionCode`), save/bookmark, free tutor apply
- `/login`, `/register`, `/forgot-password` — Email + password auth with student/tutor role picker and OTP password reset

### Student (Protected)
- `/student/dashboard` — Manage tuition posts (pause, mark filled, reactivate, delete) and stats
- `/student/post/new` — Create a tuition requirement (with optional GPS coordinate detection)
- `/student/posts/:postId/applications` — Review applicants, shortlist / accept / reject tutors

### Tutor (Protected)
- `/tutor/dashboard` — Applications, saved tuitions, payment receipts, KYC badge status, replacement credits
- `/tutor/kyc` — Upload private ID/qualification documents (JPG/PNG/WebP/PDF, max 5MB, last 4 digits only)

### Shared & Admin
- `/matches/:id` — Contact card (locked until tutor unlocks accepted match), direct Pay-Per-Unlock checkout + policy summary, mutual demo scheduling/confirmation, and 48h bad-lead dispute report
- `/profile` — Avatar upload/remove, role-specific profile editor, password change, delete account
- `/notifications` — Unread counter, mark read / read-all, delete notifications
- `/admin` — Admin Console protected by server `ADMIN_API_KEY` (overview KPIs, KYC queue, disputes, users, posts, payments)

## Branding Assets
- `public/logo.png` — Transparent logo used in navbar, footer, and auth screens
- `public/favicon.png` — Browser favicon
- `src/index.css` — Centralized `--brand-*` (violet-indigo → sky blue) and `--accent-*` (sunset orange → gold) CSS variables

## Deployment (Vercel / Netlify)
1. Push this repo to GitHub.
2. Import into Vercel or Netlify:
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
3. Set `VITE_API_BASE_URL` to your live `Seekshak.Com_Server` URL.
4. Make sure your deployed frontend domain is listed in the backend's `CORS_ORIGINS` env var.
5. For SPA routing on Netlify, add a `_redirects` rule (`/* /index.html 200`); on Vercel, add a `vercel.json` rewrite to `/index.html`.
