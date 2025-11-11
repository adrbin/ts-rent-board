import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

import { config } from './config';
import logger from './utils/logger';
import { createDatabaseManager } from '@rent-board/database';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { AuthMiddleware } from './middleware/auth';
import { createAuthRoutes } from './routes/auth.routes';

export class App {
  public app: express.Application;
  public server: any;
  public io: SocketIOServer;
  private databaseManager: any;

  constructor() {
    this.app = express();
    this.server = createServer(this.app);
    this.io = new SocketIOServer(this.server, {
      cors: {
        origin: config.cors.origin,
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    this.databaseManager = createDatabaseManager();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeSocketIO();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    // Security middleware
    this.app.use(helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" }
    }));

    // CORS
    this.app.use(cors({
      origin: config.cors.origin,
      credentials: config.cors.credentials,
    }));

    // Compression
    this.app.use(compression());

    // Logging
    this.app.use(morgan('combined', {
      stream: {
        write: (message: string) => logger.info(message.trim()),
      },
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.maxRequests,
      message: {
        success: false,
        error: 'Too many requests from this IP, please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use('/api/', limiter);

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Health check
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Server is healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.nodeEnv,
      });
    });
  }

  private async initializeRoutes(): Promise<void> {
    try {
      // Connect to database
      await this.databaseManager.connect();

      // Initialize services
      const userRepository = this.databaseManager.getUserRepository();
      const cacheService = this.databaseManager.getCacheService();
      const authService = new AuthService(userRepository, cacheService);
      const authController = new AuthController(authService);
      const authMiddleware = new AuthMiddleware(userRepository);

      // Apartment service + controller
      const apartmentRepository = this.databaseManager.getApartmentRepository();
      const apartmentService = new (require('./services/apartment.service').ApartmentService)(apartmentRepository, cacheService);
      const apartmentController = new (require('./controllers/apartment.controller').ApartmentController)(apartmentService);

      // API routes
      this.app.use('/api/auth', createAuthRoutes(authController, authMiddleware));
      this.app.use('/api/apartments', require('./routes/apartment.routes').createApartmentRoutes(apartmentController, authMiddleware));

      // 404 handler
      this.app.use('*', (req, res) => {
        res.status(404).json({
          success: false,
          error: 'Route not found',
          path: req.originalUrl,
        });
      });

      logger.info('Routes initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize routes:', error);
      throw error;
    }
  }

  private initializeSocketIO(): void {
    this.io.on('connection', (socket) => {
      logger.info(`Client connected: ${socket.id}`);

      // Join user-specific room for notifications
      socket.on('join-user-room', (userId: string) => {
        socket.join(`user:${userId}`);
        logger.info(`User ${userId} joined their room`);
      });

      // Join apartment-specific room for real-time updates
      socket.on('join-apartment-room', (apartmentId: string) => {
        socket.join(`apartment:${apartmentId}`);
        logger.info(`Client joined apartment room: ${apartmentId}`);
      });

      // Handle apartment updates
      socket.on('apartment-updated', (data) => {
        socket.to(`apartment:${data.apartmentId}`).emit('apartment-updated', data);
      });

      // Handle new apartment listings
      socket.on('new-apartment', (data) => {
        this.io.emit('new-apartment', data);
      });

      socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
      });
    });

    logger.info('Socket.IO initialized successfully');
  }

  private initializeErrorHandling(): void {
    // Global error handler
    this.app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      logger.error('Unhandled error:', error);

      // Don't leak error details in production
      const message = config.nodeEnv === 'production'
        ? 'Internal server error'
        : error.message;

      res.status(error.status || 500).json({
        success: false,
        error: message,
        ...(config.nodeEnv !== 'production' && { stack: error.stack }),
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      this.shutdown();
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received, shutting down gracefully');
      this.shutdown();
    });
  }

  public async start(): Promise<void> {
    try {
      this.server.listen(config.port, () => {
        logger.info(`Server running on port ${config.port}`);
        logger.info(`Environment: ${config.nodeEnv}`);
        logger.info(`Health check: http://localhost:${config.port}/health`);
      });
    } catch (error) {
      logger.error('Failed to start server:', error);
      throw error;
    }
  }

  private async shutdown(): Promise<void> {
    try {
      logger.info('Shutting down server...');

      // Close HTTP server
      this.server.close(() => {
        logger.info('HTTP server closed');
      });

      // Close Socket.IO server
      this.io.close(() => {
        logger.info('Socket.IO server closed');
      });

      // Disconnect from database
      await this.databaseManager.disconnect();

      logger.info('Server shutdown complete');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown:', error);
      process.exit(1);
    }
  }
}
