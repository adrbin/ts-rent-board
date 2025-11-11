# 🏗️ Apartment Rent Board App - Architecture Plan

## 📋 **Architecture Overview**

**Tech Stack:**
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Express.js + TypeScript + Node.js
- **Database**: MongoDB/PostgreSQL (feature flag controlled)
- **Cache**: Redis
- **Authentication**: JWT with extensible design for OAuth
- **File Storage**: Local S3 simulation (MinIO) for development
- **Real-time**: Socket.io
- **Containerization**: Docker + Docker Compose
- **Testing**: Jest + React Testing Library + Supertest

## 🏛️ **Project Structure**
```
ts-rent-board/
├── apps/
│   ├── frontend/          # React app
│   └── backend/           # Express.js API
├── packages/
│   ├── shared/            # Shared types and utilities
│   └── database/          # Database abstraction layer
├── docker/
│   ├── docker-compose.yml
│   ├── Dockerfile.frontend
│   └── Dockerfile.backend
├── docs/                  # Architecture documentation
└── tests/                 # Integration tests
```

## 🔧 **Key Architecture Decisions**

### 1. Database Abstraction Layer
- Create a unified interface for MongoDB and PostgreSQL
- Use Repository pattern with feature flag switching
- Support for easy migration between databases

### 2. Authentication Strategy
- JWT-based with refresh tokens
- Role-based access control (RBAC)
- Extensible design for OAuth providers (Google, GitHub, etc.)
- User service abstraction for easy provider switching

### 3. File Upload Strategy
- Local development: MinIO (S3-compatible)
- Production: AWS S3
- Image processing and optimization
- Multiple image support per listing

### 4. Real-time Features
- Socket.io for WebSocket connections
- Room-based subscriptions (by location, user preferences)
- Real-time notifications for new listings, updates

## 📊 **Data Models**

### User Model
```typescript
interface User {
  id: string;
  email: string;
  password: string; // hashed
  role: 'user' | 'admin';
  profile: {
    firstName: string;
    lastName: string;
    phone?: string;
  };
  preferences: {
    notifications: boolean;
    favoriteLocations: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### Apartment Listing Model
```typescript
interface ApartmentListing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  location: {
    address: string;
    city: string;
    coordinates: [number, number];
  };
  details: {
    bedrooms: number;
    bathrooms: number;
    area: number;
    floor: number;
    totalFloors: number;
    furnished: boolean;
    parking: boolean;
    balcony: boolean;
  };
  images: string[]; // S3 URLs
  ownerId: string;
  status: 'active' | 'rented' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}
```

## 🧪 **Testing Strategy (TDD Approach)**

### Backend Testing
- Unit tests for business logic
- Integration tests for API endpoints
- Database tests with test containers
- Authentication flow tests

### Frontend Testing
- Component unit tests
- Integration tests for user flows
- E2E tests for critical paths
- Context and state management tests

## 📅 **Development Workflow**

### Phase 1: Foundation (Week 1)
- Project setup with Docker
- Database abstraction layer
- Basic authentication system
- Core API endpoints

### Phase 2: Core Features (Week 2)
- User registration/login
- Apartment listing CRUD
- Image upload system
- Basic frontend with React

### Phase 3: Advanced Features (Week 3)
- Real-time updates
- Search and filtering
- Admin panel
- Enhanced UI/UX

### Phase 4: Polish & Deploy (Week 4)
- Performance optimization
- Security hardening
- Production deployment setup
- Documentation

## ❓ **Architecture Questions to Decide**

1. **Search Strategy**: Should we use Elasticsearch for advanced search or implement with database queries?

2. **Caching Strategy**: What should we cache? (listings, user sessions, search results)

3. **Image Processing**: Do you want automatic image resizing/optimization or manual uploads?

4. **Geolocation**: Should we integrate with Google Maps API for location services?

5. **Notifications**: Email notifications for new listings matching user preferences?

6. **Rate Limiting**: API rate limiting strategy for production?

7. **Monitoring**: Logging and monitoring strategy (Winston, Morgan, etc.)?

8. **Environment Configuration**: How should we handle different environments (dev, staging, prod)?

## 🚀 **Next Steps**

1. Set up project structure with Docker
2. Implement database abstraction layer
3. Create authentication system
4. Build core API endpoints
5. Develop React frontend
6. Add real-time features
7. Implement file upload system
8. Add comprehensive testing

---

*This plan provides a solid foundation for building a scalable, maintainable apartment rent board application with modern web technologies and best practices.*

## Progress Update

- Implemented database abstraction with MongoDB and PostgreSQL repositories in `packages/database`.
- Added `FEATURE_DB` override and improved config fallbacks (`MONGODB_URL` / `POSTGRES_URL`).
- Implemented Redis cache service and integrated it into the `DatabaseManager`.
- Completed JWT-based auth service, controller, and middleware in `apps/backend` with refresh token support.
- Added apartment CRUD + search endpoints and caching logic (`apps/backend/src/services/apartment.service.ts`).
- Wired frontend listings page and apartment card component; built frontend successfully.
- Added Docker Compose entries and `env.example` updates to document feature-flag usage.

Next steps: finish refresh-token rotation storage, add more tests for apartments endpoints, and wire file uploads and real-time notification flows.

