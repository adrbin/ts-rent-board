import { Request, Response, NextFunction } from 'express';
import { JWTService, JWTPayload } from '../utils/jwt';
import { UserRepository } from '@rent-board/database';
import { createApiResponse } from '@rent-board/shared';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export class AuthMiddleware {
  constructor(private userRepository: UserRepository) {}

  authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json(createApiResponse(null, false, 'Access token required'));
        return;
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix
      
      try {
        const payload = JWTService.verifyAccessToken(token);
        
        // Verify user still exists
        const user = await this.userRepository.findById(payload.userId);
        if (!user) {
          res.status(401).json(createApiResponse(null, false, 'User not found'));
          return;
        }

        req.user = payload;
        next();
      } catch (error) {
        res.status(401).json(createApiResponse(null, false, 'Invalid or expired token'));
        return;
      }
    } catch (error) {
      console.error('Authentication error:', error);
      res.status(500).json(createApiResponse(null, false, 'Authentication failed'));
      return;
    }
  };

  authorize = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json(createApiResponse(null, false, 'Authentication required'));
        return;
      }

      if (!roles.includes(req.user.role)) {
        res.status(403).json(createApiResponse(null, false, 'Insufficient permissions'));
        return;
      }

      next();
    };
  };

  optionalAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        next();
        return;
      }

      const token = authHeader.substring(7);
      
      try {
        const payload = JWTService.verifyAccessToken(token);
        const user = await this.userRepository.findById(payload.userId);
        
        if (user) {
          req.user = payload;
        }
      } catch (error) {
        // Ignore token errors for optional auth
      }

      next();
    } catch (error) {
      next();
    }
  };

  requireOwnership = (resourceOwnerField: string = 'ownerId') => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json(createApiResponse(null, false, 'Authentication required'));
        return;
      }

      // Admin can access any resource
      if (req.user.role === 'admin') {
        next();
        return;
      }

      // Check if user owns the resource
      const resourceOwnerId = req.params[resourceOwnerField] || req.body[resourceOwnerField];
      
      if (resourceOwnerId !== req.user.userId) {
        res.status(403).json(createApiResponse(null, false, 'Access denied: You can only access your own resources'));
        return;
      }

      next();
    };
  };
}
