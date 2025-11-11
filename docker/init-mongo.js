// MongoDB initialization script
db = db.getSiblingDB('rent_board');

// Create collections
db.createCollection('users');
db.createCollection('apartments');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ createdAt: 1 });

db.apartments.createIndex({ ownerId: 1 });
db.apartments.createIndex({ status: 1 });
db.apartments.createIndex({ 'location.city': 1 });
db.apartments.createIndex({ price: 1 });
db.apartments.createIndex({ createdAt: -1 });
db.apartments.createIndex({ 
  'location.coordinates': '2dsphere' 
});

// Create text index for search
db.apartments.createIndex({
  title: 'text',
  description: 'text',
  'location.address': 'text',
  'location.city': 'text'
});

print('MongoDB initialization completed');
