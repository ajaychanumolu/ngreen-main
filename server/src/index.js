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

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'N Green Industrial Ecology OS API' });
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
    if (inMemory) {
      await seedDatabase({ force: true });
    }
    app.listen(PORT, () => {
      console.log(`[Server] N Green API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  });
