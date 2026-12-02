import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { uploadDir } from './middleware/upload.js';
import { seedDatabase } from './seed.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import tenderRoutes from './routes/tenders.js';
import orderRoutes from './routes/orders.js';
import creditRoutes from './routes/credits.js';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      if (allowedOrigins.includes(cleanOrigin) || cleanOrigin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'N Green Industrial Ecology OS API' });
});

app.get('/api/ping', (_req, res) => {
  res.status(200).json({
    status: 'alive',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tenders', tenderRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/credits', creditRoutes);

app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

connectDB()
  .then(async ({ inMemory }) => {
    await seedDatabase({ force: inMemory });
    app.listen(PORT, () => {
      console.log(`[Server] N Green API listening on http://localhost:${PORT}`);

      const keepAliveUrl = process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL;
      if (keepAliveUrl) {
        const pingTarget = `${keepAliveUrl.replace(/\/$/, '')}/api/ping`;
        setInterval(async () => {
          try {
            const res = await fetch(pingTarget);
            console.log(`[KeepAlive] Pinged ${pingTarget} -> ${res.status}`);
          } catch (err) {
            console.warn(`[KeepAlive] Ping failed: ${err.message}`);
          }
        }, 14 * 60 * 1000);
      }
    });
  })
  .catch((err) => {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  });
