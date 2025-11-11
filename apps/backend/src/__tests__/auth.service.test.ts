import { AuthService } from '../services/auth.service';
import { UserRepository, CacheService } from '@rent-board/database';
import { RegisterRequest, LoginRequest } from '@rent-board/shared';

// Mock dependencies
jest.mock('@rent-board/database');
jest.mock('../utils/logger');

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<UserRepository>;
  let mockCacheService: jest.Mocked<CacheService>;

  beforeEach(() => {
    mockUserRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updatePassword: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    } as any;

    mockCacheService = {
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
      exists: jest.fn(),
      clear: jest.fn(),
    } as any;

    authService = new AuthService(mockUserRepository, mockCacheService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const validRegisterData: RegisterRequest = {
      email: 'test@example.com',
      password: 'ValidPass123!',
      profile: {
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      },
    };

    it('should register a new user successfully', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue({
        id: 'user-id',
        email: validRegisterData.email,
        password: 'hashed-password',
        role: 'user' as const,
        profile: validRegisterData.profile,
        preferences: {
          notifications: true,
          favoriteLocations: [],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockCacheService.set.mockResolvedValue();

      // Act
      const result = await authService.register(validRegisterData);

      // Assert
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe(validRegisterData.email);
      expect(result.user.role).toBe('user');
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(validRegisterData.email);
      expect(mockUserRepository.create).toHaveBeenCalled();
      expect(mockCacheService.set).toHaveBeenCalled();
    });

    it('should throw error if user already exists', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue({
        id: 'existing-user-id',
        email: validRegisterData.email,
        password: 'hashed-password',
        role: 'user' as const,
        profile: validRegisterData.profile,
        preferences: {
          notifications: true,
          favoriteLocations: [],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Act & Assert
      await expect(authService.register(validRegisterData)).rejects.toThrow(
        'User with this email already exists'
      );
    });

    it('should throw error for invalid password', async () => {
      // Arrange
      const invalidPasswordData = {
        ...validRegisterData,
        password: 'weak',
      };
      mockUserRepository.findByEmail.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.register(invalidPasswordData)).rejects.toThrow(
        'Password validation failed'
      );
    });
  });

  describe('login', () => {
    const validLoginData: LoginRequest = {
      email: 'test@example.com',
      password: 'ValidPass123!',
    };

    const mockUser = {
      id: 'user-id',
      email: validLoginData.email,
      password: 'hashed-password',
      role: 'user' as const,
      profile: {
        firstName: 'John',
        lastName: 'Doe',
      },
      preferences: {
        notifications: true,
        favoriteLocations: [],
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should login user successfully with valid credentials', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockCacheService.set.mockResolvedValue();

      // Mock bcrypt compare
      const bcrypt = require('bcryptjs');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

      // Act
      const result = await authService.login(validLoginData);

      // Assert
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe(validLoginData.email);
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(validLoginData.email);
      expect(mockCacheService.set).toHaveBeenCalled();
    });

    it('should throw error for non-existent user', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.login(validLoginData)).rejects.toThrow(
        'Invalid email or password'
      );
    });

    it('should throw error for invalid password', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      // Mock bcrypt compare
      const bcrypt = require('bcryptjs');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      // Act & Assert
      await expect(authService.login(validLoginData)).rejects.toThrow(
        'Invalid email or password'
      );
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      // Arrange
      const userId = 'user-id';
      mockCacheService.delete.mockResolvedValue();

      // Act
      await authService.logout(userId);

      // Assert
      expect(mockCacheService.delete).toHaveBeenCalled();
    });
  });
});
