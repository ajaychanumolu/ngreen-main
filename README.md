# ngreen-main

**N Green Unified Aggregation, Tender & Plastic Credit Platform (MERN MVP)** — Industrial Ecology OS.

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Start both backend (`:5000`) and frontend (`:5173`):
   ```bash
   npm run dev
   ```
   > If no local MongoDB is running on `127.0.0.1:27017`, the server automatically starts an in-memory MongoDB instance and seeds all demo data.
3. Open `http://localhost:5173/login` and use the **1-Click Demo Role Switcher** (`Demo@123`):
   - Admin: `admin@ngreen.in`
   - Vendor: `vendor@ecoresin.in`
   - Manufacturer: `mfr@greenpack.in`
   - Recycler: `recycler@ecocompost.in`

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for production hosting, `.env` credentials, and client handover instructions.
