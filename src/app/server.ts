import express, { Application } from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';

import { env } from './common/config/env';
import { connectDB } from './common/config/db';
import { router } from './router';
import { globalErrorHandler } from './common/middlewares/error.middleware';
import cookieParser from 'cookie-parser';
import { initializeSocketIO } from './common/sockets/socket.handler';

const app: Application = express();
const httpServer = createServer(app);

export const io = new SocketIOServer(httpServer, {
  cors: {
    origin: env.CLIENT_URL,
    credentials: true,
  },
});

app.use(helmet());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api', router);
app.use('/uploads', express.static('uploads'));

app.use(globalErrorHandler);

initializeSocketIO(io);

const startServer = async (): Promise<void> => {
  await connectDB();

  httpServer.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
    console.log(`WebSocket server initialized`);
  });
};

void startServer();
