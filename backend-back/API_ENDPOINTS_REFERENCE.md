# Cafe Backend API - Complete Endpoint Reference

**Comprehensive API documentation for frontend integration with detailed request/response examples for every endpoint.**

---

## Table of Contents

1. [Base Configuration](#base-configuration)
2. [Health Endpoints](#health-endpoints)
3. [User APIs](#user-apis)
   - [Auth](#1-user-auth)
   - [Products](#2-user-products)
   - [Cart](#3-user-cart)
   - [Orders](#4-user-orders)
   - [Payments](#5-user-payments)
   - [Recommendations](#6-user-recommendations)
4. [Admin APIs](#admin-apis)
   - [Auth](#1-admin-auth)
   - [Products](#2-admin-products)
   - [Orders](#3-admin-orders)
   - [Payments](#4-admin-payments)
   - [Messages](#5-admin-messages)
   - [Users](#6-admin-users)
5. [Data Models](#data-models)
6. [Error Handling](#error-handling)
7. [Complete Flow Examples](#complete-flow-examples)

---

## Base Configuration

### Base URL
```
http://localhost:5000
```

### API Prefixes
- **User APIs**: `/api/user/{resource}`
- **Admin APIs**: `/api/admin/{resource}`

### Content Type
All POST/PUT requests require:
```
Content-Type: application/json
```

### Response Format
All responses are JSON. IDs are returned as strings (24-character MongoDB ObjectId hex strings).

---

## Health Endpoints

### GET /health
**Description**: Health check endpoint to verify server is running.

**Request**:
```http
GET /health HTTP/1.1
Host: localhost:5000
```

**Response** (200 OK):
```json
{
  "status": "ok"
}
```

---

### GET /test-auth
**Description**: Test authentication endpoint.

**Request**:
```http
GET /test-auth HTTP/1.1
Host: localhost:5000
```

**Response** (200 OK):
```json
{
  "message": "Auth working"
}
```

---

## User APIs

### 1. User Auth

#### POST /api/user/auth/register
**Description**: Register a new user account.

**Request**:
```http
POST /api/user/auth/register HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "pass": "SecurePassword123!",
  "address": "123 Main Street, City, State 12345",
  "mob": "9876543210",
  "gender": "male"
}
```

**Field Requirements**:
- `name` (string, required): User's full name
- `email` (string, required): Valid email address (must be unique)
- `pass` (string, required): Password (will be hashed, never returned)
- `address` (string, required): User's address
- `mob` (string or number, required): Mobile phone number
- `gender` (string, required): Gender (e.g., "male", "female", "other")

**Success Response** (201 Created):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "address": "123 Main Street, City, State 12345",
  "mob": "9876543210",
  "gender": "male",
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```
**Note**: Password fields (`pass`, `hashed_password`) are never returned.

**Error Responses**:
- **400 Bad Request**: `{"message": "Missing fields: email, pass"}`
- **400 Bad Request**: `{"message": "Email already registered"}`

---

#### POST /api/user/auth/login
**Description**: Login with email and password.

**Request**:
```http
POST /api/user/auth/login HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "email": "john.doe@example.com",
  "pass": "SecurePassword123!"
}
```

**Field Requirements**:
- `email` (string, required): User's email address
- `pass` (string, required): User's password

**Success Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "address": "123 Main Street, City, State 12345",
  "mob": "9876543210",
  "gender": "male",
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses**:
- **401 Unauthorized**: `{"message": "invalid credentials"}`
- **401 Unauthorized**: `{"message": "email and pass are required"}`

**Notes**:
- Email is case-insensitive and automatically lowercased
- Password is verified against hashed version
- No JWT token is returned (stateless authentication not implemented)

---

### 2. User Products

#### GET /api/user/products/
**Description**: List all available products with optional filtering.

**Request**:
```http
GET /api/user/products/?category=cakes&status=active&q=chocolate&limit=50&skip=0 HTTP/1.1
Host: localhost:5000
```

**Query Parameters**:
- `category` (string, optional): Filter by product category (e.g., "cakes", "beverages")
- `status` (string, optional, default: "active"): Filter by status - `active`, `out-of-stock`, or `hidden`
- `q` (string, optional): Text search query (searches in name, description, tags)
- `limit` (integer, optional, default: 50): Maximum number of products to return
- `skip` (integer, optional, default: 0): Number of products to skip (for pagination)

**Success Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "507f191e810c19729de860ea",
      "name": "Chocolate Truffle Cake",
      "slug": "chocolate-truffle-cake",
      "description": "Rich chocolate cake with truffle frosting",
      "category": "cakes",
      "price": 29.99,
      "compare_at_price": 35.99,
      "stock_qty": 15,
      "status": "active",
      "tags": ["chocolate", "truffle", "dessert"],
      "images": [
        {
          "url": "https://example.com/images/cake.jpg",
          "alt": "Chocolate Truffle Cake",
          "is_primary": true
        }
      ],
      "attributes": {},
      "created_at": "2024-01-10T08:00:00.000Z",
      "updated_at": "2024-01-10T08:00:00.000Z"
    }
  ]
}
```

**Empty Response** (200 OK):
```json
{
  "items": []
}
```

---

#### GET /api/user/products/{product_id}
**Description**: Get detailed information about a specific product.

**Request**:
```http
GET /api/user/products/507f191e810c19729de860ea HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `product_id` (string, required): 24-character MongoDB ObjectId

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860ea",
  "name": "Chocolate Truffle Cake",
  "slug": "chocolate-truffle-cake",
  "description": "Rich chocolate cake with truffle frosting",
  "category": "cakes",
  "price": 29.99,
  "compare_at_price": 35.99,
  "stock_qty": 15,
  "status": "active",
  "tags": ["chocolate", "truffle", "dessert"],
  "images": [
    {
      "url": "https://example.com/images/cake.jpg",
      "alt": "Chocolate Truffle Cake",
      "is_primary": true
    }
  ],
  "attributes": {},
  "created_at": "2024-01-10T08:00:00.000Z",
  "updated_at": "2024-01-10T08:00:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "invalid id"}` - Invalid ObjectId format
- **404 Not Found**: `{"message": "not found"}` - Product doesn't exist

---

### 3. User Cart

#### GET /api/user/cart/view
**Description**: View user's shopping cart contents.

**Request**:
```http
GET /api/user/cart/view?user_id=507f1f77bcf86cd799439011 HTTP/1.1
Host: localhost:5000
```

**Alternative** (POST with body):
```http
POST /api/user/cart/view HTTP/1.1
Host: localhost:5000
Content-Type: application/json

{
  "user_id": "507f1f77bcf86cd799439011"
}
```

**Query/Body Parameters**:
- `user_id` (string, required): User's ID

**Success Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f191e810c19729de860ea",
      "product_name": "Chocolate Truffle Cake",
      "quantity": 2,
      "price": 29.99,
      "subtotal": 59.98
    }
  ],
  "total_amount": 59.98,
  "created_at": "2024-01-15T10:00:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

**Empty Cart Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [],
  "total_amount": 0.0,
  "created_at": "2024-01-15T10:00:00.000Z",
  "updated_at": "2024-01-15T10:00:00.000Z"
}
```

**Error Response**:
- **400 Bad Request**: `{"message": "user_id is required"}`

---

#### POST /api/user/cart/add
**Description**: Add a product to cart or increase quantity if already exists.

**Request**:
```http
POST /api/user/cart/add HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "product_id": "507f191e810c19729de860ea",
  "qty": 2
}
```

**Field Requirements**:
- `user_id` (string, required): User's ID
- `product_id` (string, required): Product's ID (24-character ObjectId)
- `qty` (integer, optional, default: 1): Quantity to add. Also accepts `quantity` as key.

**Success Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f191e810c19729de860ea",
      "product_name": "Chocolate Truffle Cake",
      "quantity": 2,
      "price": 29.99,
      "subtotal": 59.98
    }
  ],
  "total_amount": 59.98,
  "created_at": "2024-01-15T10:00:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "user_id and product_id are required"}`
- **400 Bad Request**: `{"message": "invalid product_id"}`
- **400 Bad Request**: `{"message": "product not found"}`

**Notes**:
- If product already exists in cart, quantity is added (not replaced)
- Cart is automatically created if it doesn't exist
- Price is fetched from current product data
- Total amount is auto-calculated

---

#### PUT /api/user/cart/update
**Description**: Update quantity of a specific product in cart.

**Request**:
```http
PUT /api/user/cart/update HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "product_id": "507f191e810c19729de860ea",
  "qty": 3
}
```

**Field Requirements**:
- `user_id` (string, required): User's ID
- `product_id` (string, required): Product's ID
- `qty` (integer, required, minimum: 1): New quantity. Also accepts `quantity` as key.

**Success Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f191e810c19729de860ea",
      "product_name": "Chocolate Truffle Cake",
      "quantity": 3,
      "price": 29.99,
      "subtotal": 89.97
    }
  ],
  "total_amount": 89.97,
  "created_at": "2024-01-15T10:00:00.000Z",
  "updated_at": "2024-01-15T10:35:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "user_id, product_id and qty are required"}`
- **400 Bad Request**: `{"message": "qty must be an integer"}`
- **400 Bad Request**: `{"message": "qty must be greater than 0"}`
- **400 Bad Request**: `{"message": "invalid product_id"}`
- **400 Bad Request**: `{"message": "product not found"}`
- **400 Bad Request**: `{"message": "item not in cart"}`

**Notes**:
- Updates existing quantity (does not add)
- Product must already exist in cart
- Price is refreshed from current product data

---

#### DELETE /api/user/cart/remove
**Description**: Remove a product from cart.

**Request**:
```http
DELETE /api/user/cart/remove HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "product_id": "507f191e810c19729de860ea"
}
```

**Field Requirements**:
- `user_id` (string, required): User's ID
- `product_id` (string, required): Product's ID

**Success Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [],
  "total_amount": 0.0,
  "created_at": "2024-01-15T10:00:00.000Z",
  "updated_at": "2024-01-15T10:40:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "user_id and product_id are required"}`
- **400 Bad Request**: `{"message": "invalid product_id"}`

**Notes**:
- Removes all quantities of the product
- Cart remains even if empty
- Total amount is recalculated automatically

---

### 4. User Orders

#### POST /api/user/order/create
**Description**: Create an order from cart items. Cart is cleared after order creation.

**Request**:
```http
POST /api/user/order/create HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "payment_type": "COD"
}
```

**Field Requirements**:
- `user_id` (string, required): User's ID
- `payment_type` (string, optional, default: "COD"): Payment method - `COD`, `WHATSAPP`, `ONLINE`, or any value

**Success Response** (201 Created):
```json
{
  "_id": "507f191e810c19729de860eb",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f191e810c19729de860ea",
      "product_name": "Chocolate Truffle Cake",
      "quantity": 2,
      "price": 29.99,
      "subtotal": 59.98
    }
  ],
  "total_items": 2,
  "total_amount": 59.98,
  "payment_type": "COD",
  "status": "Pending",
  "created_at": "2024-01-15T11:00:00.000Z",
  "updated_at": "2024-01-15T11:00:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "user_id is required"}`
- **400 Bad Request**: `{"message": "cart is empty"}`

**Side Effects**:
- Cart is cleared after order creation (items array becomes empty, total_amount becomes 0.0)
- If `payment_type` is `COD` or `WHATSAPP`, admin receives WhatsApp notification (if configured)
- WhatsApp notification is always logged in database regardless of send success

---

#### GET /api/user/order/status/{order_id}
**Description**: Get order status (simplified response with just ID and status).

**Request**:
```http
GET /api/user/order/status/507f191e810c19729de860eb HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `order_id` (string, required): Order's ID

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860eb",
  "status": "Pending"
}
```

**Possible Status Values**:
- `Pending`: Order created, awaiting processing
- `Paid`: Payment completed
- `Accepted`: Admin accepted the order
- `Denied`: Admin denied the order

**Error Responses**:
- **400 Bad Request**: `{"message": "invalid order_id"}`
- **400 Bad Request**: `{"message": "order not found"}`

---

#### GET /api/user/order/detail/{order_id}
**Description**: Get complete order details.

**Request**:
```http
GET /api/user/order/detail/507f191e810c19729de860eb HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `order_id` (string, required): Order's ID

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860eb",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f191e810c19729de860ea",
      "product_name": "Chocolate Truffle Cake",
      "quantity": 2,
      "price": 29.99,
      "subtotal": 59.98
    }
  ],
  "total_items": 2,
  "total_amount": 59.98,
  "payment_type": "COD",
  "status": "Pending",
  "created_at": "2024-01-15T11:00:00.000Z",
  "updated_at": "2024-01-15T11:00:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "invalid order_id"}`
- **400 Bad Request**: `{"message": "order not found"}`

---

#### GET /api/user/order/history
**Description**: Get order history for a user.

**Request**:
```http
GET /api/user/order/history?user_id=507f1f77bcf86cd799439011&limit=50&skip=0 HTTP/1.1
Host: localhost:5000
```

**Alternative** (POST with body):
```http
POST /api/user/order/history HTTP/1.1
Host: localhost:5000
Content-Type: application/json

{
  "user_id": "507f1f77bcf86cd799439011",
  "limit": 50,
  "skip": 0
}
```

**Query/Body Parameters**:
- `user_id` (string, required): User's ID
- `limit` (integer, optional, default: 50): Maximum number of orders to return
- `skip` (integer, optional, default: 0): Number of orders to skip (for pagination)

**Success Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "507f191e810c19729de860eb",
      "user_id": "507f1f77bcf86cd799439011",
      "items": [
        {
          "product_id": "507f191e810c19729de860ea",
          "product_name": "Chocolate Truffle Cake",
          "quantity": 2,
          "price": 29.99,
          "subtotal": 59.98
        }
      ],
      "total_items": 2,
      "total_amount": 59.98,
      "payment_type": "COD",
      "status": "Pending",
      "created_at": "2024-01-15T11:00:00.000Z",
      "updated_at": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

**Error Response**:
- **400 Bad Request**: `{"message": "user_id is required"}`

**Notes**:
- Orders are sorted by `created_at` descending (newest first)
- Empty array returned if user has no orders

---

### 5. User Payments

#### POST /api/user/payment/initiate
**Description**: Initiate payment for an order (online via Stripe or offline for COD).

**Request**:
```http
POST /api/user/payment/initiate HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body** (Online Payment):
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "order_id": "507f191e810c19729de860eb",
  "method": "online"
}
```

**Request Body** (Offline/COD Payment):
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "order_id": "507f191e810c19729de860eb",
  "method": "offline"
}
```

**Field Requirements**:
- `user_id` (string, required): User's ID
- `order_id` (string, required): Order's ID
- `method` (string, required): `online` or `offline`

**Success Response - Online Payment** (201 Created):
```json
{
  "_id": "507f191e810c19729de860ec",
  "order_id": "507f191e810c19729de860eb",
  "user_id": "507f1f77bcf86cd799439011",
  "amount": 59.98,
  "currency": "usd",
  "method": "online",
  "provider": "stripe",
  "status": "requires_action",
  "provider_payment_intent_id": "pi_1234567890abcdef",
  "client_secret": "pi_1234567890abcdef_secret_xyz",
  "metadata": {
    "mode": "test",
    "client_secret": "pi_1234567890abcdef_secret_xyz",
    "stripe_intent_id": "pi_1234567890abcdef"
  },
  "created_at": "2024-01-15T11:05:00.000Z",
  "updated_at": "2024-01-15T11:05:00.000Z"
}
```

**Success Response - Offline Payment** (201 Created):
```json
{
  "_id": "507f191e810c19729de860ec",
  "order_id": "507f191e810c19729de860eb",
  "user_id": "507f1f77bcf86cd799439011",
  "amount": 59.98,
  "currency": "usd",
  "method": "offline",
  "provider": "cod",
  "status": "requires_action",
  "provider_payment_intent_id": null,
  "metadata": {
    "note": "Cash on Delivery initiated"
  },
  "created_at": "2024-01-15T11:05:00.000Z",
  "updated_at": "2024-01-15T11:05:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "user_id is required"}`
- **400 Bad Request**: `{"message": "order_id is required"}`
- **400 Bad Request**: `{"message": "method is required"}`
- **400 Bad Request**: `{"message": "method must be online or offline"}`
- **400 Bad Request**: `{"message": "invalid order_id"}`
- **400 Bad Request**: `{"message": "order not found"}`
- **400 Bad Request**: `{"message": "STRIPE_SECRET_KEY is required for online payments"}`
- **400 Bad Request**: `{"message": "Stripe error: ..."}` - Stripe API error

**Notes**:
- **Online**: Creates Stripe PaymentIntent, returns `client_secret` for frontend Stripe.js integration
- **Offline**: Creates COD payment record, no Stripe API call
- Frontend should use `STRIPE_PUBLIC_KEY` from its own config (not from backend)
- Amount is stored in dollars, but Stripe uses cents (backend converts automatically)

---

#### POST /api/user/payment/confirm
**Description**: Confirm payment outcome after frontend payment processing (for online) or manual confirmation.

**Request**:
```http
POST /api/user/payment/confirm HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body** (Success):
```json
{
  "order_id": "507f191e810c19729de860eb",
  "outcome": "succeeded",
  "provider_payment_intent_id": "pi_1234567890abcdef"
}
```

**Request Body** (Failure):
```json
{
  "order_id": "507f191e810c19729de860eb",
  "outcome": "failed",
  "provider_payment_intent_id": "pi_1234567890abcdef"
}
```

**Field Requirements**:
- `order_id` (string, required): Order's ID
- `outcome` (string, required): One of `succeeded`, `failed`, or `canceled`
- `provider_payment_intent_id` (string, optional): Stripe PaymentIntent ID (for online payments)

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860ec",
  "order_id": "507f191e810c19729de860eb",
  "user_id": "507f1f77bcf86cd799439011",
  "amount": 59.98,
  "currency": "usd",
  "method": "online",
  "provider": "stripe",
  "status": "succeeded",
  "provider_payment_intent_id": "pi_1234567890abcdef",
  "metadata": {
    "mode": "test",
    "client_secret": "pi_1234567890abcdef_secret_xyz",
    "stripe_intent_id": "pi_1234567890abcdef"
  },
  "created_at": "2024-01-15T11:05:00.000Z",
  "updated_at": "2024-01-15T11:10:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "order_id is required"}`
- **400 Bad Request**: `{"message": "outcome is required"}`
- **400 Bad Request**: `{"message": "outcome must be one of succeeded, failed, canceled"}`
- **400 Bad Request**: `{"message": "payment not found"}`
- **400 Bad Request**: `{"message": "invalid order_id"}`

**Side Effects**:
- If `outcome` is `succeeded`:
  - Order status is updated to `Paid`
  - Admin receives WhatsApp notification (if configured)
  - Notification is logged in database

---

#### GET /api/user/payment/status/{order_id}
**Description**: Get latest payment status for an order.

**Request**:
```http
GET /api/user/payment/status/507f191e810c19729de860eb HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `order_id` (string, required): Order's ID

**Success Response** (200 OK):
```json
{
  "order_id": "507f191e810c19729de860eb",
  "status": "succeeded",
  "provider_payment_intent_id": "pi_1234567890abcdef"
}
```

**Possible Status Values**:
- `requires_action`: Payment initiated, awaiting completion
- `succeeded`: Payment successful
- `failed`: Payment failed
- `canceled`: Payment canceled

**Error Response**:
- **400 Bad Request**: `{"message": "payment not found"}`

**Notes**:
- Returns the most recent payment for the order (sorted by `created_at` descending)

---

### 6. User Recommendations

#### POST /api/user/recommend/track
**Description**: Track user interaction with a product (for recommendation engine).

**Request**:
```http
POST /api/user/recommend/track HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "product_id": "507f191e810c19729de860ea",
  "event": "click"
}
```

**Field Requirements**:
- `user_id` (string, optional): User's ID (can be empty string)
- `product_id` (string, optional): Product's ID (can be empty string)
- `event` (string, optional, default: "click"): Event type (e.g., "click", "view", "add_to_cart")

**Success Response** (201 Created):
```json
{
  "tracked": true
}
```

**Notes**:
- All fields are optional and will default to empty strings if not provided
- Used for building recommendation algorithm
- No validation is performed on IDs

---

#### GET /api/user/recommend/suggest
**Description**: Get product recommendations based on popular interactions.

**Request**:
```http
GET /api/user/recommend/suggest HTTP/1.1
Host: localhost:5000
```

**Success Response** (200 OK):
```json
{
  "popular": [
    {
      "_id": "507f191e810c19729de860ea",
      "count": 45
    },
    {
      "_id": "507f191e810c19729de860ef",
      "count": 32
    }
  ]
}
```

**Notes**:
- Returns top 10 most interacted products
- Sorted by interaction count (descending)
- `_id` is the product_id
- `count` is the number of interactions tracked

---

## Admin APIs

### 1. Admin Auth

#### POST /api/admin/auth/login
**Description**: Admin login with username and password.

**Request**:
```http
POST /api/admin/auth/login HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Field Requirements**:
- `username` (string, required): Admin username
- `password` (string, required): Admin password (stored in plaintext)

**Success Response** (200 OK):
```json
{
  "message": "Login successful",
  "user": "admin"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "username and password are required"}`
- **401 Unauthorized**: `{"message": "invalid credentials"}`

**Notes**:
- Default admin credentials: `admin` / `admin123` (created automatically)
- Passwords are stored in plaintext (not hashed)
- Uses separate MongoDB connection (not `current_app.db`)

---

#### POST /api/admin/auth/logout
**Description**: Admin logout (stateless, no actual session management).

**Request**:
```http
POST /api/admin/auth/logout HTTP/1.1
Host: localhost:5000
```

**Success Response** (200 OK):
```json
{
  "message": "logged out"
}
```

**Notes**:
- Currently a placeholder (stateless authentication not implemented)

---

#### POST /api/admin/auth/signup
**Description**: Create a new admin account.

**Request**:
```http
POST /api/admin/auth/signup HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "username": "newadmin",
  "password": "securepassword"
}
```

**Field Requirements**:
- `username` (string, required): Unique admin username
- `password` (string, required): Admin password

**Success Response** (201 Created):
```json
{
  "message": "Admin created",
  "user": "newadmin"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "username and password are required"}`
- **400 Bad Request**: `{"message": "username exists"}`

**Notes**:
- Username must be unique
- Password is stored in plaintext

---

### 2. Admin Products

#### POST /api/admin/products/
**Description**: Create a new product.

**Request**:
```http
POST /api/admin/products/ HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "Chocolate Truffle Cake",
  "description": "Rich chocolate cake with truffle frosting",
  "category": "cakes",
  "price": 29.99,
  "compare_at_price": 35.99,
  "stock_qty": 15,
  "status": "active",
  "tags": ["chocolate", "truffle", "dessert"],
  "images": [
    {
      "url": "https://example.com/images/cake.jpg",
      "alt": "Chocolate Truffle Cake",
      "is_primary": true
    }
  ],
  "attributes": {
    "size": "large",
    "servings": 8
  },
  "slug": "chocolate-truffle-cake"
}
```

**Field Requirements**:
- `name` (string, required): Product name
- `description` (string, optional): Product description
- `category` (string, optional): Product category
- `price` (number, optional): Product price
- `compare_at_price` (number, optional): Original/compare price
- `stock_qty` (integer, optional): Stock quantity
- `status` (string, optional): `active`, `out-of-stock`, or `hidden`
- `tags` (array of strings, optional): Product tags
- `images` (array of objects, optional): Product images
  - `url` (string): Image URL
  - `alt` (string): Alt text
  - `is_primary` (boolean): Primary image flag
- `attributes` (object, optional): Custom attributes
- `slug` (string, optional): URL-friendly slug (auto-generated from name if not provided)

**Success Response** (201 Created):
```json
{
  "_id": "507f191e810c19729de860ea",
  "name": "Chocolate Truffle Cake",
  "slug": "chocolate-truffle-cake",
  "description": "Rich chocolate cake with truffle frosting",
  "category": "cakes",
  "price": 29.99,
  "compare_at_price": 35.99,
  "stock_qty": 15,
  "status": "active",
  "tags": ["chocolate", "truffle", "dessert"],
  "images": [
    {
      "url": "https://example.com/images/cake.jpg",
      "alt": "Chocolate Truffle Cake",
      "is_primary": true
    }
  ],
  "attributes": {
    "size": "large",
    "servings": 8
  },
  "created_at": "2024-01-15T12:00:00.000Z",
  "updated_at": "2024-01-15T12:00:00.000Z"
}
```

**Error Response**:
- **400 Bad Request**: `{"message": "name is required"}`

---

#### GET /api/admin/products/
**Description**: List all products (admin view).

**Request**:
```http
GET /api/admin/products/?limit=50&skip=0 HTTP/1.1
Host: localhost:5000
```

**Query Parameters**:
- `limit` (integer, optional, default: 50): Maximum number of products to return
- `skip` (integer, optional, default: 0): Number of products to skip

**Success Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "507f191e810c19729de860ea",
      "name": "Chocolate Truffle Cake",
      "slug": "chocolate-truffle-cake",
      "description": "Rich chocolate cake with truffle frosting",
      "category": "cakes",
      "price": 29.99,
      "compare_at_price": 35.99,
      "stock_qty": 15,
      "status": "active",
      "tags": ["chocolate", "truffle", "dessert"],
      "images": [
        {
          "url": "https://example.com/images/cake.jpg",
          "alt": "Chocolate Truffle Cake",
          "is_primary": true
        }
      ],
      "attributes": {},
      "created_at": "2024-01-15T12:00:00.000Z",
      "updated_at": "2024-01-15T12:00:00.000Z"
    }
  ]
}
```

---

#### GET /api/admin/products/{product_id}
**Description**: Get specific product details (admin view).

**Request**:
```http
GET /api/admin/products/507f191e810c19729de860ea HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `product_id` (string, required): Product's ID

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860ea",
  "name": "Chocolate Truffle Cake",
  "slug": "chocolate-truffle-cake",
  "description": "Rich chocolate cake with truffle frosting",
  "category": "cakes",
  "price": 29.99,
  "compare_at_price": 35.99,
  "stock_qty": 15,
  "status": "active",
  "tags": ["chocolate", "truffle", "dessert"],
  "images": [
    {
      "url": "https://example.com/images/cake.jpg",
      "alt": "Chocolate Truffle Cake",
      "is_primary": true
    }
  ],
  "attributes": {},
  "created_at": "2024-01-15T12:00:00.000Z",
  "updated_at": "2024-01-15T12:00:00.000Z"
}
```

**Error Response**:
- **404 Not Found**: `{"message": "not found"}`

---

#### PUT /api/admin/products/{product_id}
**Description**: Update product details.

**Request**:
```http
PUT /api/admin/products/507f191e810c19729de860ea HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body** (partial update - only include fields to update):
```json
{
  "price": 34.99,
  "stock_qty": 10,
  "status": "out-of-stock"
}
```

**Field Requirements**: Same as POST (all optional for updates)

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860ea",
  "name": "Chocolate Truffle Cake",
  "slug": "chocolate-truffle-cake",
  "description": "Rich chocolate cake with truffle frosting",
  "category": "cakes",
  "price": 34.99,
  "compare_at_price": 35.99,
  "stock_qty": 10,
  "status": "out-of-stock",
  "tags": ["chocolate", "truffle", "dessert"],
  "images": [
    {
      "url": "https://example.com/images/cake.jpg",
      "alt": "Chocolate Truffle Cake",
      "is_primary": true
    }
  ],
  "attributes": {},
  "created_at": "2024-01-15T12:00:00.000Z",
  "updated_at": "2024-01-15T12:30:00.000Z"
}
```

**Error Response**:
- **404 Not Found**: `{"message": "not found"}`

**Notes**:
- Only provided fields are updated
- `updated_at` is automatically updated
- Slug can be updated or auto-generated from name

---

#### DELETE /api/admin/products/{product_id}
**Description**: Delete a product.

**Request**:
```http
DELETE /api/admin/products/507f191e810c19729de860ea HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `product_id` (string, required): Product's ID

**Success Response** (200 OK):
```json
{
  "deleted": true
}
```

**Error Response**:
- **404 Not Found**: `{"message": "not found"}`

**Notes**:
- Product is permanently deleted
- No cascade deletion of orders/carts referencing this product

---

### 3. Admin Orders

#### GET /api/admin/orders/
**Description**: List all orders (admin view).

**Request**:
```http
GET /api/admin/orders/?limit=50&skip=0 HTTP/1.1
Host: localhost:5000
```

**Query Parameters**:
- `limit` (integer, optional, default: 50): Maximum number of orders to return
- `skip` (integer, optional, default: 0): Number of orders to skip

**Success Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "507f191e810c19729de860eb",
      "user_id": "507f1f77bcf86cd799439011",
      "items": [
        {
          "product_id": "507f191e810c19729de860ea",
          "product_name": "Chocolate Truffle Cake",
          "quantity": 2,
          "price": 29.99,
          "subtotal": 59.98
        }
      ],
      "total_items": 2,
      "total_amount": 59.98,
      "payment_type": "COD",
      "status": "Pending",
      "created_at": "2024-01-15T11:00:00.000Z",
      "updated_at": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

**Notes**:
- Orders are sorted by `created_at` descending (newest first)

---

#### GET /api/admin/orders/{order_id}
**Description**: Get specific order details (admin view).

**Request**:
```http
GET /api/admin/orders/507f191e810c19729de860eb HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `order_id` (string, required): Order's ID

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860eb",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f191e810c19729de860ea",
      "product_name": "Chocolate Truffle Cake",
      "quantity": 2,
      "price": 29.99,
      "subtotal": 59.98
    }
  ],
  "total_items": 2,
  "total_amount": 59.98,
  "payment_type": "COD",
  "status": "Pending",
  "created_at": "2024-01-15T11:00:00.000Z",
  "updated_at": "2024-01-15T11:00:00.000Z"
}
```

**Error Response**:
- **404 Not Found**: `{"message": "not found"}`

---

#### PUT /api/admin/orders/{order_id}/status
**Description**: Update order status (Accept or Deny order).

**Request**:
```http
PUT /api/admin/orders/507f191e810c19729de860eb/status HTTP/1.1
Host: localhost:5000
Content-Type: application/json
```

**Request Body** (Accept):
```json
{
  "status": "Accepted"
}
```

**Request Body** (Deny):
```json
{
  "status": "Denied"
}
```

**Field Requirements**:
- `status` (string, required): Must be exactly `Accepted` or `Denied` (case-sensitive)

**Success Response** (200 OK):
```json
{
  "_id": "507f191e810c19729de860eb",
  "user_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f191e810c19729de860ea",
      "product_name": "Chocolate Truffle Cake",
      "quantity": 2,
      "price": 29.99,
      "subtotal": 59.98
    }
  ],
  "total_items": 2,
  "total_amount": 59.98,
  "payment_type": "COD",
  "status": "Accepted",
  "created_at": "2024-01-15T11:00:00.000Z",
  "updated_at": "2024-01-15T12:00:00.000Z"
}
```

**Error Responses**:
- **400 Bad Request**: `{"message": "status must be Accepted or Denied"}`
- **404 Not Found**: `{"message": "not found"}`

**Notes**:
- Only `Accepted` and `Denied` are allowed (other statuses like `Pending`, `Paid` are managed by system)
- `updated_at` is automatically updated

---

#### DELETE /api/admin/orders/{order_id}
**Description**: Delete an order and its related payment records.

**Request**:
```http
DELETE /api/admin/orders/507f191e810c19729de860eb HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `order_id` (string, required): Order's ID

**Success Response** (200 OK):
```json
{
  "deleted": true
}
```

**Error Response**:
- **404 Not Found**: `{"message": "not found"}`

**Side Effects**:
- Order is permanently deleted
- All related payment records for this order are also deleted

---

#### GET /api/admin/orders/stats
**Description**: Get admin dashboard statistics.

**Request**:
```http
GET /api/admin/orders/stats HTTP/1.1
Host: localhost:5000
```

**Success Response** (200 OK):
```json
{
  "total_users": 150,
  "total_orders": 342,
  "pending_orders": 12,
  "accepted_orders": 298,
  "denied_orders": 32,
  "total_products": 45,
  "total_messages": 89
}
```

**Field Descriptions**:
- `total_users`: Total number of registered users
- `total_orders`: Total number of orders
- `pending_orders`: Orders with status "Pending"
- `accepted_orders`: Orders with status "Accepted"
- `denied_orders`: Orders with status "Denied"
- `total_products`: Total number of products
- `total_messages`: Total number of WhatsApp notification messages logged

---

### 4. Admin Payments

#### GET /api/admin/payments/
**Description**: List all payment records.

**Request**:
```http
GET /api/admin/payments/ HTTP/1.1
Host: localhost:5000
```

**Success Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "507f191e810c19729de860ec",
      "order_id": "507f191e810c19729de860eb",
      "user_id": "507f1f77bcf86cd799439011",
      "amount": 59.98,
      "currency": "usd",
      "method": "online",
      "provider": "stripe",
      "status": "succeeded",
      "provider_payment_intent_id": "pi_1234567890abcdef",
      "metadata": {
        "mode": "test",
        "client_secret": "pi_1234567890abcdef_secret_xyz",
        "stripe_intent_id": "pi_1234567890abcdef"
      },
      "created_at": "2024-01-15T11:05:00.000Z",
      "updated_at": "2024-01-15T11:10:00.000Z"
    }
  ]
}
```

**Notes**:
- Returns up to 50 most recent payments
- Payments are not sorted or paginated (returns first 50 found)

---

### 5. Admin Messages

#### GET /api/admin/messages/
**Description**: List all WhatsApp notification messages logged in the system.

**Request**:
```http
GET /api/admin/messages/?limit=50&skip=0 HTTP/1.1
Host: localhost:5000
```

**Query Parameters**:
- `limit` (integer, optional, default: 50): Maximum number of messages to return
- `skip` (integer, optional, default: 0): Number of messages to skip

**Success Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "507f191e810c19729de860ed",
      "user_id": "507f1f77bcf86cd799439011",
      "order_id": "507f191e810c19729de860eb",
      "channel": "whatsapp",
      "content": "User: John Doe | john.doe@example.com | 123 Main Street, City, State 12345\nOrder: total_items=2 total_amount=59.98 [Chocolate Truffle Cake x2]\nPayment: COD | Status: Pending\nNote: New order placed",
      "meta": {
        "type": "admin_notification"
      },
      "created_at": "2024-01-15T11:00:00.000Z",
      "updated_at": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

**Message Content Format**:
```
User: [Name] | [Email] | [Address]
Order: total_items=[N] total_amount=[X] [Product1 xQty, Product2 xQty]
Payment: [Payment Type] | Status: [Status]
Note: [Context Message]
```

**Notes**:
- Messages are sorted by `created_at` descending (newest first)
- Messages are logged even if WhatsApp send fails
- Used for audit trail and admin notifications

---

### 6. Admin Users

#### GET /api/admin/users/
**Description**: List all registered users.

**Request**:
```http
GET /api/admin/users/?limit=50&skip=0 HTTP/1.1
Host: localhost:5000
```

**Query Parameters**:
- `limit` (integer, optional, default: 50): Maximum number of users to return
- `skip` (integer, optional, default: 0): Number of users to skip

**Success Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "address": "123 Main Street, City, State 12345",
      "mob": "9876543210",
      "gender": "male",
      "created_at": "2024-01-10T08:00:00.000Z",
      "updated_at": "2024-01-10T08:00:00.000Z"
    }
  ]
}
```

**Notes**:
- Password fields are never returned
- All users are returned (no filtering)

---

#### GET /api/admin/users/{user_id}
**Description**: Get specific user details.

**Request**:
```http
GET /api/admin/users/507f1f77bcf86cd799439011 HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `user_id` (string, required): User's ID

**Success Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "address": "123 Main Street, City, State 12345",
  "mob": "9876543210",
  "gender": "male",
  "created_at": "2024-01-10T08:00:00.000Z",
  "updated_at": "2024-01-10T08:00:00.000Z"
}
```

**Error Response**:
- **404 Not Found**: `{"message": "not found"}`

---

#### DELETE /api/admin/users/{user_id}
**Description**: Delete a user and related data.

**Request**:
```http
DELETE /api/admin/users/507f1f77bcf86cd799439011 HTTP/1.1
Host: localhost:5000
```

**Path Parameters**:
- `user_id` (string, required): User's ID

**Success Response** (200 OK):
```json
{
  "deleted": true
}
```

**Error Response**:
- **404 Not Found**: `{"message": "not found"}`

**Side Effects**:
- User is permanently deleted
- User's cart is deleted
- User's orders are retained (for audit trail)

---

## Data Models

### User Model
```json
{
  "_id": "string (ObjectId)",
  "name": "string",
  "email": "string (unique, lowercase)",
  "address": "string",
  "mob": "string",
  "gender": "string (lowercase)",
  "hashed_password": "string (never returned)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Product Model
```json
{
  "_id": "string (ObjectId)",
  "name": "string (required)",
  "slug": "string (unique, auto-generated from name)",
  "description": "string",
  "category": "string",
  "price": "number",
  "compare_at_price": "number",
  "stock_qty": "integer",
  "status": "string (active | out-of-stock | hidden)",
  "tags": ["string"],
  "images": [
    {
      "url": "string",
      "alt": "string",
      "is_primary": "boolean"
    }
  ],
  "attributes": {},
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Cart Model
```json
{
  "_id": "string (ObjectId)",
  "user_id": "string (unique per user)",
  "items": [
    {
      "product_id": "string (ObjectId)",
      "product_name": "string",
      "quantity": "integer",
      "price": "number",
      "subtotal": "number"
    }
  ],
  "total_amount": "number",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Order Model
```json
{
  "_id": "string (ObjectId)",
  "user_id": "string",
  "items": [
    {
      "product_id": "string (ObjectId)",
      "product_name": "string",
      "quantity": "integer",
      "price": "number",
      "subtotal": "number"
    }
  ],
  "total_items": "integer",
  "total_amount": "number",
  "payment_type": "string",
  "status": "string (Pending | Paid | Accepted | Denied)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Payment Model
```json
{
  "_id": "string (ObjectId)",
  "order_id": "string",
  "user_id": "string",
  "amount": "number",
  "currency": "string (usd)",
  "method": "string (online | offline)",
  "provider": "string (stripe | cod)",
  "status": "string (requires_action | succeeded | failed | canceled)",
  "provider_payment_intent_id": "string | null",
  "metadata": {},
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

## Error Handling

### Standard Error Response Format
```json
{
  "message": "Error description"
}
```

### HTTP Status Codes
- **200 OK**: Request successful
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid request data or validation error
- **401 Unauthorized**: Authentication failed
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

### Common Error Messages
- `"message": "user_id is required"`
- `"message": "invalid product_id"`
- `"message": "product not found"`
- `"message": "cart is empty"`
- `"message": "order not found"`
- `"message": "payment not found"`
- `"message": "invalid credentials"`
- `"message": "Email already registered"`

---

## Complete Flow Examples

### Example 1: Complete Online Purchase Flow

1. **Register User**
   ```
   POST /api/user/auth/register
   → Save user_id from response
   ```

2. **Browse Products**
   ```
   GET /api/user/products/?status=active&category=cakes
   → Save product_id from response
   ```

3. **Add to Cart**
   ```
   POST /api/user/cart/add
   {
     "user_id": "...",
     "product_id": "...",
     "qty": 2
   }
   ```

4. **View Cart**
   ```
   GET /api/user/cart/view?user_id=...
   ```

5. **Create Order**
   ```
   POST /api/user/order/create
   {
     "user_id": "...",
     "payment_type": "ONLINE"
   }
   → Save order_id from response
   ```

6. **Initiate Payment**
   ```
   POST /api/user/payment/initiate
   {
     "user_id": "...",
     "order_id": "...",
     "method": "online"
   }
   → Save client_secret from response
   ```

7. **Process Payment with Stripe.js** (Frontend)
   ```javascript
   const stripe = Stripe('pk_test_...'); // From frontend config
   const result = await stripe.confirmCardPayment(client_secret, {...});
   ```

8. **Confirm Payment**
   ```
   POST /api/user/payment/confirm
   {
     "order_id": "...",
     "outcome": "succeeded",
     "provider_payment_intent_id": "..."
   }
   → Order status becomes "Paid"
   → WhatsApp notification sent to admin
   ```

9. **Check Order Status**
   ```
   GET /api/user/order/status/{order_id}
   ```

### Example 2: COD Purchase Flow

1. **Steps 1-4** (Same as above)

2. **Create Order (COD)**
   ```
   POST /api/user/order/create
   {
     "user_id": "...",
     "payment_type": "COD"
   }
   → WhatsApp notification sent immediately
   ```

3. **Initiate COD Payment** (Optional)
   ```
   POST /api/user/payment/initiate
   {
     "user_id": "...",
     "order_id": "...",
     "method": "offline"
   }
   ```

4. **Admin Updates Order Status**
   ```
   PUT /api/admin/orders/{order_id}/status
   {
     "status": "Accepted"
   }
   ```

---

## Frontend Integration Notes

### Stripe Integration
1. **Install Stripe.js**:
   ```html
   <script src="https://js.stripe.com/v3/"></script>
   ```

2. **Initialize Stripe** (in your frontend):
   ```javascript
   const stripe = Stripe('pk_test_...'); // From YOUR frontend .env/config
   ```

3. **Get client_secret** from `/api/user/payment/initiate` endpoint

4. **Process Payment**:
   ```javascript
   const result = await stripe.confirmCardPayment(clientSecret, {
     payment_method: { card: cardElement }
   });
   ```

5. **Confirm with Backend**:
   ```javascript
   await fetch('/api/user/payment/confirm', {
     method: 'POST',
     body: JSON.stringify({
       order_id: orderId,
       outcome: result.error ? 'failed' : 'succeeded',
       provider_payment_intent_id: result.paymentIntent?.id
     })
   });
   ```

### Important Configuration
- **Backend**: Uses `STRIPE_SECRET_KEY` from `.env` (never exposed)
- **Frontend**: Uses `STRIPE_PUBLIC_KEY` from its own config (safe to expose)
- Never use secret key in frontend code

### Authentication
- No JWT tokens are currently implemented
- User authentication is stateless (no session)
- Frontend should store `user_id` after login/register

### Pagination
- Use `limit` and `skip` query parameters
- Default `limit`: 50
- Default `skip`: 0

### ID Format
- All IDs are 24-character MongoDB ObjectId hex strings
- Always returned as strings (never as ObjectId objects)

---

## Additional Notes

### WhatsApp Notifications
- Sent when order is created with `payment_type: "COD"` or `"WHATSAPP"`
- Sent when online payment is confirmed with `outcome: "succeeded"`
- Always logged in database even if WhatsApp send fails
- Requires `TEXTMEBOT_API_KEY` and `ADMIN_PHONE` in backend `.env`

### Cart Behavior
- One cart per user (automatically created if doesn't exist)
- Cart is cleared after order creation
- Total amount is auto-calculated
- Product prices are refreshed from product data on add/update

### Order Status Flow
1. `Pending` - Order created
2. `Paid` - Payment completed (online) or order accepted (COD)
3. `Accepted` - Admin accepted order
4. `Denied` - Admin denied order

### Security Notes
- No authentication/authorization currently enforced
- All endpoints are publicly accessible
- Admin passwords stored in plaintext (not recommended for production)
- User passwords are hashed using werkzeug

---

**Last Updated**: 2024-01-15  
**API Version**: 1.0  
**Base URL**: `http://localhost:5000`
