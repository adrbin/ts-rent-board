import { UserRepository, CacheService } from '@rent-board/database';
import { User, RegisterRequest, LoginRequest, AuthResponse } from '@rent-board/shared';
import { JWTService } from '../utils/jwt';
import { PasswordService } from '../utils/password';
import { RedisCacheService } from '@rent-board/database';
import logger from '../utils/logger';

export class AuthService {
  constructor(
    private userRepository: UserRepository,
    private cacheService: CacheService
  ) {}

  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(data.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Validate password
      const passwordValidation = PasswordService.validatePassword(data.password);
      if (!passwordValidation.isValid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }

      // Hash password
      const hashedPassword = await PasswordService.hashPassword(data.password);

      // Create user
      const userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
        email: data.email,
        password: hashedPassword,
        role: 'user',
        profile: data.profile,
        preferences: {
          notifications: true,
          favoriteLocations: [],
        },
      };

      const user = await this.userRepository.create(userData);

      // Generate tokens
      const accessToken = JWTService.generateAccessToken(user);
      const refreshToken = JWTService.generateRefreshToken(user.id);

      // Cache user data
      await this.cacheService.set(
        RedisCacheService.getUserKey(user.id),
        user,
        1800 // 30 minutes
      );

      logger.info(`User registered successfully: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          profile: user.profile,
          preferences: user.preferences,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await this.userRepository.findByEmail(data.email);
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Verify password
      const isPasswordValid = await PasswordService.comparePassword(data.password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Generate tokens
      const accessToken = JWTService.generateAccessToken(user);
      const refreshToken = JWTService.generateRefreshToken(user.id);

      // Cache user data
      await this.cacheService.set(
        RedisCacheService.getUserKey(user.id),
        user,
        1800 // 30 minutes
      );

      logger.info(`User logged in successfully: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          profile: user.profile,
          preferences: user.preferences,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      // Verify refresh token
      const payload = JWTService.verifyRefreshToken(refreshToken);

      // Find user
      const user = await this.userRepository.findById(payload.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Generate new tokens
      const newAccessToken = JWTService.generateAccessToken(user);
      const newRefreshToken = JWTService.generateRefreshToken(user.id);

      // Update cache
      await this.cacheService.set(
        RedisCacheService.getUserKey(user.id),
        user,
        1800 // 30 minutes
      );

      logger.info(`Token refreshed for user: ${user.email}`);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      logger.error('Token refresh error:', error);
      throw new Error('Invalid refresh token');
    }
  }

  async logout(userId: string): Promise<void> {
    try {
      // Remove user from cache
      await this.cacheService.delete(RedisCacheService.getUserKey(userId));

      logger.info(`User logged out: ${userId}`);
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      // Get user
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await PasswordService.comparePassword(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password
      const passwordValidation = PasswordService.validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }

      // Hash new password
      const hashedNewPassword = await PasswordService.hashPassword(newPassword);

      // Update password
      await this.userRepository.updatePassword(userId, hashedNewPassword);

      // Update cache
      const updatedUser = { ...user, password: hashedNewPassword };
      await this.cacheService.set(
        RedisCacheService.getUserKey(userId),
        updatedUser,
        1800 // 30 minutes
      );

      logger.info(`Password changed for user: ${user.email}`);
    } catch (error) {
      logger.error('Password change error:', error);
      throw error;
    }
  }

  async getUserFromCache(userId: string): Promise<User | null> {
    try {
      return await this.cacheService.get<User>(RedisCacheService.getUserKey(userId));
    } catch (error) {
      logger.error('Get user from cache error:', error);
      return null;
    }
  }
}
