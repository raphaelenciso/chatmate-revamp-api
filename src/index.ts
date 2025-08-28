import express from 'express';

import dotenv from 'dotenv';
import { Server } from 'socket.io';
import http from 'http';
import loaders from './loaders';

// Load environment variables
dotenv.config();

async function startServer() {
  const PORT = process.env.PORT || 3000;
  const app = express();
  const server = http.createServer(app);
  const io: Server = new Server(server, {
    cors: {
      origin: process.env.ALLOWED_ORIGINS?.split(',') || [
        'http://localhost:3000',
      ],
      methods: ['GET', 'POST'],
    },
  });

  await loaders({
    expressApp: app,
    ioServer: io,
  });

  // Start server
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
  });
}

startServer();
