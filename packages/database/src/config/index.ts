import { DatabaseConfig } from '../interfaces';

export const getDatabaseConfig = (): DatabaseConfig => {
  // Allow a feature flag override `FEATURE_DB` to choose database during development
  const featureDb = process.env.FEATURE_DB as 'mongodb' | 'postgresql' | undefined;
  const dbTypeEnv = process.env.DATABASE_TYPE as 'mongodb' | 'postgresql' | undefined;
  const dbType = featureDb || dbTypeEnv || 'mongodb'; // default to mongodb for local dev

  const connectionString = process.env.DATABASE_URL || process.env.MONGODB_URL || process.env.POSTGRES_URL || '';

  if (!connectionString) {
    throw new Error('DATABASE_URL (or MONGODB_URL / POSTGRES_URL) environment variable is required');
  }

  return {
    type: dbType,
    connectionString,
    options: {
      ...(dbType === 'mongodb' && {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }),
      ...(dbType === 'postgresql' && {
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      }),
    },
  };
};

export const getRedisConfig = () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || '0'),
});

export const getCacheConfig = () => ({
  defaultTTL: parseInt(process.env.CACHE_DEFAULT_TTL || '3600'), // 1 hour
  userTTL: parseInt(process.env.CACHE_USER_TTL || '1800'), // 30 minutes
  listingTTL: parseInt(process.env.CACHE_LISTING_TTL || '600'), // 10 minutes
});
