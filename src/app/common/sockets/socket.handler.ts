import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from '../helpers/jwt';
import { SocketEvent } from './socket.types';
import { UserModel } from '../../features/user/user.schema';
import { MembershipModel } from '../../features/workspace/workspace.schema';
import { Types } from 'mongoose';

interface AuthSocket extends Socket {
  userId?: string;
}

export const initializeSocketIO = (io: Server): void => {
  io.use(async (socket: AuthSocket, next) => {
    try {
      const token = socket.handshake.auth.token as string;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const payload = verifyAccessToken(token);
      socket.userId = payload.userId;
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthSocket) => {
    console.log(`User connected: ${socket.userId}`);

    socket.on(SocketEvent.JOIN_WORKSPACE, async (workspaceId: string) => {
      try {
        const membership = await MembershipModel.findOne({
          workspaceId: new Types.ObjectId(workspaceId),
          userId: new Types.ObjectId(socket.userId as string),
        });

        if (!membership) {
          socket.emit(SocketEvent.ERROR, { message: 'Access denied' });
          return;
        }

        socket.join(`workspace:${workspaceId}`);
      } catch (error) {
        socket.emit(SocketEvent.ERROR, { message: 'Failed to join workspace' });
      }
    });

    socket.on(SocketEvent.LEAVE_WORKSPACE, (workspaceId: string) => {
      socket.leave(`workspace:${workspaceId}`);
    });

    socket.on(SocketEvent.JOIN_PAGE, async (data: { workspaceId: string; pageId: string }) => {
      try {
        const membership = await MembershipModel.findOne({
          workspaceId: new Types.ObjectId(data.workspaceId),
          userId: new Types.ObjectId(socket.userId as string),
        });

        if (!membership) {
          socket.emit(SocketEvent.ERROR, { message: 'Access denied' });
          return;
        }

        socket.join(`page:${data.pageId}`);
      } catch (error) {
        socket.emit(SocketEvent.ERROR, { message: 'Failed to join page' });
      }
    });

    socket.on(SocketEvent.LEAVE_PAGE, (pageId: string) => {
      socket.leave(`page:${pageId}`);
    });

    socket.on(SocketEvent.USER_EDITING, async (data: { pageId: string }) => {
      try {
        const user = await UserModel.findById(socket.userId);
        if (user) {
          socket.to(`page:${data.pageId}`).emit(SocketEvent.USER_EDITING, {
            userId: socket.userId,
            firstName: user.firstName,
            lastName: user.lastName,
            pageId: data.pageId,
          });
        }
      } catch (error) {
        console.error('Error broadcasting editing status:', error);
      }
    });

    socket.on(SocketEvent.USER_STOPPED_EDITING, (data: { pageId: string }) => {
      socket.to(`page:${data.pageId}`).emit(SocketEvent.USER_STOPPED_EDITING, {
        userId: socket.userId,
        pageId: data.pageId,
      });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
    });
  });
};

export const emitToWorkspace = (
  io: Server,
  workspaceId: string,
  event: SocketEvent,
  data: unknown
): void => {
  io.to(`workspace:${workspaceId}`).emit(event, data);
};

export const emitToPage = (
  io: Server,
  pageId: string,
  event: SocketEvent,
  data: unknown
): void => {
  io.to(`page:${pageId}`).emit(event, data);
};
