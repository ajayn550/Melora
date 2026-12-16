import http from 'node:http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server as SocketIOServer } from 'socket.io';

import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './utils/seedDatabase.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { setSocketIO } from './services/notificationService.js';
import { setMessageSocketIO } from './controllers/messageController.js';
import { registerSocketHandlers } from './socket/socketHandler.js';

import authRoutes from './routes/authRoutes.js';
import sellerRoutes from './routes/sellerRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import customRequestRoutes from './routes/customRequestRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const corsOriginValidator = (origin, callback) => {
  // Allow tools/Postman (no origin), configured origins, or any localhost Vite dev port
  if (
    !origin ||
    configuredOrigins.includes(origin) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    return callback(null, true);
  }
  return callback(new Error(`Origin ${origin} not allowed by CORS`));
};

const io = new SocketIOServer(server, {
  cors: {
    origin: corsOriginValidator,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  },
});

setSocketIO(io);
setMessageSocketIO(io);
registerSocketHandlers(io);

app.use(
  cors({
    origin: corsOriginValidator,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'MELORA Backend API',
    timestamp: new Date().toISOString(),
  });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sellers', sellerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/custom-requests', customRequestRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  await seedDatabaseIfEmpty();

  server.listen(PORT, () => {
    console.log(`MELORA Backend server running on http://localhost:${PORT}`);
  });
}

startServer();
