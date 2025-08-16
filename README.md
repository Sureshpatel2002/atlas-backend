# Atlas Business Directory Backend

A comprehensive TypeScript Node.js backend for a business directory web application, featuring user management, business listings, reviews, bookings, and more.

## Features

- **User Management**: Multi-role system (Admin, Agent, Customer) with JWT authentication
- **Business Listings**: Rich business profiles with photos, amenities, and opening hours
- **Search & Discovery**: Text search, geo-location queries, and filtering
- **Reviews & Ratings**: Customer reviews with owner responses
- **Booking System**: Appointment booking with custom forms
- **Messaging**: Direct communication between customers and businesses
- **Subscription Management**: Stripe integration for premium features
- **File Uploads**: S3-compatible storage for images and documents
- **Real-time Features**: Socket.IO for live messaging and notifications
- **Admin Panel**: Comprehensive moderation and management tools
- **API Documentation**: OpenAPI 3.1 specification with Swagger UI

## Tech Stack

- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js with modular architecture
- **Database**: MongoDB 6+ with Mongoose ODM
- **Cache**: Redis with BullMQ for job queues
- **Authentication**: JWT with httpOnly cookies
- **File Storage**: S3-compatible storage (AWS S3, Cloudflare R2)
- **Email**: Nodemailer with HTML templates
- **Payments**: Stripe integration
- **Monitoring**: Prometheus metrics and health checks
- **Testing**: Jest with supertest
- **Code Quality**: ESLint + Prettier

## Prerequisites

- Node.js 20+ 
- MongoDB 6+
- Redis 7+
- Docker & Docker Compose (for development)

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd tanmay-backend
yarn install
```

### 2. Environment Setup

```bash
cp env.example .env
# Edit .env with your configuration
```

### 3. Using Docker (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

### 4. Manual Setup

```bash
# Start MongoDB
mongod

# Start Redis
redis-server

# Start MailHog (for email testing)
docker run -d -p 1025:1025 -p 8025:8025 mailhog/mailhog

# Start LocalStack (for S3 testing)
docker run -d -p 4566:4566 localstack/localstack:2.0
```

### 5. Database Setup

```bash
# Seed the database with sample data
yarn seed
```

### 6. Start Development Server

```bash
yarn dev
```

The API will be available at `http://localhost:4000`

## API Documentation

- **Swagger UI**: `http://localhost:4000/docs`
- **OpenAPI Spec**: `http://localhost:4000/openapi.yaml`
- **Health Check**: `http://localhost:4000/health`
- **Metrics**: `http://localhost:4000/metrics`

## Default Credentials

After running the seed script:

### Admin User
- **Email**: admin@atlas.com
- **Password**: admin123
- **Role**: Full system access

### Agent Users
- **Email**: john@business.com
- **Password**: agent123
- **Role**: Business management

### Customer Users
- **Email**: alice@customer.com
- **Password**: customer123
- **Role**: Browse and interact

## Project Structure

```
src/
├── app.ts                 # Express app setup
├── server.ts             # Server entry point
├── config/               # Configuration management
├── common/               # Shared utilities and middleware
│   ├── middleware/       # Express middleware
│   ├── services/         # Shared services
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Utility functions
├── modules/              # Feature modules
│   ├── auth/             # Authentication
│   ├── users/            # User management
│   ├── listings/         # Business listings
│   ├── reviews/          # Reviews and ratings
│   ├── bookings/         # Appointment booking
│   ├── messaging/        # Direct messaging
│   ├── subscriptions/    # Subscription management
│   └── admin/            # Admin panel
├── db/                   # Database models and connection
│   ├── models/           # Mongoose schemas
│   └── seed/             # Database seeding
└── routes.ts             # Main route configuration
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout

### Listings
- `GET /api/listings` - Search and filter listings
- `GET /api/listings/:slug` - Get listing details
- `POST /api/listings` - Create new listing (Agent)
- `PATCH /api/listings/:id` - Update listing (Owner/Admin)

### Reviews
- `GET /api/listings/:id/reviews` - Get listing reviews
- `POST /api/listings/:id/reviews` - Add review (Customer)
- `POST /api/reviews/:id/reply` - Owner reply (Agent)

### Bookings
- `POST /api/listings/:id/book` - Create booking
- `GET /api/bookings` - Get user bookings
- `PATCH /api/bookings/:id` - Update booking status

### Admin
- `GET /api/admin/dashboard/stats` - Dashboard statistics
- `POST /api/admin/listings/:id/moderate` - Moderate listing
- `GET /api/admin/users` - User management

## Development

### Available Scripts

```bash
yarn dev          # Start development server with hot reload
yarn build        # Build for production
yarn start        # Start production server
yarn test         # Run tests
yarn test:watch   # Run tests in watch mode
yarn lint         # Check code quality
yarn lint:fix     # Fix linting issues
yarn format       # Format code with Prettier
yarn seed         # Seed database with sample data
```

### Code Quality

The project uses ESLint and Prettier for code quality:

- **ESLint**: TypeScript-aware linting with strict rules
- **Prettier**: Automatic code formatting
- **Pre-commit hooks**: Ensure code quality before commits

### Testing

```bash
# Run all tests
yarn test

# Run tests in watch mode
yarn test:watch

# Run tests with coverage
yarn test --coverage
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `4000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/atlas` |
| `JWT_ACCESS_SECRET` | JWT access token secret | Required |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | Required |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `SMTP_HOST` | SMTP server host | `localhost` |
| `STRIPE_SECRET` | Stripe secret key | Required for payments |
| `S3_ENDPOINT` | S3-compatible endpoint | `http://localhost:4566` |

## Database Schema

### Core Models

- **User**: Multi-role user accounts
- **AgentProfile**: Business owner profiles
- **Listing**: Business listings with rich metadata
- **Category**: Business categories and subcategories
- **Amenity**: Available amenities and features
- **City**: Geographic locations with coordinates
- **Review**: Customer reviews and ratings
- **Booking**: Appointment bookings
- **Message**: Direct messaging between users

### Indexes

- Text search on listing title and description
- Geospatial indexes for location-based queries
- Compound indexes for efficient filtering
- TTL indexes for token expiration

## Security Features

- **Authentication**: JWT with secure cookie handling
- **Authorization**: Role-based access control (RBAC)
- **Input Validation**: Zod schemas for all endpoints
- **Rate Limiting**: Configurable rate limits per endpoint
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers and CSP
- **MongoDB Sanitization**: Query injection protection

## Monitoring & Observability

- **Health Checks**: `/health` and `/ready` endpoints
- **Metrics**: Prometheus metrics for monitoring
- **Logging**: Structured logging with Pino
- **Error Tracking**: Comprehensive error handling and logging
- **Performance**: Request timing and performance metrics

## Deployment

### Docker

```bash
# Build image
docker build -t atlas-backend .

# Run container
docker run -p 4000:4000 atlas-backend
```

### Environment-Specific Configs

- **Development**: Local services, debug logging
- **Staging**: Production-like environment
- **Production**: Optimized for performance and security

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- **Email**: support@atlas.com
- **Documentation**: `/docs` endpoint
- **Issues**: GitHub Issues

---

**Last updated**: December 2024  
**Author**: Tanmay Patel  
**GitHub**: [@tanmay-patel](https://github.com/tanmay-patel)  
**Email**: tanmay.patel@example.com
