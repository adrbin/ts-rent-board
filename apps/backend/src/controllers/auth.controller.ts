import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { createApiResponse } from '@rent-board/shared';
import logger from '../utils/logger';

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const authResponse = await this.authService.register(req.body);
      
      res.status(201).json(createApiResponse(authResponse, true, 'User registered successfully'));
    } catch (error) {
      logger.error('Registration controller error:', error);
      
      const message = error instanceof Error ? error.message : 'Registration failed';
      res.status(400).json(createApiResponse(null, false, message));
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const authResponse = await this.authService.login(req.body);
      
      res.status(200).json(createApiResponse(authResponse, true, 'Login successful'));
    } catch (error) {
      logger.error('Login controller error:', error);
      
      const message = error instanceof Error ? error.message : 'Login failed';
      res.status(401).json(createApiResponse(null, false, message));
    }
  };

  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        res.status(400).json(createApiResponse(null, false, 'Refresh token is required'));
        return;
      }

      const tokens = await this.authService.refreshToken(refreshToken);
      
      res.status(200).json(createApiResponse(tokens, true, 'Token refreshed successfully'));
    } catch (error) {
      logger.error('Token refresh controller error:', error);
      
      const message = error instanceof Error ? error.message : 'Token refresh failed';
      res.status(401).json(createApiResponse(null, false, message));
    }
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json(createApiResponse(null, false, 'Authentication required'));
        return;
      }

      await this.authService.logout(req.user.userId);
      
      res.status(200).json(createApiResponse(null, true, 'Logout successful'));
    } catch (error) {
      logger.error('Logout controller error:', error);
      
      const message = error instanceof Error ? error.message : 'Logout failed';
      res.status(500).json(createApiResponse(null, false, message));
    }
  };

  changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json(createApiResponse(null, false, 'Authentication required'));
        return;
      }

      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        res.status(400).json(createApiResponse(null, false, 'Current password and new password are required'));
        return;
      }

      await this.authService.changePassword(req.user.userId, currentPassword, newPassword);
      
      res.status(200).json(createApiResponse(null, true, 'Password changed successfully'));
    } catch (error) {
      logger.error('Change password controller error:', error);
      
      const message = error instanceof Error ? error.message : 'Password change failed';
      res.status(400).json(createApiResponse(null, false, message));
    }
  };

  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json(createApiResponse(null, false, 'Authentication required'));
        return;
      }

      // Try to get user from cache first
      let user = await this.authService.getUserFromCache(req.user.userId);
      
      if (!user) {
        // If not in cache, get from database
        const { createDatabaseManager } = await import('@rent-board/database');
        const dbManager = createDatabaseManager();
        const userRepository = dbManager.getUserRepository();
        user = await userRepository.findById(req.user.userId);
        
        if (!user) {
          res.status(404).json(createApiResponse(null, false, 'User not found'));
          return;
        }
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      
      res.status(200).json(createApiResponse(userWithoutPassword, true, 'Profile retrieved successfully'));
    } catch (error) {
      logger.error('Get profile controller error:', error);
      
      const message = error instanceof Error ? error.message : 'Failed to retrieve profile';
      res.status(500).json(createApiResponse(null, false, message));
    }
  };
}
