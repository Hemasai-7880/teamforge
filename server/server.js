import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import userRoutes from './routes/userRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

import User from './models/User.js';
import ChatMessage from './models/ChatMessage.js';
import { isUserTeamMember } from './controllers/chatController.js';

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Connect to Database & Seed default student
connectDB().then(() => {
  import('./seed.js').then(({ seedDemoUser }) => seedDemoUser());
});

// Dynamic CORS matching all local development origins (5173, 5174, 5175, 3000, 127.0.0.1, etc.)
const isOriginAllowed = (origin) => {
  if (!origin) return true; // non-browser clients (curl, Postman, server-to-server)
  const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin);
  if (isLocalhost) return true;
  if (CLIENT_URL && origin === CLIENT_URL) return true;
  if (process.env.NODE_ENV !== 'production') return true;
  return false;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not permitted by CORS`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Setup Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Blocked by Socket.IO CORS'));
      }
    },
    credentials: true,
  },
});

// Socket.IO Authentication Middleware
io.use(async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }

    const secret = process.env.JWT_SECRET || 'teamforge_jwt_secret_dev_key_2026_secure';
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(new Error('Authentication error: User not found'));
    }

    socket.user = user;
    return next();
  } catch (error) {
    return next(new Error('Authentication error: Invalid or expired token'));
  }
});

// Socket.IO Event Handlers
io.on('connection', (socket) => {
  console.log(`[Socket.IO] Student connected: ${socket.user.name} (${socket.id})`);

  // Join private project chat room (Membership verified!)
  socket.on('join_project_chat', async ({ projectId }) => {
    try {
      if (!projectId) return;

      const isMember = await isUserTeamMember(projectId, socket.user._id);
      if (!isMember) {
        socket.emit('chat_error', {
          message: 'Access denied: You must be an accepted team member to join this chat room.',
        });
        return;
      }

      const room = `project:${projectId}`;
      socket.join(room);
      console.log(`[Socket.IO] ${socket.user.name} joined room: ${room}`);

      socket.emit('joined_room', {
        projectId,
        room,
        user: { id: socket.user._id, name: socket.user.name },
      });
    } catch (err) {
      console.error('[Socket Join Error]', err);
    }
  });

  // Leave project chat room
  socket.on('leave_project_chat', ({ projectId }) => {
    if (projectId) {
      socket.leave(`project:${projectId}`);
    }
  });

  // Send message in project chat (Membership verified!)
  socket.on('send_message', async ({ projectId, content }) => {
    try {
      if (!projectId || !content || !content.trim()) return;

      const isMember = await isUserTeamMember(projectId, socket.user._id);
      if (!isMember) {
        socket.emit('chat_error', {
          message: 'Access denied: You are not authorized to send messages in this project.',
        });
        return;
      }

      const newMessage = await ChatMessage.create({
        project: projectId,
        sender: socket.user._id,
        content: content.trim(),
      });

      const populatedMessage = await ChatMessage.findById(newMessage._id).populate(
        'sender',
        'name email branch academicYear role'
      );

      // Broadcast to all team members in the project room
      io.to(`project:${projectId}`).emit('new_message', populatedMessage);
    } catch (err) {
      console.error('[Socket Send Message Error]', err);
      socket.emit('chat_error', { message: 'Failed to send message' });
    }
  });

  // Typing indicators
  socket.on('typing', ({ projectId }) => {
    socket.to(`project:${projectId}`).emit('user_typing', {
      userId: socket.user._id,
      name: socket.user.name,
    });
  });

  socket.on('stop_typing', ({ projectId }) => {
    socket.to(`project:${projectId}`).emit('user_stop_typing', {
      userId: socket.user._id,
    });
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Student disconnected: ${socket.user.name}`);
  });
});

// Health Check API
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const statusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    status: 'ok',
    app: 'TeamForge API',
    version: '1.3.0',
    phase: 'Phase 4 - Team Members, Invitations & Real-Time Collaboration',
    database: statusMap[dbStatus] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chat', chatRoutes);

// Root API welcome endpoint
app.get('/', (req, res) => {
  res.send('TeamForge API is active. Access /api/health for system status.');
});

// Global 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route ${req.originalUrl} not found`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Start Server with HTTP and Socket.IO
server.listen(PORT, () => {
  console.log(`[TeamForge Server] Running with Socket.IO on http://localhost:${PORT}`);
  console.log(`[TeamForge Server] Health check available at http://localhost:${PORT}/api/health`);
});

export { app, server, io };
export default app;
