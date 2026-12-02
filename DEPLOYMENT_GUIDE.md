# N Green MVP — Production Deployment & Environment Guide

## 1. Best Preferred Stack to Launch & Hand Over to Client
For a fast, reliable, low-cost (free-tier friendly) MVP launch that you can share with a client via a live HTTPS URL:

| Layer | Recommended Platform | Why |
|---|---|---|
| **Database** | **MongoDB Atlas** (Free M0 Cluster) | Persistent cloud MongoDB (avoids in-memory reset on server restart) |
| **Backend API (`server/`)** | **Render** (Web Service) or **Railway** | Native Node.js support, auto-deploys from GitHub `main` branch |
| **Frontend (`client/`)** | **Vercel** | Fastest Vite/React CDN, automatic HTTPS, zero-config SPA routing via `client/vercel.json` |

> **Important Note for Client Handover:** On Render's free tier, the backend sleeps after 15 minutes of inactivity (first request takes ~30s to wake up). For a smooth client demo, either upgrade Render to the **$7/mo Starter** plan (always-on) or use **Railway** (\$5/mo credit).

---

## 2. Required `.env` Credentials

### Backend (`server/.env` / Render Environment Variables)
| Variable | Example Value | Where to Get It |
|---|---|---|
| `PORT` | `5000` | Render sets `PORT` automatically; use `5000` locally |
| `MONGODB_URI` | `mongodb+srv://ngreen_admin:<PASSWORD>@cluster0.xxxxx.mongodb.net/ngreen_mvp?retryWrites=true&w=majority` | MongoDB Atlas → Connect → Drivers |
| `JWT_SECRET` | `<64-char random hex string>` | Generate via `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CLIENT_URL` | `https://ngreen-platform.vercel.app` | Your deployed Vercel frontend URL (no trailing slash) |

### Frontend (`client/.env` / Vercel Environment Variables)
| Variable | Example Value | Purpose |
|---|---|---|
| `VITE_API_URL` | `https://ngreen-api.onrender.com` | Your deployed Render/Railway backend URL (no trailing slash) |

---

## 3. Step-by-Step Deployment

### Step A: Set Up MongoDB Atlas (5 mins)
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas) and deploy an **M0 Free** cluster (Mumbai `ap-south-1` region recommended for India).
2. Under **Database Access**, create a database user (e.g. `ngreen_admin`) with Read/Write permissions and save the password.
3. Under **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere) so Render/Railway can connect.
4. Copy the connection string (`mongodb+srv://...`) and replace `<password>` with your user password.

### Step B: Deploy Backend (`server/`) on Render
1. Go to [render.com](https://render.com) → **New +** → **Web Service** → Connect GitHub repo `ajaychanumolu/ngreen-main`.
2. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add the 4 environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT=5000`).
4. Deploy and copy your live backend URL (e.g., `https://ngreen-api.onrender.com`).
5. **Keep Render Alive (No Cold-Start Sleep):**
   - The backend exposes a lightweight `GET /api/ping` endpoint (and auto-pings `RENDER_EXTERNAL_URL` / `KEEP_ALIVE_URL` every 14 minutes).
   - For guaranteed 24/7 uptime on Render's free tier, add a free monitor on [cron-job.org](https://cron-job.org) or [uptimerobot.com](https://uptimerobot.com) to hit `https://ngreen-api.onrender.com/api/ping` every **10 minutes**.
6. **Seed the Atlas database once** from Render's Shell tab (or locally with `MONGODB_URI` set in `server/.env`):
   ```bash
   npm run seed
   ```
   Verify health at `https://ngreen-api.onrender.com/api/health`.

### Step C: Deploy Frontend (`client/`) on Vercel
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import `ajaychanumolu/ngreen-main`.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable:
   - `VITE_API_URL` = `https://ngreen-api.onrender.com`
4. Deploy! Copy your Vercel URL (e.g., `https://ngreen-platform.vercel.app`) and update `CLIENT_URL` on Render to match it (then redeploy/restart Render so CORS allows the Vercel origin).

---

## 4. Client Handover Checklist
- Share the live Vercel URL (`/login`).
- Share the 4 demo role credentials (or let them use the **1-Click Demo Role Switcher** on `/login`, password `Demo@123`):
  - **Admin:** `admin@ngreen.in`
  - **Vendor:** `vendor@ecoresin.in`
  - **Manufacturer:** `mfr@greenpack.in`
  - **Recycler:** `recycler@ecocompost.in`
- Walk through the two core end-to-end flows:
  1. **Tender Flow:** Admin floats Tender → Vendor submits sealed bid → Admin compares L1/L2 & awards PO → Vendor dispatches RM → Manufacturer logs QC & QR batch → Marks Dispatched.
  2. **Plastic Credit Flow:** Recycler mints CPCB credit batch → Admin approves to Marketplace → Vendor buys credits → Recycler approves & transfers → Vendor prints CPCB Certificate from Wallet.
