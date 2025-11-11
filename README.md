# 🏠 Apartment Rent Board App

A modern apartment rental platform built with TypeScript, React, and Express.js, featuring real-time updates, image uploads, and flexible database support.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- Docker and Docker Compose
- npm 9+

### Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd ts-rent-board
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start with Docker:**
   ```bash
   npm run docker:up
   ```

4. **Or start development servers:**
   ```bash
   npm run dev
   ```

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Express.js + TypeScript + Node.js
- **Database**: MongoDB/PostgreSQL (feature flag controlled)
- **Cache**: Redis
- **Authentication**: JWT with OAuth extensibility
- **File Storage**: MinIO (dev) / AWS S3 (prod)
- **Real-time**: Socket.io
- **Containerization**: Docker + Docker Compose

### Project Structure
```
ts-rent-board/
├── apps/
│   ├── frontend/          # React application
│   └── backend/           # Express.js API
├── packages/
│   ├── shared/            # Shared types and utilities
│   └── database/          # Database abstraction layer
├── docker/                # Docker configuration
├── docs/                  # Documentation
└── tests/                 # Integration tests
```

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run dev:frontend` - Start only frontend
- `npm run dev:backend` - Start only backend
- `npm run build` - Build all packages
- `npm run test` - Run all tests
- `npm run docker:up` - Start all services with Docker
- `npm run docker:down` - Stop all Docker services

### Database Switching

The app supports both MongoDB and PostgreSQL. Switch between them using the `DATABASE_TYPE` environment variable:

```bash
# For MongoDB
DATABASE_TYPE=mongodb
DATABASE_URL=mongodb://admin:password123@localhost:27017/rent_board?authSource=admin

# For PostgreSQL
DATABASE_TYPE=postgresql
DATABASE_URL=postgresql://admin:password123@localhost:5432/rent_board
```

### Services

When running with Docker, the following services are available:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **MongoDB**: localhost:27017
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **MinIO Console**: http://localhost:9001

## 🧪 Testing

The project follows Test-Driven Development (TDD) approach:

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run backend tests only
npm run test --workspace=backend

# Run frontend tests only
npm run test --workspace=frontend
```

## 📊 Features

### Core Features
- ✅ User registration and authentication
- ✅ JWT-based authentication with refresh tokens
- ✅ Role-based access control (User/Admin)
- ✅ Apartment listing CRUD operations
- ✅ Image upload with S3-compatible storage
- ✅ Real-time updates with WebSocket
- ✅ Search and filtering
- ✅ Database abstraction (MongoDB/PostgreSQL)
- ✅ Redis caching
- ✅ Docker containerization

### Planned Features
- 🔄 OAuth integration (Google, GitHub)
- 🔄 Advanced search with Elasticsearch
- 🔄 Email notifications
- 🔄 Admin dashboard
- 🔄 Mobile responsive design
- 🔄 API rate limiting
- 🔄 Comprehensive logging

## 🔧 Configuration

### Environment Variables

Key environment variables (see `env.example` for complete list):

```bash
# Database
DATABASE_TYPE=mongodb
DATABASE_URL=mongodb://admin:password123@localhost:27017/rent_board

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# File Storage
MINIO_ENDPOINT=localhost
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin123
```

### Feature Flag: Switching Databases

You can override the selected database at runtime during development using `FEATURE_DB`. This is useful for testing Postgres locally without changing global configuration.

```bash
# Use MongoDB (default)
FEATURE_DB=mongodb npm run --prefix apps/backend dev

# Use PostgreSQL
FEATURE_DB=postgresql POSTGRES_URL=postgresql://admin:password123@localhost:5432/rent_board npm run --prefix apps/backend dev
```

## 🚀 Deployment

### Production Setup

1. **Configure production environment:**
   ```bash
   NODE_ENV=production
   DATABASE_TYPE=postgresql
   DATABASE_URL=postgresql://user:pass@prod-db:5432/rent_board
   ```

2. **Use AWS S3 for file storage:**
   ```bash
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   S3_BUCKET=your-bucket
   ```

3. **Build and deploy:**
   ```bash
   npm run build
   docker-compose -f docker-compose.prod.yml up -d
   ```

## 📝 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### Apartment Endpoints
- `GET /api/apartments` - List apartments with search/filter
- `GET /api/apartments/:id` - Get apartment details
- `POST /api/apartments` - Create new apartment listing
- `PUT /api/apartments/:id` - Update apartment listing
- `DELETE /api/apartments/:id` - Delete apartment listing

### User Endpoints
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/apartments` - Get user's apartments

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for your changes
4. Implement the feature
5. Run tests and ensure they pass
6. Submit a pull request

## 📄 License

This project is licensed under the GPL-3.0 License.

## 🆘 Support

For questions and support, please open an issue in the repository.
