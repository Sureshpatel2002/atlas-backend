# Atlas Business Directory API Documentation

## Base URL
```
http://localhost:4000/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Test Credentials
```
Admin: admin@atlas.com / password123
Agent: agent@atlas.com / password123
Customer: customer@atlas.com / password123
Business: business@atlas.com / password123
```

---

## 🔐 Authentication Endpoints

### POST /auth/register
Register a new user account
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "CUSTOMER",
  "phone": "+1-555-0100"
}
```

### POST /auth/login
Login with email and password
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### POST /auth/refresh
Refresh access token using refresh token (from httpOnly cookie)

### POST /auth/logout
Logout and clear refresh token

### POST /auth/forgot-password
Request password reset
```json
{
  "email": "john@example.com"
}
```

### POST /auth/reset-password
Reset password with token
```json
{
  "token": "reset_token_here",
  "newPassword": "newpassword123"
}
```

### POST /auth/verify-email
Verify email with token
```json
{
  "token": "verification_token_here"
}
```

---

## 👥 User Management

### GET /users/profile
Get current user profile (requires auth)

### PUT /users/profile
Update user profile (requires auth)
```json
{
  "name": "John Updated",
  "phone": "+1-555-0101",
  "avatarUrl": "https://example.com/avatar.jpg"
}
```

### GET /users/:id
Get user by ID (requires auth)

### PUT /users/:id
Update user by ID (requires admin)

### DELETE /users/:id
Delete user by ID (requires admin)

---

## 🏢 Agent Profiles

### GET /agents
Get all agent profiles (public)

### GET /agents/:id
Get agent profile by ID (public)

### POST /agents
Create agent profile (requires AGENT role)
```json
{
  "companyName": "My Business",
  "description": "Business description",
  "website": "https://mybusiness.com",
  "phone": "+1-555-0100",
  "email": "contact@mybusiness.com",
  "address": {
    "street": "123 Business St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  }
}
```

### PUT /agents/:id
Update agent profile (requires ownership or admin)

### DELETE /agents/:id
Delete agent profile (requires admin)

---

## 🏪 Listings

### GET /listings
Get all listings with filters (public)
```
Query Parameters:
- category: string
- city: string
- priceRange: $ | $$ | $$$ | $$$$
- rating: number (min)
- amenities: string[] (comma-separated)
- search: string
- page: number
- limit: number
- sort: rating | price | date | distance
```

### GET /listings/:id
Get listing by ID (public)

### POST /listings
Create new listing (requires AGENT role)
```json
{
  "title": "My Business",
  "description": "Business description",
  "categoryId": "category_id_here",
  "cityId": "city_id_here",
  "address": {
    "street": "123 Business St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "coordinates": [-74.006, 40.7128],
  "phone": "+1-555-0100",
  "email": "contact@mybusiness.com",
  "website": "https://mybusiness.com",
  "priceRange": "$$",
  "amenities": ["amenity_id_1", "amenity_id_2"],
  "openingHours": {
    "monday": [{"open": "09:00", "close": "18:00"}],
    "tuesday": [{"open": "09:00", "close": "18:00"}]
  },
  "tags": ["business", "service"]
}
```

### PUT /listings/:id
Update listing (requires ownership or admin)

### DELETE /listings/:id
Delete listing (requires ownership or admin)

### POST /listings/:id/photos
Upload listing photos (requires ownership)

### DELETE /listings/:id/photos/:photoId
Delete listing photo (requires ownership)

---

## 📝 Reviews

### GET /listings/:listingId/reviews
Get reviews for a listing (public)

### POST /listings/:listingId/reviews
Create review (requires auth, one per user per listing)
```json
{
  "rating": 5,
  "title": "Great experience!",
  "content": "Amazing service and quality"
}
```

### PUT /reviews/:id
Update review (requires ownership)

### DELETE /reviews/:id
Delete review (requires ownership or admin)

---

## 🏷️ Categories

### GET /categories
Get all categories (public)

### GET /categories/:id
Get category by ID (public)

### POST /categories
Create category (requires admin)
```json
{
  "name": "New Category",
  "slug": "new-category",
  "description": "Category description",
  "icon": "🎯"
}
```

### PUT /categories/:id
Update category (requires admin)

### DELETE /categories/:id
Delete category (requires admin)

---

## 🏙️ Cities

### GET /cities
Get all cities (public)

### GET /cities/:id
Get city by ID (public)

### GET /cities/search
Search cities by name (public)
```
Query Parameters:
- q: string (search query)
- limit: number
```

### POST /cities
Create city (requires admin)
```json
{
  "name": "New City",
  "slug": "new-city",
  "state": "ST",
  "country": "Country",
  "coordinates": [-74.006, 40.7128]
}
```

---

## 🎯 Amenities

### GET /amenities
Get all amenities (public)

### GET /amenities/:id
Get amenity by ID (public)

### POST /amenities
Create amenity (requires admin)
```json
{
  "name": "New Amenity",
  "icon": "🎯"
}
```

---

## ❤️ Wishlist

### GET /wishlist
Get user's wishlist (requires auth)

### POST /wishlist
Add listing to wishlist (requires auth)
```json
{
  "listingId": "listing_id_here"
}
```

### DELETE /wishlist/:listingId
Remove listing from wishlist (requires auth)

---

## 📋 Bookings

### GET /bookings
Get user's bookings (requires auth)

### POST /bookings
Create booking (requires auth)
```json
{
  "listingId": "listing_id_here",
  "date": "2024-01-15",
  "time": "14:00",
  "notes": "Special requests"
}
```

### PUT /bookings/:id
Update booking (requires ownership)

### DELETE /bookings/:id
Cancel booking (requires ownership)

---

## 💬 Messaging

### GET /conversations
Get user's conversations (requires auth)

### GET /conversations/:id/messages
Get messages in conversation (requires auth)

### POST /conversations/:id/messages
Send message (requires auth)
```json
{
  "content": "Hello, I'm interested in your service"
}
```

---

## 📰 Blog

### GET /blog
Get all blog posts (public)

### GET /blog/:id
Get blog post by ID (public)

### POST /blog
Create blog post (requires admin)
```json
{
  "title": "Blog Post Title",
  "content": "Blog post content",
  "excerpt": "Short excerpt",
  "tags": ["tag1", "tag2"]
}
```

---

## 💳 Subscriptions & Payments

### GET /subscriptions
Get user's subscriptions (requires auth)

### POST /subscriptions
Create subscription (requires auth)
```json
{
  "planId": "plan_id_here",
  "paymentMethodId": "payment_method_id"
}
```

### GET /payments
Get payment history (requires auth)

### POST /payments/webhook
Stripe webhook endpoint (public)

---

## 📤 File Uploads

### POST /uploads
Upload file (requires auth)
```
Content-Type: multipart/form-data
Body: file
```

### DELETE /uploads/:id
Delete uploaded file (requires ownership)

---

## 🔍 Search

### GET /search
Search across listings, users, and categories (public)
```
Query Parameters:
- q: string (search query)
- type: listings | users | categories | all
- category: string
- city: string
- page: number
- limit: number
```

---

## 📊 Admin Endpoints

### GET /admin/dashboard
Get admin dashboard stats (requires admin)

### GET /admin/users
Get all users (requires admin)

### PUT /admin/users/:id/role
Change user role (requires admin)
```json
{
  "role": "AGENT"
}
```

### GET /admin/listings
Get all listings with admin info (requires admin)

### PUT /admin/listings/:id/status
Change listing status (requires admin)
```json
{
  "status": "APPROVED"
}
```

### GET /admin/reports
Get system reports (requires admin)

---

## 🏥 Health & Monitoring

### GET /health
Health check endpoint (public)

### GET /ready
Readiness check endpoint (public)

### GET /metrics
Prometheus metrics endpoint (public)

---

## 📚 Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": { ... }
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": {
    "items": [ ... ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

---

## 🚀 Getting Started

1. **Start the server:**
   ```bash
   yarn dev
   ```

2. **Seed the database:**
   ```bash
   yarn seed
   ```

3. **Test the API:**
   - Use the test credentials above
   - Start with `/auth/login` to get an access token
   - Use the token in the Authorization header for protected endpoints

4. **View API documentation:**
   - Visit `http://localhost:4000/docs` for Swagger UI
   - View `http://localhost:4000/openapi.yaml` for OpenAPI spec

---

## 🔧 Development

- **Database:** MongoDB Atlas
- **Cache:** Redis
- **Queue:** BullMQ
- **Email:** Nodemailer + MailHog
- **Payments:** Stripe
- **File Storage:** S3-compatible
- **Real-time:** Socket.IO
- **Validation:** Zod
- **Testing:** Jest + Supertest
