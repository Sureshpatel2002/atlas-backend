# 🚀 Atlas Business Directory API Reference

## **Base URL**
```
http://localhost:4000
```

## **Authentication Header**
```
Authorization: Bearer <access_token>
```

---

## 🔐 **Authentication APIs**

### **POST** `/auth/register`
**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com", 
  "password": "password123",
  "role": "CUSTOMER",
  "phone": "+1-555-0100"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id", "name", "email", "role" },
    "tokens": { "accessToken", "refreshToken" }
  },
  "message": "User registered successfully"
}
```

### **POST** `/auth/login`
**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id", "name", "email", "role" },
    "accessToken": "token_here",
    "expiresIn": "15m"
  }
}
```

### **POST** `/auth/refresh`
**Request:** Uses httpOnly cookie automatically
**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "new_token",
    "expiresIn": "15m"
  }
}
```

### **POST** `/auth/logout`
**Request:** Requires auth token
**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### **POST** `/auth/forgot-password`
**Request Body:**
```json
{
  "email": "john@example.com"
}
```

### **POST** `/auth/reset-password`
**Request Body:**
```json
{
  "token": "reset_token",
  "newPassword": "newpassword123"
}
```

### **POST** `/auth/verify-email`
**Request Body:**
```json
{
  "token": "verification_token"
}
```

### **GET** `/auth/me`
**Request:** Requires auth token
**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id", "name", "email", "role", "phone" }
  }
}
```

---

## 🏢 **Business Directory APIs**

### **GET** `/listings`
**Query Parameters:**
- `category`: string
- `city`: string  
- `priceRange`: $ | $$ | $$$ | $$$$
- `rating`: number
- `amenities`: string[] (comma-separated)
- `search`: string
- `page`: number
- `limit`: number
- `sort`: rating | price | date | distance

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "listing_id",
        "title": "Business Name",
        "description": "Description",
        "category": "Category",
        "city": "City",
        "rating": 4.5,
        "priceRange": "$$"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100
    }
  }
}
```

### **POST** `/listings`
**Request Body:**
```json
{
  "title": "Business Name",
  "description": "Description",
  "categoryId": "category_id",
  "cityId": "city_id",
  "address": {
    "street": "123 Street",
    "city": "City",
    "state": "State",
    "zipCode": "12345"
  },
  "coordinates": [-74.006, 40.7128],
  "phone": "+1-555-0100",
  "email": "contact@business.com",
  "website": "https://business.com",
  "priceRange": "$$",
  "amenities": ["amenity_id_1", "amenity_id_2"]
}
```

---

## 🏷️ **Category APIs**

### **GET** `/categories`
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "category_id",
      "name": "Restaurant",
      "slug": "restaurant",
      "description": "Food and dining",
      "icon": "🍽️"
    }
  ]
}
```

### **POST** `/categories`
**Request Body:**
```json
{
  "name": "New Category",
  "slug": "new-category",
  "description": "Description",
  "icon": "🎯"
}
```

---

## 🏙️ **City APIs**

### **GET** `/cities`
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "city_id",
      "name": "New York",
      "state": "NY",
      "country": "USA",
      "coordinates": [-74.006, 40.7128]
    }
  ]
}
```

### **GET** `/cities/search?q=newyork`
**Query Parameters:**
- `q`: search query
- `limit`: number

---

## 🎯 **Amenity APIs**

### **GET** `/amenities`
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "amenity_id",
      "name": "WiFi",
      "icon": "📶"
    }
  ]
}
```

---

## 📝 **Review APIs**

### **GET** `/listings/:listingId/reviews`
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "review_id",
      "rating": 5,
      "title": "Great service!",
      "content": "Amazing experience",
      "user": { "name": "John Doe" },
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### **POST** `/listings/:listingId/reviews`
**Request Body:**
```json
{
  "rating": 5,
  "title": "Great service!",
  "content": "Amazing experience"
}
```

---

## ❤️ **Wishlist APIs**

### **GET** `/wishlist`
**Request:** Requires auth token
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "wishlist_id",
      "listing": { "id", "title", "description" }
    }
  ]
}
```

### **POST** `/wishlist`
**Request Body:**
```json
{
  "listingId": "listing_id"
}
```

---

## 📅 **Booking APIs**

### **GET** `/bookings`
**Request:** Requires auth token
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "booking_id",
      "listing": { "title", "description" },
      "date": "2024-01-15",
      "time": "14:00",
      "status": "CONFIRMED"
    }
  ]
}
```

### **POST** `/bookings`
**Request Body:**
```json
{
  "listingId": "listing_id",
  "date": "2024-01-15",
  "time": "14:00",
  "notes": "Special requests"
}
```

---

## 💬 **Messaging APIs**

### **GET** `/conversations`
**Request:** Requires auth token
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "conversation_id",
      "participants": ["user1_id", "user2_id"],
      "lastMessage": "Hello there!",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### **POST** `/conversations/:id/messages`
**Request Body:**
```json
{
  "content": "Hello, I'm interested in your service"
}
```

---

## 📰 **Blog APIs**

### **GET** `/blog`
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "blog_id",
      "title": "Blog Title",
      "excerpt": "Short excerpt",
      "tags": ["tag1", "tag2"],
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

---

## 💳 **Payment & Subscription APIs**

### **GET** `/subscriptions`
**Request:** Requires auth token
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "subscription_id",
      "plan": "PREMIUM",
      "status": "ACTIVE",
      "expiresAt": "2024-12-31T23:59:59Z"
    }
  ]
}
```

### **POST** `/subscriptions`
**Request Body:**
```json
{
  "planId": "plan_id",
  "paymentMethodId": "payment_method_id"
}
```

---

## 📤 **File Upload APIs**

### **POST** `/uploads`
**Request:** 
- Content-Type: `multipart/form-data`
- Body: file
- Requires auth token

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "file_id",
    "url": "https://storage.com/file.jpg",
    "filename": "image.jpg"
  }
}
```

---

## 🔍 **Search APIs**

### **GET** `/search?q=restaurant&type=listings`
**Query Parameters:**
- `q`: search query
- `type`: listings | users | categories | all
- `category`: string
- `city`: string
- `page`: number
- `limit`: number

---

## 👨‍💼 **Admin APIs**

### **GET** `/admin/dashboard`
**Request:** Requires ADMIN role
**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1000,
    "totalListings": 500,
    "totalRevenue": 50000
  }
}
```

### **PUT** `/admin/users/:id/role`
**Request Body:**
```json
{
  "role": "AGENT"
}
```

---

## 🏥 **Health & Monitoring APIs**

### **GET** `/health`
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:00:00Z",
  "uptime": 3600
}
```

### **GET** `/metrics`
**Response:** Prometheus metrics format

---

## 📊 **Response Format**

### **Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### **Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description"
  }
}
```

### **Paginated Response:**
```json
{
  "success": true,
  "data": {
    "items": [ ... ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10
    }
  }
}
```

---

## 🔑 **Test Credentials**
```
Admin: admin@atlas.com / password123
Agent: agent@atlas.com / password123  
Customer: customer@atlas.com / password123
Business: business@atlas.com / password123
```

## 🚀 **Getting Started**
1. Start server: `yarn dev`
2. Login: `POST /auth/login`
3. Use returned `accessToken` in Authorization header
4. Test other endpoints

## 📝 **Notes**
- Most endpoints are documented but may return "to be implemented" messages until fully developed
- Authentication is required for protected endpoints
- Use Bearer token in Authorization header for authenticated requests
- Server runs on port 4000 by default

---

**Last updated:** August 16, 2024  
**GitHub:** @tanmay-patel  
**Email:** tanmay.patel@example.com  
**Full Name:** Tanmay Patel
