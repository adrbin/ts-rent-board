import mongoose from 'mongoose';
import { Pool } from 'pg';
import { DatabaseConfig, DatabaseConnection, UserRepository, ApartmentRepository, CacheService } from '../interfaces';
import { MongoDBUserRepository, MongoDBApartmentRepository } from '../repositories/mongodb';
import { PostgreSQLUserRepository, PostgreSQLApartmentRepository } from '../repositories/postgresql';
import { RedisCacheService } from '../services/redis-cache';

export class DatabaseManager implements DatabaseConnection {
  private config: DatabaseConfig;
  private userRepository!: UserRepository;
  private apartmentRepository!: ApartmentRepository;
  private cacheService: CacheService;
  private pgPool?: Pool;

  constructor(config: DatabaseConfig) {
    this.config = config;
    this.cacheService = new RedisCacheService();
  }

  async connect(): Promise<void> {
    try {
      // Connect to cache first
      if ('connect' in this.cacheService) {
        await (this.cacheService as any).connect();
      }

      if (this.config.type === 'mongodb') {
        await this.connectMongoDB();
      } else if (this.config.type === 'postgresql') {
        await this.connectPostgreSQL();
      } else {
        throw new Error(`Unsupported database type: ${this.config.type}`);
      }

      console.log(`Connected to ${this.config.type} database`);
    } catch (error) {
      console.error('Database connection error:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.config.type === 'mongodb') {
        await mongoose.disconnect();
      } else if (this.config.type === 'postgresql' && this.pgPool) {
        await this.pgPool.end();
      }

      if ('disconnect' in this.cacheService) {
        await (this.cacheService as any).disconnect();
      }
      console.log('Disconnected from database');
    } catch (error) {
      console.error('Database disconnection error:', error);
    }
  }

  isConnected(): boolean {
    if (this.config.type === 'mongodb') {
      return mongoose.connection.readyState === 1;
    } else if (this.config.type === 'postgresql') {
      return this.pgPool !== undefined;
    }
    return false;
  }

  getRepository<T>(name: string): any {
    switch (name) {
      case 'user':
        return this.userRepository;
      case 'apartment':
        return this.apartmentRepository;
      case 'cache':
        return this.cacheService;
      default:
        throw new Error(`Repository ${name} not found`);
    }
  }

  getUserRepository(): UserRepository {
    return this.userRepository;
  }

  getApartmentRepository(): ApartmentRepository {
    return this.apartmentRepository;
  }

  getCacheService(): CacheService {
    return this.cacheService;
  }

  private async connectMongoDB(): Promise<void> {
    await mongoose.connect(this.config.connectionString, this.config.options);
    
    this.userRepository = new MongoDBUserRepository();
    this.apartmentRepository = new MongoDBApartmentRepository();
  }

  private async connectPostgreSQL(): Promise<void> {
    this.pgPool = new Pool({
      connectionString: this.config.connectionString,
      ...this.config.options,
    });

    // Test the connection
    const client = await this.pgPool.connect();
    try {
      await client.query('SELECT NOW()');
    } finally {
      client.release();
    }

    this.userRepository = new PostgreSQLUserRepository(this.pgPool);
    this.apartmentRepository = new PostgreSQLApartmentRepository(this.pgPool);
  }
}

// Factory function to create database manager
export function createDatabaseManager(): DatabaseManager {
  const config = require('../config').getDatabaseConfig();
  return new DatabaseManager(config);
}
