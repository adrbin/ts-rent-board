import { User, ApartmentListing, ApartmentSearchFilters, SearchParams } from '@rent-board/shared';

export interface DatabaseConfig {
  type: 'mongodb' | 'postgresql';
  connectionString: string;
  options?: any;
}

export interface Repository<T> {
  findById(id: string): Promise<T | null>;
  findMany(filter?: Partial<T>): Promise<T[]>;
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
  count(filter?: Partial<T>): Promise<number>;
}

export interface UserRepository extends Repository<User> {
  findByEmail(email: string): Promise<User | null>;
  updatePassword(id: string, hashedPassword: string): Promise<boolean>;
}

export interface ApartmentRepository extends Repository<ApartmentListing> {
  findByOwner(ownerId: string): Promise<ApartmentListing[]>;
  search(params: SearchParams): Promise<{ listings: ApartmentListing[]; total: number }>;
  findByStatus(status: string): Promise<ApartmentListing[]>;
  findByLocation(city: string): Promise<ApartmentListing[]>;
}

export interface CacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  clear(): Promise<void>;
}

export interface DatabaseConnection {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
  getRepository<T>(name: string): Repository<T>;
}
