// Export all interfaces
export * from './interfaces';

// Export configuration
export * from './config';

// Export repositories
export * from './repositories/mongodb';
export * from './repositories/postgresql';

// Export services
export * from './services/redis-cache';

// Export connection manager
export * from './connection';

// Provide a convenience factory export so consumers can call createDatabaseManager()
export { createDatabaseManager } from './connection';
