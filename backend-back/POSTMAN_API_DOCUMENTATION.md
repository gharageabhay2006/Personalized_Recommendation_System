# Cafe Website Backend - Postman API Documentation

## 🚀 Base Configuration

### **Base URL**
```
http://localhost:5000/api
```

### **Headers**
All requests should include:
```
Content-Type: application/json
```

### **Authentication**
- **User Authentication**: Email/password based (no JWT tokens)
- **Admin Authentication**: Username/password based (no JWT tokens)
- **Session Management**: Use localStorage/sessionStorage for frontend

---

## 📋 System Endpoints

### **Health Check**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/health` | System health check | `{"status": "ok"}` |

**Postman Collection:**
```
GET http://localhost:5000/health
```

### **Auth Test**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/test-auth` | Authentication test | `{"message": "Auth working"}` |

**Postman Collection:**
```
GET http://localhost:5000/test-auth
```

---

## 👤 User Endpoints

### **Authentication**

#### **Register User**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/user/auth/register` | Register new user | `{name, email, pass, address, mob, gender}` | `{_id, name, email, address, mob, gender, created_at}` |

**Postman Collection:**
```
POST http://localhost:5000/api/user/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "pass": "password123",
  "address": "123 Main St, City",
  "mob": "1234567890",
  "gender": "male"
}
```

**Response:**
```json
{
  "_id": "64a1b2c3d4e5f6789012345",
  "name": "John Doe",
  "email": "john@example.com",
  "address": "123 Main St, City",
  "mob": "1234567890",
  "gender": "male",
  "created_at": "2024-01-01T10:00:00Z"
}
```

#### **Login User**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/user/auth/login` | Login user | `{email, pass}` | `{_id, name, email, address, mob, gender}` |

**Postman Collection:**
```
POST http://localhost:5000/api/user/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "pass": "password123"
}
```

**Response:**
```json
{
  "_id": "64a1b2c3d4e5f6789012345",
  "name": "John Doe",
  "email": "john@example.com",
  "address": "123 Main St, City",
  "mob": "1234567890",
  "gender": "male"
}
```

### **Products**

#### **List Products**
| Method | Endpoint | Description | Query Params | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/user/products/` | List all products | `category`, `status`, `q`, `limit`, `skip` | `{items: [{_id, name, description, price, category, status, images}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/products/?status=active&limit=10&skip=0
```

**Query Parameters:**
- `category`: Filter by product category
- `status`: Filter by status (default: 'active')
- `q`: Search query for text search
- `limit`: Number of items to return (default: 50)
- `skip`: Number of items to skip (default: 0)

**Response:**
```json
{
  "items": [
    {
      "_id": "64a1b2c3d4e5f6789012345",
      "name": "Chocolate Cake",
      "description": "Delicious chocolate cake",
      "price": 25.99,
      "category": "cakes",
      "status": "active",
      "images": ["image1.jpg", "image2.jpg"]
    }
  ]
}
```

#### **Get Product**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/user/products/<id>` | Get specific product | `{_id, name, description, price, category, status, images, tags}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/products/64a1b2c3d4e5f6789012345
```

**Response:**
```json
{
  "_id": "64a1b2c3d4e5f6789012345",
  "name": "Chocolate Cake",
  "description": "Delicious chocolate cake with rich cocoa flavor",
  "price": 25.99,
  "category": "cakes",
  "status": "active",
  "images": ["image1.jpg", "image2.jpg"],
  "tags": ["chocolate", "cake", "dessert"]
}
```

### **Cart Management**

#### **View Cart**
| Method | Endpoint | Description | Request Body/Query | Response |
|--------|----------|-------------|-------------------|----------|
| GET | `/user/cart/view` | View user's cart | `user_id` (query or body) | `{_id, user_id, items, total_amount}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/cart/view?user_id=64a1b2c3d4e5f6789012345
```

**Response:**
```json
{
  "_id": "64a1b2c3d4e5f6789012345",
  "user_id": "64a1b2c3d4e5f6789012345",
  "items": [
    {
      "product_id": "64a1b2c3d4e5f6789012346",
      "product_name": "Chocolate Cake",
      "quantity": 2,
      "price": 25.99,
      "subtotal": 51.98
    }
  ],
  "total_amount": 51.98
}
```

#### **Add to Cart**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/user/cart/add` | Add item to cart | `{user_id, product_id, qty}` | `{_id, user_id, items, total_amount}` |

**Postman Collection:**
```
POST http://localhost:5000/api/user/cart/add
Content-Type: application/json

{
  "user_id": "64a1b2c3d4e5f6789012345",
  "product_id": "64a1b2c3d4e5f6789012346",
  "qty": 2
}
```

#### **Update Cart**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| PUT | `/user/cart/update` | Update item quantity | `{user_id, product_id, qty}` | `{_id, user_id, items, total_amount}` |

**Postman Collection:**
```
PUT http://localhost:5000/api/user/cart/update
Content-Type: application/json

{
  "user_id": "64a1b2c3d4e5f6789012345",
  "product_id": "64a1b2c3d4e5f6789012346",
  "qty": 3
}
```

#### **Remove from Cart**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| DELETE | `/user/cart/remove` | Remove item from cart | `{user_id, product_id}` | `{_id, user_id, items, total_amount}` |

**Postman Collection:**
```
DELETE http://localhost:5000/api/user/cart/remove
Content-Type: application/json

{
  "user_id": "64a1b2c3d4e5f6789012345",
  "product_id": "64a1b2c3d4e5f6789012346"
}
```

### **Orders**

#### **Create Order**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/user/order/create` | Create new order | `{user_id, payment_type}` | `{_id, user_id, items, total_items, total_amount, payment_type, status, created_at}` |

**Postman Collection:**
```
POST http://localhost:5000/api/user/order/create
Content-Type: application/json

{
  "user_id": "64a1b2c3d4e5f6789012345",
  "payment_type": "COD"
}
```

**Payment Types:**
- `COD`: Cash on Delivery (triggers WhatsApp notification)
- `WHATSAPP`: WhatsApp direct order (triggers WhatsApp notification)
- `ONLINE`: Online payment (no immediate WhatsApp)

**Response:**
```json
{
  "_id": "64a1b2c3d4e5f6789012347",
  "user_id": "64a1b2c3d4e5f6789012345",
  "items": [
    {
      "product_id": "64a1b2c3d4e5f6789012346",
      "product_name": "Chocolate Cake",
      "quantity": 2,
      "price": 25.99,
      "subtotal": 51.98
    }
  ],
  "total_items": 2,
  "total_amount": 51.98,
  "payment_type": "COD",
  "status": "Pending",
  "created_at": "2024-01-01T10:00:00Z"
}
```

#### **Get Order Status**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/user/order/status/<order_id>` | Get order status | `{_id, status}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/order/status/64a1b2c3d4e5f6789012347
```

**Response:**
```json
{
  "_id": "64a1b2c3d4e5f6789012347",
  "status": "Pending"
}
```

#### **Get Order Detail**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/user/order/detail/<order_id>` | Get order details | `{_id, user_id, items, total_items, total_amount, payment_type, status, created_at}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/order/detail/64a1b2c3d4e5f6789012347
```

#### **Get Order History**
| Method | Endpoint | Description | Request Body/Query | Response |
|--------|----------|-------------|-------------------|----------|
| GET | `/user/order/history` | Get user's order history | `user_id` (query or body) | `{items: [{_id, items, total_amount, status, created_at}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/order/history?user_id=64a1b2c3d4e5f6789012345&limit=10&skip=0
```

### **Payments**

#### **Initiate Payment**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/user/payment/initiate` | Start payment process | `{user_id, order_id, method}` | `{_id, order_id, amount, currency, method, provider, status, provider_payment_intent_id}` |

**Postman Collection:**
```
POST http://localhost:5000/api/user/payment/initiate
Content-Type: application/json

{
  "user_id": "64a1b2c3d4e5f6789012345",
  "order_id": "64a1b2c3d4e5f6789012347",
  "method": "online"
}
```

**Response:**
```json
{
  "_id": "64a1b2c3d4e5f6789012348",
  "order_id": "64a1b2c3d4e5f6789012347",
  "amount": 51.98,
  "currency": "USD",
  "method": "online",
  "provider": "stripe",
  "status": "pending",
  "provider_payment_intent_id": "pi_test_1234567890"
}
```

#### **Confirm Payment**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/user/payment/confirm` | Confirm payment | `{order_id, outcome, provider_payment_intent_id}` | `{_id, order_id, status, provider_payment_intent_id}` |

**Postman Collection:**
```
POST http://localhost:5000/api/user/payment/confirm
Content-Type: application/json

{
  "order_id": "64a1b2c3d4e5f6789012347",
  "outcome": "succeeded",
  "provider_payment_intent_id": "pi_test_1234567890"
}
```

**Outcome Values:**
- `succeeded`: Payment successful (triggers WhatsApp notification)
- `failed`: Payment failed
- `canceled`: Payment canceled

#### **Get Payment Status**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/user/payment/status/<order_id>` | Check payment status | `{order_id, status, provider_payment_intent_id}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/payment/status/64a1b2c3d4e5f6789012347
```

### **Recommendations**

#### **Track User Interaction**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/user/recommend/track` | Track user interaction | `{user_id, product_id, event}` | `{tracked: true}` |

**Postman Collection:**
```
POST http://localhost:5000/api/user/recommend/track
Content-Type: application/json

{
  "user_id": "64a1b2c3d4e5f6789012345",
  "product_id": "64a1b2c3d4e5f6789012346",
  "event": "click"
}
```

**Event Types:**
- `click`: Product clicked
- `view`: Product viewed
- `add_to_cart`: Added to cart
- `purchase`: Product purchased

#### **Get Recommendations**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/user/recommend/suggest` | Get product recommendations | `{popular: [{_id: product_id, count}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/user/recommend/suggest
```

**Response:**
```json
{
  "popular": [
    {
      "_id": "64a1b2c3d4e5f6789012346",
      "count": 15
    },
    {
      "_id": "64a1b2c3d4e5f6789012347",
      "count": 12
    }
  ]
}
```

---

## 🔧 Admin Endpoints

### **Authentication**

#### **Admin Login**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/admin/auth/login` | Admin login | `{username, password}` | `{message, user}` |

**Postman Collection:**
```
POST http://localhost:5000/api/admin/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": "admin"
}
```

#### **Admin Signup**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/admin/auth/signup` | Create admin | `{username, password}` | `{message, user}` |

**Postman Collection:**
```
POST http://localhost:5000/api/admin/auth/signup
Content-Type: application/json

{
  "username": "newadmin",
  "password": "newpassword123"
}
```

#### **Admin Logout**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| POST | `/admin/auth/logout` | Admin logout | `{message}` |

**Postman Collection:**
```
POST http://localhost:5000/api/admin/auth/logout
```

### **Product Management**

#### **Create Product**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/admin/products/` | Create product | `{name, description, category, price, stock_qty, status, tags, images}` | `{_id, name, description, price, category, status, created_at}` |

**Postman Collection:**
```
POST http://localhost:5000/api/admin/products/
Content-Type: application/json

{
  "name": "Vanilla Cake",
  "description": "Delicious vanilla cake with creamy frosting",
  "category": "cakes",
  "price": 22.99,
  "stock_qty": 10,
  "status": "active",
  "tags": ["vanilla", "cake", "dessert"],
  "images": ["vanilla1.jpg", "vanilla2.jpg"]
}
```

#### **List Products**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/admin/products/` | List all products | `{items: [{_id, name, description, price, category, status}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/products/
```

#### **Get Product**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/admin/products/<id>` | Get specific product | `{_id, name, description, price, category, status, tags, images}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/products/64a1b2c3d4e5f6789012346
```

#### **Update Product**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| PUT | `/admin/products/<id>` | Update product | `{name, description, price, stock_qty, status, tags, images}` | `{_id, name, description, price, category, status, updated_at}` |

**Postman Collection:**
```
PUT http://localhost:5000/api/admin/products/64a1b2c3d4e5f6789012346
Content-Type: application/json

{
  "name": "Updated Vanilla Cake",
  "price": 24.99,
  "stock_qty": 15
}
```

#### **Delete Product**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| DELETE | `/admin/products/<id>` | Delete product | `{deleted: true}` |

**Postman Collection:**
```
DELETE http://localhost:5000/api/admin/products/64a1b2c3d4e5f6789012346
```

### **Order Management**

#### **List Orders**
| Method | Endpoint | Description | Query Params | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/admin/orders/` | List all orders | `limit`, `skip` | `{items: [{_id, user_id, items, total_amount, payment_type, status, created_at}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/orders/?limit=10&skip=0
```

#### **Get Order**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/admin/orders/<id>` | Get specific order | `{_id, user_id, items, total_items, total_amount, payment_type, status, created_at}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/orders/64a1b2c3d4e5f6789012347
```

#### **Update Order Status**
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| PUT | `/admin/orders/<id>/status` | Update order status | `{status: "Accepted" or "Denied"}` | `{_id, user_id, items, total_amount, status, updated_at}` |

**Postman Collection:**
```
PUT http://localhost:5000/api/admin/orders/64a1b2c3d4e5f6789012347/status
Content-Type: application/json

{
  "status": "Accepted"
}
```

**Status Values:**
- `Accepted`: Order accepted by admin
- `Denied`: Order rejected by admin

#### **Delete Order**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| DELETE | `/admin/orders/<id>` | Delete order | `{deleted: true}` |

**Postman Collection:**
```
DELETE http://localhost:5000/api/admin/orders/64a1b2c3d4e5f6789012347
```

#### **Get Dashboard Statistics**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/admin/orders/stats` | Get dashboard statistics | `{total_users, total_orders, pending_orders, accepted_orders, denied_orders, total_products, total_messages}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/orders/stats
```

**Response:**
```json
{
  "total_users": 150,
  "total_orders": 75,
  "pending_orders": 12,
  "accepted_orders": 58,
  "denied_orders": 5,
  "total_products": 25,
  "total_messages": 45
}
```

### **User Management**

#### **List Users**
| Method | Endpoint | Description | Query Params | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/admin/users/` | List all users | `limit`, `skip` | `{items: [{_id, name, email, address, mob, gender, created_at}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/users/?limit=10&skip=0
```

#### **Get User**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/admin/users/<id>` | Get specific user | `{_id, name, email, address, mob, gender, created_at}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/users/64a1b2c3d4e5f6789012345
```

#### **Delete User**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| DELETE | `/admin/users/<id>` | Delete user | `{deleted: true}` |

**Postman Collection:**
```
DELETE http://localhost:5000/api/admin/users/64a1b2c3d4e5f6789012345
```

### **Payment Management**

#### **List Payments**
| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/admin/payments/` | List all payments | `{items: [{_id, order_id, user_id, amount, currency, method, provider, status, created_at}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/payments/
```

### **Message Management**

#### **List Messages**
| Method | Endpoint | Description | Query Params | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/admin/messages/` | List all messages | `limit`, `skip` | `{items: [{_id, user_id, order_id, channel, content, meta, created_at}]}` |

**Postman Collection:**
```
GET http://localhost:5000/api/admin/messages/?limit=10&skip=0
```

**Response:**
```json
{
  "items": [
    {
      "_id": "64a1b2c3d4e5f6789012349",
      "user_id": "64a1b2c3d4e5f6789012345",
      "order_id": "64a1b2c3d4e5f6789012347",
      "channel": "whatsapp",
      "content": "User: John Doe | john@example.com | 123 Main St\nOrder: total_items=2 total_amount=51.98 [Chocolate Cake x2]\nPayment: COD | Status: Pending\nNote: New order placed",
      "meta": {
        "type": "admin_notification"
      },
      "created_at": "2024-01-01T10:00:00Z"
    }
  ]
}
```

---

## 🔄 Complete Order Flow Examples

### **1. COD Order Flow**
```
1. POST /user/auth/register (Create user)
2. POST /user/cart/add (Add items to cart)
3. POST /user/order/create (Create COD order)
   → Triggers WhatsApp notification to admin
4. GET /user/order/status/<order_id> (Check status)
5. PUT /admin/orders/<id>/status (Admin accepts/denies)
```

### **2. Online Payment Flow**
```
1. POST /user/auth/register (Create user)
2. POST /user/cart/add (Add items to cart)
3. POST /user/order/create (Create order with payment_type: "ONLINE")
4. POST /user/payment/initiate (Start payment)
5. POST /user/payment/confirm (Confirm payment)
   → Triggers WhatsApp notification on success
6. GET /user/order/status/<order_id> (Check status)
```

### **3. WhatsApp Direct Order Flow**
```
1. POST /user/auth/register (Create user)
2. POST /user/cart/add (Add items to cart)
3. POST /user/order/create (Create order with payment_type: "WHATSAPP")
   → Triggers WhatsApp notification to admin
4. GET /user/order/status/<order_id> (Check status)
```

---

## 📱 WhatsApp Integration

### **When WhatsApp Messages are Sent:**
1. **COD Orders**: Immediately when order is created
2. **WhatsApp Orders**: Immediately when order is created
3. **Successful Online Payments**: When payment is confirmed as "succeeded"

### **WhatsApp Message Format:**
```
User: [Customer Name] | [Customer Email] | [Customer Address]
Order: total_items=[X] total_amount=[Y] [Product1 xQty, Product2 xQty]
Payment: [COD/Stripe/WhatsApp] | Status: Pending
Note: New order placed / Online payment succeeded
```

### **Admin Phone Number:**
- **Configured**: `+918767432720`
- **API**: TextMeBot
- **Messages**: Sent automatically on order events

---

## 🚨 Error Responses

All endpoints return appropriate HTTP status codes:

- **200**: Success
- **201**: Created
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (invalid credentials)
- **404**: Not Found
- **500**: Internal Server Error

**Error Response Format:**
```json
{
  "message": "Error description"
}
```

---

## 📝 Postman Collection Setup

### **Environment Variables**
Create a Postman environment with:
```
base_url: http://localhost:5000/api
user_id: (will be set after registration)
order_id: (will be set after order creation)
product_id: (will be set after product creation)
```

### **Pre-request Scripts**
For endpoints requiring user_id, add:
```javascript
pm.environment.set("user_id", pm.response.json()._id);
```

### **Test Scripts**
Add response validation:
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has required fields", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('_id');
});
```

---

## 🔧 Configuration

### **Environment Variables Required**
```env
# Database
MONGO_URI=mongodb://localhost:27017/cafe

# Stripe (for online payments)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...

# WhatsApp Notifications
TEXTMEBOT_API_KEY=your_textmebot_api_key
ADMIN_PHONE=+918767432720

# Flask
SECRET_KEY=your_secret_key
FLASK_DEBUG=1
CORS_ORIGINS=*
```

---

## 🎯 Testing Checklist

### **User Flow Testing**
- [ ] User registration
- [ ] User login
- [ ] Browse products
- [ ] Add to cart
- [ ] Update cart
- [ ] Remove from cart
- [ ] Create COD order
- [ ] Create online payment order
- [ ] Track order status
- [ ] View order history

### **Admin Flow Testing**
- [ ] Admin login
- [ ] Create product
- [ ] Update product
- [ ] Delete product
- [ ] List orders
- [ ] Update order status
- [ ] List users
- [ ] Delete user
- [ ] View messages
- [ ] Check dashboard stats

### **WhatsApp Integration Testing**
- [ ] COD order triggers WhatsApp
- [ ] WhatsApp order triggers WhatsApp
- [ ] Successful payment triggers WhatsApp
- [ ] Messages logged in database
- [ ] Admin receives notifications

---

This documentation provides complete coverage of all endpoints with detailed Postman examples for testing the entire cafe website backend system.
