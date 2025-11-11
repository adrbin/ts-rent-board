import { createClient, RedisClientType } from 'redis';
import { CacheService } from '../interfaces';
import { getRedisConfig } from '../config';

export class RedisCacheService implements CacheService {
  private client: RedisClientType;

  constructor() {
    const config = getRedisConfig();
    this.client = createClient({
      socket: {
        host: config.host,
        port: config.port,
      },
      password: config.password,
      database: config.db,
    });

    this.client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    this.client.on('connect', () => {
      console.log('Connected to Redis');
    });
  }

  async connect(): Promise<void> {
    if (!this.client.isOpen) {
      await this.client.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.client.isOpen) {
      await this.client.disconnect();
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      if (ttl) {
        await this.client.setEx(key, ttl, serializedValue);
      } else {
        await this.client.set(key, serializedValue);
      }
    } catch (error) {
      console.error('Redis SET error:', error);
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (error) {
      console.error('Redis DELETE error:', error);
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Redis EXISTS error:', error);
      return false;
    }
  }

  async clear(): Promise<void> {
    try {
      await this.client.flushDb();
    } catch (error) {
      console.error('Redis CLEAR error:', error);
    }
  }

  // Cache key generators
  static getUserKey(userId: string): string {
    return `user:${userId}`;
  }

  static getApartmentKey(apartmentId: string): string {
    return `apartment:${apartmentId}`;
  }

  static getSearchKey(query: string, filters: any): string {
    const filterString = JSON.stringify(filters || {});
    return `search:${Buffer.from(query + filterString).toString('base64')}`;
  }

  static getApartmentListKey(ownerId?: string, status?: string): string {
    if (ownerId) return `apartments:owner:${ownerId}`;
    if (status) return `apartments:status:${status}`;
    return 'apartments:all';
  }
}
