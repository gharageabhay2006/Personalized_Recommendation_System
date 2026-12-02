# Frontend-Backend Integration Documentation

Complete guide explaining how the frontend application communicates with the backend API. This document describes every endpoint integration with detailed examples, request/response formats, and step-by-step flows.

---

## Table of Contents

1. [API Communication Overview](#api-communication-overview)
2. [Authentication Endpoints](#authentication-endpoints)
3. [Product Endpoints](#product-endpoints)
4. [Cart Endpoints](#cart-endpoints)
5. [Order Endpoints](#order-endpoints)
6. [Payment Endpoints](#payment-endpoints)
7. [User Management Endpoints](#user-management-endpoints)
8. [Recommendation Endpoints](#recommendation-endpoints)
9. [Admin Endpoints](#admin-endpoints)
10. [Complete User Journey Examples](#complete-user-journey-examples)

---

## API Communication Overview

### How the Frontend Connects to Backend

The frontend application communicates with the backend API through HTTP requests. All communication is handled through a centralized system that manages:

**Base URL Configuration**:
The frontend needs to know where the backend server is located. This is configured through environment variables or defaults to `http://localhost:5000`. For example, if your backend runs on port 5000, all API calls will go to that address.

**Request Processing**:
When the frontend wants to communicate with the backend:
1. It constructs the full URL by combining the base URL with the endpoint path
2. Determines the HTTP method needed (GET for reading data, POST for creating, PUT for updating, DELETE for removing)
3. Prepares the request body if needed (for POST/PUT requests)
4. Sets appropriate headers (Content-Type for JSON requests)
5. Sends the HTTP request
6. Waits for and processes the response

**Response Handling**:
The backend responds with:
- **Success responses**: Return the requested data in JSON format
- **Error responses**: Return an error message explaining what went wrong

**Example**: When a user wants to see products:
- Frontend sends: `GET http://localhost:5000/api/user/products/`
- Backend responds: `{ "items": [product1, product2, ...] }`
- Frontend displays the products to the user

---

## Authentication Endpoints

### User Registration Flow

**What Happens**: When a new user wants to create an account, the frontend collects their information and sends it to the backend.

**Step-by-Step Process**:

1. **User Fills Registration Form**:
   The user enters their personal information:
   - Full Name: "John Doe"
   - Email: "john.doe@example.com"
   - Password: "SecurePass123"
   - Address: "123 Main Street, City, State 12345"
   - Mobile: "9876543210"
   - Gender: "male"

2. **Frontend Prepares Request**:
   The frontend takes all the form data and creates a JSON object:
   ```json
   {
     "name": "John Doe",
     "email": "john.doe@example.com",
     "pass": "SecurePass123",
     "address": "123 Main Street, City, State 12345",
     "mob": "9876543210",
     "gender": "male"
   }
   ```

3. **Sends HTTP Request**:
   The frontend makes a POST request to the registration endpoint:
   ```
   POST http://localhost:5000/api/user/auth/register
   Content-Type: application/json
   
   {
     "name": "John Doe",
     "email": "john.doe@example.com",
     "pass": "SecurePass123",
     "address": "123 Main Street, City, State 12345",
     "mob": "9876543210",
     "gender": "male"
   }
   ```

4. **Backend Processes Request**:
   The backend:
   - Validates all required fields are present
   - Checks if email is already registered
   - Hashes the password (never stores plain text)
   - Creates a new user record in the database
   - Generates a unique user ID

5. **Backend Responds**:
   If successful, the backend returns the created user (without password):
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

6. **Frontend Handles Response**:
   - Stores the user information in application state
   - Saves user data to browser localStorage (for session persistence)
   - Removes any password fields before saving (security)
   - Redirects user to the home page
   - User is now considered "logged in"

**Error Scenarios**:
- **Email Already Registered**: Backend returns error `{"message": "Email already registered"}`, frontend displays this to the user
- **Missing Fields**: Backend returns `{"message": "Missing fields: email, pass"}`, frontend shows validation error

### User Login Flow

**What Happens**: An existing user provides their email and password to access their account.

**Step-by-Step Process**:

1. **User Enters Credentials**:
   - Email: "john.doe@example.com"
   - Password: "SecurePass123"

2. **Frontend Prepares Request**:
   ```json
   {
     "email": "john.doe@example.com",
     "pass": "SecurePass123"
   }
   ```

3. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/user/auth/login
   Content-Type: application/json
   
   {
     "email": "john.doe@example.com",
     "pass": "SecurePass123"
   }
   ```

4. **Backend Validates**:
   - Finds user by email
   - Compares provided password with stored hashed password
   - If match: returns user object
   - If no match: returns authentication error

5. **Backend Response (Success)**:
   ```json
   {
     "_id": "507f1f77bcf86cd799439011",
     "name": "John Doe",
     "email": "john.doe@example.com",
     "address": "123 Main Street, City, State 12345",
     "mob": "9876543210",
     "gender": "male",
     "created_at": "2024-01-15T10:30:00.000Z"
   }
   ```

6. **Frontend Response Handling**:
   - Sets user as currently logged in
   - Stores user data in localStorage
   - Clears any previous admin session (if exists)
   - Redirects to home page or previously intended page

**Error Response**:
```json
{
  "message": "invalid credentials"
}
```
Frontend displays "Invalid email or password" to the user.

### Admin Login Flow

**What Happens**: Administrators log in with username and password to access the admin panel.

**Step-by-Step Process**:

1. **Admin Enters Credentials**:
   - Username: "admin"
   - Password: "admin123"

2. **Frontend Prepares Request**:
   ```json
   {
     "username": "admin",
     "password": "admin123"
   }
   ```

3. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/admin/auth/login
   Content-Type: application/json
   
   {
     "username": "admin",
     "password": "admin123"
   }
   ```

4. **Backend Validates**:
   - Checks if admin username exists
   - Compares password (admin passwords stored differently than user passwords)
   - Returns success or error

5. **Backend Response (Success)**:
   ```json
   {
     "message": "Login successful",
     "user": "admin"
   }
   ```

6. **Frontend Response Handling**:
   - Creates admin session object
   - Stores admin info in localStorage
   - Clears any existing user session
   - Redirects to admin dashboard

### Session Persistence

**What Happens**: The frontend remembers logged-in users even after closing the browser.

**How It Works**:
1. When user/admin logs in, their information is saved to browser localStorage
2. On page reload or browser restart, the frontend checks localStorage
3. If valid user/admin data exists, it automatically restores the session
4. User remains logged in without re-entering credentials

**Storage Format**:
- User sessions stored as: `{"_id": "...", "name": "...", "email": "..."}` (no passwords)
- Admin sessions stored as: `{"username": "admin", "user": "admin"}`
- Both stored with keys: `auth:user` and `auth:admin`

---

## Product Endpoints

### Listing Products (User View)

**What Happens**: Users browse available products with optional filtering and search.

**Step-by-Step Process**:

1. **User Action**: User visits products page or home page

2. **Frontend Prepares Request Parameters**:
   The frontend can send various filter parameters:
   ```javascript
   {
     category: "cakes",        // Optional: filter by product category
     status: "active",         // Only show active products
     q: "chocolate",           // Optional: search query
     limit: 12,                // Number of products per page
     skip: 0                   // Pagination offset
   }
   ```

3. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/user/products/?category=cakes&status=active&q=chocolate&limit=12&skip=0
   ```

4. **Backend Processes**:
   - Searches database for products matching criteria
   - Filters by category if provided
   - Filters by status (only active by default)
   - Searches in name, description, tags if query provided
   - Applies pagination (limit and skip)
   - Returns matching products

5. **Backend Response**:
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
             "url": "/uploads/products/cake.jpg",
             "alt": "Chocolate Truffle Cake",
             "is_primary": true
           }
         ],
         "created_at": "2024-01-10T08:00:00.000Z"
       }
     ]
   }
   ```

6. **Frontend Response Handling**:
   - Extracts the `items` array from response
   - Converts image relative paths to absolute URLs
   - Displays products in a grid or list layout
   - Shows product name, price, image, and description
   - Applies pagination controls if needed

**Real Example**:
- User searches for "chocolate" in "cakes" category
- Backend finds 5 matching products
- Frontend displays all 5 in a 3-column grid
- Each product card shows: image, name, price, "Add to Cart" button

### Viewing Single Product Details

**What Happens**: User clicks on a product to see full details.

**Step-by-Step Process**:

1. **User Action**: User clicks on a product card

2. **Frontend Prepares Request**:
   Extracts product ID from the clicked product (e.g., "507f191e810c19729de860ea")

3. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/user/products/507f191e810c19729de860ea
   ```

4. **Backend Finds Product**:
   - Looks up product by ID in database
   - Returns full product details

5. **Backend Response**:
   Same format as list item, but single product object with complete details

6. **Frontend Response Handling**:
   - Displays large product image gallery
   - Shows product name, description, price
   - Shows stock quantity, category, tags
   - Displays "Add to Cart" and "Buy Now" buttons
   - Allows quantity selection
   - **Tracks product view**: Sends tracking event to recommendation system

**Tracking Integration**:
After loading product details, the frontend automatically sends:
```json
{
  "user_id": "507f1f77bcf86cd799439011",  // Current user ID or empty string
  "product_id": "507f191e810c19729de860ea",
  "event": "view"
}
```
This helps the recommendation system learn user preferences.

### Admin: Creating a New Product

**What Happens**: Admin creates a new product with details and optional image uploads.

**Step-by-Step Process**:

1. **Admin Fills Product Form**:
   Admin enters:
   - Name: "Chocolate Truffle Cake"
   - Description: "Rich chocolate cake with truffle frosting"
   - Category: "cakes"
   - Price: 29.99
   - Compare At Price: 35.99
   - Stock Quantity: 15
   - Status: "active"
   - Tags: "chocolate, truffle, dessert"
   - Uploads: 2 image files (cake-front.jpg, cake-side.jpg)

2. **Frontend Prepares Request (With Images)**:
   Since images are being uploaded, the frontend uses FormData format:
   ```
   FormData contains:
   - name: "Chocolate Truffle Cake"
   - description: "Rich chocolate cake with truffle frosting"
   - category: "cakes"
   - price: "29.99"
   - compare_at_price: "35.99"
   - stock_qty: "15"
   - status: "active"
   - tags: '["chocolate", "truffle", "dessert"]' (as JSON string)
   - images: (file) cake-front.jpg
   - images: (file) cake-side.jpg
   ```

3. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/admin/products/
   Content-Type: multipart/form-data; boundary=----WebKitFormBoundary...
   
   [FormData with all fields and files]
   ```

4. **Frontend Prepares Request (Without Images)**:
   If no images are uploaded, uses JSON format:
   ```json
   {
     "name": "Chocolate Truffle Cake",
     "description": "Rich chocolate cake with truffle frosting",
     "category": "cakes",
     "price": 29.99,
     "compare_at_price": 35.99,
     "stock_qty": 15,
     "status": "active",
     "tags": ["chocolate", "truffle", "dessert"]
   }
   ```

5. **Backend Processes**:
   - Validates required fields (name is required)
   - If FormData: saves uploaded images to server storage
   - Generates image URLs (e.g., `/uploads/products/timestamp_filename.jpg`)
   - Creates product record in database
   - Auto-generates slug from name if not provided

6. **Backend Response**:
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
         "url": "/uploads/products/20240115120000_0_cake-front.jpg",
         "alt": "",
         "is_primary": true
       },
       {
         "url": "/uploads/products/20240115120000_1_cake-side.jpg",
         "alt": "",
         "is_primary": false
       }
     ],
     "created_at": "2024-01-15T12:00:00.000Z"
   }
   ```

7. **Frontend Response Handling**:
   - Closes the product creation dialog
   - Reloads the product list
   - Shows success message: "Product created successfully"
   - New product appears in the admin product list

### Admin: Updating Product

**What Happens**: Admin modifies an existing product's information.

**Step-by-Step Process**:

1. **Admin Opens Edit Form**:
   - Loads existing product data
   - Makes changes (e.g., updates price from 29.99 to 34.99)
   - Optionally uploads new images

2. **Frontend Prepares Request**:
   Similar to create, can use FormData (with images) or JSON (without images):
   ```json
   {
     "price": 34.99,
     "stock_qty": 10,
     "status": "out-of-stock"
   }
   ```
   Note: Only changed fields need to be sent (partial update)

3. **Sends HTTP Request**:
   ```
   PUT http://localhost:5000/api/admin/products/507f191e810c19729de860ea
   Content-Type: application/json
   
   {
     "price": 34.99,
     "stock_qty": 10,
     "status": "out-of-stock"
   }
   ```

4. **Backend Updates**:
   - Finds product by ID
   - Updates only provided fields
   - Keeps other fields unchanged
   - Updates `updated_at` timestamp

5. **Backend Response**:
   Returns updated product object with all fields

6. **Frontend Response Handling**:
   - Closes edit dialog
   - Reloads product list to show updated data
   - Shows success message

### Admin: Deleting Product

**What Happens**: Admin removes a product from the system.

**Step-by-Step Process**:

1. **Admin Clicks Delete**:
   - Confirms deletion (popup: "Are you sure?")
   - Product ID: "507f191e810c19729de860ea"

2. **Sends HTTP Request**:
   ```
   DELETE http://localhost:5000/api/admin/products/507f191e810c19729de860ea
   ```

3. **Backend Deletes**:
   - Removes product from database
   - Note: Doesn't delete related orders (for audit trail)

4. **Backend Response**:
   ```json
   {
     "deleted": true
   }
   ```

5. **Frontend Response Handling**:
   - Removes product from list
   - Shows success message

---

## Cart Endpoints

### Viewing Cart Contents

**What Happens**: User views all items currently in their shopping cart.

**Step-by-Step Process**:

1. **User Action**: User clicks "Cart" button or navigates to cart page

2. **Frontend Gets User ID**:
   Retrieves current logged-in user's ID (e.g., "507f1f77bcf86cd799439011")

3. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/user/cart/view?user_id=507f1f77bcf86cd799439011
   ```

4. **Backend Retrieves Cart**:
   - Looks up cart for the user
   - If no cart exists, creates empty cart
   - Returns cart with all items

5. **Backend Response**:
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
       },
       {
         "product_id": "507f191e810c19729de860ef",
         "product_name": "Vanilla Cupcake",
         "quantity": 3,
         "price": 5.99,
         "subtotal": 17.97
       }
     ],
     "total_amount": 77.95,
     "created_at": "2024-01-15T10:00:00.000Z",
     "updated_at": "2024-01-15T10:30:00.000Z"
   }
   ```

6. **Frontend Response Handling**:
   - Displays each item with product name, quantity, price, subtotal
   - Shows total amount at bottom
   - For each item, fetches full product details to show images:
     - Makes additional request: `GET /api/user/products/{product_id}` for each item
     - Combines cart item data with product images
   - Shows "Update Quantity" and "Remove" buttons for each item

### Adding Item to Cart

**What Happens**: User adds a product to their cart or increases quantity if already exists.

**Step-by-Step Process**:

1. **User Action**: User clicks "Add to Cart" on product detail page
   - Product ID: "507f191e810c19729de860ea"
   - Selected Quantity: 2
   - User ID: "507f1f77bcf86cd799439011"

2. **Frontend Prepares Request**:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "qty": 2
   }
   ```

3. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/user/cart/add
   Content-Type: application/json
   
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "qty": 2
   }
   ```

4. **Backend Processes**:
   - Validates user ID and product ID
   - Fetches current product price from product data
   - Finds user's cart (creates if doesn't exist)
   - If product already in cart: adds to existing quantity
   - If product not in cart: adds as new item
   - Recalculates subtotals and total amount
   - Updates cart

5. **Backend Response**:
   Returns updated cart object with the new item

6. **Frontend Response Handling**:
   - Shows success message: "Added to cart"
   - Optionally updates cart badge count
   - Tracks recommendation event: `{ user_id, product_id, event: "add_to_cart" }`
   - If on product page, allows user to continue shopping or go to cart

**Special Case - Adding Existing Item**:
If item already in cart with quantity 2, and user adds 2 more:
- Backend adds quantities: 2 + 2 = 4
- Cart now shows quantity: 4 (not replaced, but added)

### Updating Cart Item Quantity

**What Happens**: User changes the quantity of an item already in cart.

**Step-by-Step Process**:

1. **User Action**: User changes quantity input from 2 to 5 in cart page

2. **Frontend Prepares Request**:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "qty": 5
   }
   ```

3. **Sends HTTP Request**:
   ```
   PUT http://localhost:5000/api/user/cart/update
   Content-Type: application/json
   
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "qty": 5
   }
   ```

4. **Backend Updates**:
   - Validates quantity (must be at least 1)
   - Finds cart item
   - Fetches latest product price (handles price changes)
   - Updates quantity to new value (not added, but replaced)
   - Recalculates subtotal: quantity × current price
   - Updates total amount

5. **Backend Response**:
   Returns updated cart with new quantities and recalculated totals

6. **Frontend Response Handling**:
   - Reloads cart display
   - Shows updated quantities and new totals
   - Real-time update without page refresh

### Removing Item from Cart

**What Happens**: User removes a product entirely from their cart.

**Step-by-Step Process**:

1. **User Action**: User clicks "Remove" or delete icon next to cart item

2. **Frontend Prepares Request**:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea"
   }
   ```

3. **Sends HTTP Request**:
   ```
   DELETE http://localhost:5000/api/user/cart/remove
   Content-Type: application/json
   
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea"
   }
   ```

4. **Backend Removes**:
   - Finds cart item
   - Removes the item completely
   - Recalculates total amount (subtracts item's subtotal)
   - Cart remains even if empty

5. **Backend Response**:
   Returns updated cart (item removed, totals updated)

6. **Frontend Response Handling**:
   - Item disappears from cart display
   - Total amount updated
   - If cart becomes empty, shows "Cart is empty" message

---

## Order Endpoints

### Creating an Order

**What Happens**: User converts their cart into an order for purchase.

**Step-by-Step Process**:

1. **User Action**: User clicks "Place Order" or "Proceed to Checkout"
   - User ID: "507f1f77bcf86cd799439011"
   - Payment Type Selected: "COD" (Cash on Delivery) or "ONLINE" or "WHATSAPP"

2. **Frontend Prepares Request**:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "payment_type": "COD"
   }
   ```

3. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/user/order/create
   Content-Type: application/json
   
   {
     "user_id": "507f1f77bcf86cd799439011",
     "payment_type": "COD"
   }
   ```

4. **Backend Processes**:
   - Validates cart is not empty
   - Creates order record with all cart items
   - Copies items from cart to order (snapshot of current data)
   - Calculates total items and total amount
   - Sets order status to "Pending"
   - **Clears the cart** (removes all items, sets total to 0)
   - If payment type is COD or WHATSAPP: sends WhatsApp notification to admin

5. **Backend Response**:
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
     "created_at": "2024-01-15T11:00:00.000Z"
   }
   ```

6. **Frontend Response Handling**:
   - Saves order ID for payment flow
   - If payment_type is "online":
     - Initiates payment flow (see Payment section)
   - If payment_type is "WHATSAPP":
     - Opens WhatsApp chat with prefilled message
   - If payment_type is "COD":
     - Tracks purchase events for recommendation system
     - Shows success message
     - Redirects to orders page

**Important Note**: Cart is automatically cleared after order creation. This prevents duplicate orders and ensures order accuracy.

### Viewing Order History

**What Happens**: User views all their past and current orders.

**Step-by-Step Process**:

1. **User Action**: User navigates to "My Orders" page

2. **Frontend Prepares Request**:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "limit": 50,
     "skip": 0
   }
   ```

3. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/user/order/history?user_id=507f1f77bcf86cd799439011&limit=50&skip=0
   ```

4. **Backend Retrieves Orders**:
   - Finds all orders for the user
   - Sorts by creation date (newest first)
   - Applies pagination if needed

5. **Backend Response**:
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
         "created_at": "2024-01-15T11:00:00.000Z"
       },
       {
         "_id": "507f191e810c19729de860ec",
         "status": "Paid",
         "total_amount": 120.50,
         ...
       }
     ]
   }
   ```

6. **Frontend Response Handling**:
   - Displays each order in a list
   - Shows order ID (last 8 characters), status, total amount, payment type
   - Color-codes status: Pending (yellow), Paid (green), Accepted (green), Denied (red)
   - For "Pending" orders, shows "Cancel Order" button
   - Displays order date

### Canceling an Order

**What Happens**: User cancels a pending order.

**Step-by-Step Process**:

1. **User Action**: User clicks "Cancel Order" button
   - Order ID: "507f191e810c19729de860eb"
   - Confirmation: User confirms cancellation

2. **Frontend Prepares Request**:
   The cancel function uses the admin endpoint to set status to "Denied":
   ```json
   {
     "status": "Denied"
   }
   ```

3. **Sends HTTP Request**:
   ```
   PUT http://localhost:5000/api/admin/orders/507f191e810c19729de860eb/status
   Content-Type: application/json
   
   {
     "status": "Denied"
   }
   ```

4. **Backend Updates**:
   - Finds order by ID
   - Changes status from "Pending" to "Denied"
   - Updates timestamp

5. **Backend Response**:
   Returns updated order object

6. **Frontend Response Handling**:
   - Reloads order list
   - Shows updated status (now "Denied")
   - Displays success message

**Note**: Only "Pending" orders can be canceled. Paid or Accepted orders cannot be canceled by user.

### Admin: Viewing All Orders

**What Happens**: Admin views all orders from all users for management.

**Step-by-Step Process**:

1. **Admin Action**: Admin navigates to "Manage Orders" page

2. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/admin/orders/?limit=10&skip=0
   ```

3. **Backend Retrieves**:
   - Gets all orders from all users
   - Sorted by creation date (newest first)
   - Applies pagination

4. **Backend Response**:
   Same format as user order history, but includes orders from all users

5. **Frontend Response Handling**:
   - Displays in table format
   - Shows order ID, user ID, items count, amount, payment type, status
   - Provides actions: View Details, Update Status, Delete

### Admin: Updating Order Status

**What Happens**: Admin accepts or denies an order.

**Step-by-Step Process**:

1. **Admin Action**: Admin clicks "Update Status" on a pending order
   - Order ID: "507f191e810c19729de860eb"
   - Selects new status: "Accepted" or "Denied"

2. **Frontend Prepares Request**:
   ```json
   {
     "status": "Accepted"
   }
   ```

3. **Sends HTTP Request**:
   ```
   PUT http://localhost:5000/api/admin/orders/507f191e810c19729de860eb/status
   Content-Type: application/json
   
   {
     "status": "Accepted"
   }
   ```

4. **Backend Updates**:
   - Validates status is "Accepted" or "Denied"
   - Updates order status
   - Updates timestamp

5. **Frontend Response Handling**:
   - Reloads order list
   - Shows updated status
   - Displays success message

**Status Options**:
- **Accepted**: Order is approved, admin will fulfill it
- **Denied**: Order is rejected (canceled)

---

## Payment Endpoints

### Initiating Online Payment

**What Happens**: User chooses to pay online with card, system prepares Stripe payment.

**Step-by-Step Process**:

1. **User Action**: User selects "Online (Card)" payment method and clicks "Place Order"
   - User ID: "507f1f77bcf86cd799439011"
   - Order ID: "507f191e810c19729de860eb" (created in previous step)
   - Payment Method: "online"

2. **Frontend Prepares Request**:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "order_id": "507f191e810c19729de860eb",
     "method": "online"
   }
   ```

3. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/user/payment/initiate
   Content-Type: application/json
   
   {
     "user_id": "507f1f77bcf86cd799439011",
     "order_id": "507f191e810c19729de860eb",
     "method": "online"
   }
   ```

4. **Backend Processes**:
   - Validates order exists and belongs to user
   - Connects to Stripe API
   - Creates Stripe PaymentIntent with order amount
   - Stores payment record in database
   - Returns payment details including client_secret

5. **Backend Response**:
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
       "client_secret": "pi_1234567890abcdef_secret_xyz",
       "stripe_intent_id": "pi_1234567890abcdef"
     },
     "created_at": "2024-01-15T11:05:00.000Z"
   }
   ```

6. **Frontend Response Handling**:
   - Extracts `client_secret` from response (either from `client_secret` field or `metadata.client_secret`)
   - Opens secure payment dialog
   - Initializes Stripe Elements with the client_secret
   - Displays card input form

### Processing Stripe Payment

**What Happens**: User enters card details and payment is processed through Stripe.

**Step-by-Step Process**:

1. **User Action**: User enters card details in payment dialog
   - Card Number: 4242 4242 4242 4242 (test card)
   - Expiry Date: Any future date (e.g., 12/25)
   - CVC: Any 3 digits (e.g., 123)
   - Name: Customer name

2. **Frontend Initializes Stripe**:
   - Loads Stripe.js library
   - Initializes with public key from environment: `pk_test_...`
   - Creates Stripe instance

3. **User Submits Payment**:
   - Frontend collects card element data
   - Calls Stripe API: `stripe.confirmCardPayment(client_secret, { payment_method: { card: cardElement } })`

4. **Stripe Processes**:
   - Validates card details
   - Processes payment (in test mode, uses test cards)
   - Returns payment result

5. **Stripe Response**:
   ```javascript
   {
     paymentIntent: {
       id: "pi_1234567890abcdef",
       status: "succeeded"  // or "failed", "canceled"
     },
     error: null  // or error object if failed
   }
   ```

6. **Frontend Determines Outcome**:
   - If `status === "succeeded"`: outcome = "succeeded"
   - If `status === "canceled"`: outcome = "canceled"
   - Otherwise: outcome = "failed"

7. **Frontend Confirms with Backend**:
   Sends confirmation to backend (see next section)

### Confirming Payment

**What Happens**: After Stripe processes payment, frontend notifies backend of the result.

**Step-by-Step Process**:

1. **Frontend Prepares Request**:
   ```json
   {
     "order_id": "507f191e810c19729de860eb",
     "outcome": "succeeded",
     "provider_payment_intent_id": "pi_1234567890abcdef"
   }
   ```

2. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/user/payment/confirm
   Content-Type: application/json
   
   {
     "order_id": "507f191e810c19729de860eb",
     "outcome": "succeeded",
     "provider_payment_intent_id": "pi_1234567890abcdef"
   }
   ```

3. **Backend Updates**:
   - If outcome is "succeeded":
     - Updates payment status to "succeeded"
     - Updates order status to "Paid"
     - Sends WhatsApp notification to admin
   - If outcome is "failed" or "canceled":
     - Updates payment status accordingly
     - Order remains "Pending"

4. **Backend Response**:
   Returns updated payment object

5. **Frontend Response Handling**:
   - If succeeded:
     - Closes payment dialog
     - Tracks purchase events for all order items (recommendation system)
     - Shows success message: "Payment successful! Order placed."
     - Redirects to orders page
   - If failed:
     - Shows error message
     - Keeps dialog open for retry
     - Allows user to try again with different card

### Initiating COD Payment

**What Happens**: User chooses Cash on Delivery, system creates order without payment processing.

**Step-by-Step Process**:

1. **User Action**: User selects "Cash on Delivery" and clicks "Place Order"

2. **Order Creation** (already described):
   - Creates order with `payment_type: "COD"`

3. **Optional Payment Initiation**:
   If payment initiation is called:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "order_id": "507f191e810c19729de860eb",
     "method": "offline"
   }
   ```

4. **Backend Processes**:
   - Creates payment record with status "requires_action"
   - No Stripe API call (offline payment)
   - Logs COD payment

5. **Response**:
   Returns payment object without client_secret (not needed for COD)

6. **Frontend Response Handling**:
   - No payment dialog (not needed)
   - Tracks purchase events
   - Shows success message
   - Redirects to orders page

**Note**: For COD, WhatsApp notification is sent automatically when order is created, not when payment is confirmed.

### Admin: Viewing All Payments

**What Happens**: Admin views all payment records for monitoring.

**Step-by-Step Process**:

1. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/admin/payments/
   ```

2. **Backend Retrieves**:
   - Gets all payment records
   - Returns up to 50 most recent

3. **Backend Response**:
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
         "created_at": "2024-01-15T11:05:00.000Z"
       }
     ]
   }
   ```

4. **Frontend Response Handling**:
   - Displays in table format
   - Shows order ID, amount, method, provider, status
   - Color-codes status: succeeded (green), failed (red), canceled (yellow), requires_action (blue)

---

## User Management Endpoints

### Admin: Viewing All Users

**What Happens**: Admin views list of all registered users.

**Step-by-Step Process**:

1. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/admin/users/?limit=10&skip=0
   ```

2. **Backend Retrieves**:
   - Gets all users from database
   - Applies pagination

3. **Backend Response**:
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
         "created_at": "2024-01-10T08:00:00.000Z"
       }
     ]
   }
   ```

4. **Frontend Response Handling**:
   - Displays in table
   - Shows user ID, name, email, mobile, created date
   - Provides actions: View Details, Delete

### Admin: Viewing User Details

**What Happens**: Admin views complete information about a specific user.

**Step-by-Step Process**:

1. **Admin Action**: Admin clicks "View Details" on a user

2. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/admin/users/507f1f77bcf86cd799439011
   ```

3. **Backend Response**:
   Returns full user object (same as in list, but single user)

4. **Frontend Response Handling**:
   - Opens dialog showing:
     - User ID
     - Name
     - Email
     - Mobile
     - Address
     - Gender
     - Created date
   - Note: Password fields are never returned (security)

### Admin: Deleting User

**What Happens**: Admin removes a user from the system.

**Step-by-Step Process**:

1. **Admin Action**: Admin clicks "Delete" and confirms

2. **Sends HTTP Request**:
   ```
   DELETE http://localhost:5000/api/admin/users/507f1f77bcf86cd799439011
   ```

3. **Backend Deletes**:
   - Removes user from database
   - Deletes user's cart
   - Note: User's orders are retained for audit trail

4. **Backend Response**:
   ```json
   {
     "deleted": true
   }
   ```

5. **Frontend Response Handling**:
   - Removes user from list
   - Shows success message

---

## Recommendation Endpoints

### Tracking User Interactions

**What Happens**: System tracks user behavior (views, clicks, cart additions, purchases) to improve recommendations.

**Step-by-Step Process**:

1. **Automatic Tracking Triggers**:
   The frontend automatically tracks interactions at various points:
   
   **Product View**: When user views a product detail page
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",  // Or empty string if not logged in
     "product_id": "507f191e810c19729de860ea",
     "event": "view"
   }
   ```

   **Product Click**: When user clicks on a product card
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "event": "click"
   }
   ```

   **Add to Cart**: When user adds product to cart
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "event": "add_to_cart"
   }
   ```

   **Purchase**: When user completes a purchase
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "event": "purchase"
   }
   ```

2. **Sends HTTP Request**:
   ```
   POST http://localhost:5000/api/user/recommend/track
   Content-Type: application/json
   
   {
     "user_id": "507f1f77bcf86cd799439011",
     "product_id": "507f191e810c19729de860ea",
     "event": "view"
   }
   ```

3. **Backend Stores**:
   - Records interaction in database
   - Links user ID (if provided) with product ID and event type
   - Uses this data to calculate recommendations

4. **Backend Response**:
   ```json
   {
     "tracked": true
   }
   ```

5. **Frontend Response Handling**:
   - Errors are silently caught (tracking shouldn't break user experience)
   - If error occurs, logs to console but doesn't show to user

**Important**: All tracking calls are made in the background and don't block the user interface. If tracking fails, it doesn't affect the user's ability to browse or purchase.

### Getting Recommendations

**What Happens**: System suggests products based on user's interaction history or popular items.

**Step-by-Step Process**:

1. **User Action**: User visits home page

2. **Frontend Determines Recommendation Type**:
   - If user is logged in: requests personalized recommendations
   - If user is not logged in: requests popular recommendations

3. **Frontend Prepares Request**:
   ```json
   {
     "user_id": "507f1f77bcf86cd799439011",  // Empty string if not logged in
     "limit": 8,
     "type": "personalized"  // Or "popular"
   }
   ```

4. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/user/recommend/suggest?user_id=507f1f77bcf86cd799439011&limit=8&type=personalized
   ```

5. **Backend Calculates**:
   - **Personalized**: Analyzes user's interaction history, finds products similar to what user viewed/purchased
   - **Popular**: Finds products with most interactions from all users
   - Returns top N recommendations sorted by score

6. **Backend Response**:
   ```json
   {
     "recommendations": [
       {
         "product_id": "507f191e810c19729de860ea",
         "_id": "507f191e810c19729de860ea",
         "score": 45,
         "count": 45,
         "type": "personalized"
       },
       {
         "product_id": "507f191e810c19729de860ef",
         "_id": "507f191e810c19729de860ef",
         "score": 32,
         "count": 32,
         "type": "personalized"
       }
     ]
   }
   ```

7. **Frontend Enhances with Product Details**:
   - For each recommendation, fetches full product information
   - Makes additional requests: `GET /api/user/products/{product_id}` for each recommended product
   - Combines recommendation data with product details:
     ```json
     {
       "_id": "507f191e810c19729de860ea",
       "name": "Chocolate Truffle Cake",
       "price": 29.99,
       "images": [...],
       "recommendationScore": 45,
       "recommendationType": "personalized",
       "isRecommended": true
     }
     ```

8. **Frontend Response Handling**:
   - Displays recommendations in a dedicated section
   - Shows title: "Recommended for You" (if logged in) or "Popular Products" (if not logged in)
   - Displays product cards with images, names, prices
   - Filters out any products that couldn't be fetched (e.g., deleted products)

**Complete Flow Example**:
1. User logs in and browses chocolate cakes
2. System tracks: user viewed 3 chocolate cake products
3. User purchases a chocolate cake
4. System tracks: user purchased chocolate cake
5. Next visit: System recommends similar chocolate products based on viewing and purchase history

---

## Admin Endpoints

### Admin Dashboard Statistics

**What Happens**: Admin views summary statistics on the dashboard.

**Step-by-Step Process**:

1. **Admin Action**: Admin navigates to dashboard

2. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/admin/orders/stats
   ```

3. **Backend Calculates**:
   - Counts total users in database
   - Counts total orders
   - Counts orders by status (pending, accepted, denied)
   - Counts total products
   - Counts WhatsApp notification messages

4. **Backend Response**:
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

5. **Frontend Response Handling**:
   - Displays each statistic in a card
   - Shows icons and color coding
   - Updates in real-time when dashboard is refreshed

### Admin: Viewing Messages (WhatsApp Notifications)

**What Happens**: Admin views all WhatsApp notifications sent to them.

**Step-by-Step Process**:

1. **Sends HTTP Request**:
   ```
   GET http://localhost:5000/api/admin/messages/?limit=10&skip=0
   ```

2. **Backend Retrieves**:
   - Gets all message records (WhatsApp notifications logged)
   - Sorted by creation date (newest first)
   - Applies pagination

3. **Backend Response**:
   ```json
   {
     "items": [
       {
         "_id": "507f191e810c19729de860ed",
         "user_id": "507f1f77bcf86cd799439011",
         "order_id": "507f191e810c19729de860eb",
         "channel": "whatsapp",
         "content": "User: John Doe | john.doe@example.com | 123 Main Street\nOrder: total_items=2 total_amount=59.98 [Chocolate Truffle Cake x2]\nPayment: COD | Status: Pending\nNote: New order placed",
         "meta": {
           "type": "admin_notification"
         },
         "created_at": "2024-01-15T11:00:00.000Z"
       }
     ]
   }
   ```

4. **Frontend Response Handling**:
   - Displays messages in table
   - Shows preview of message content (truncated to 100 characters)
   - On "View" click, opens dialog showing full message
   - Formats message content in monospace font for readability

**Message Content Format**:
Messages contain structured information about orders:
- User information: Name, email, address
- Order details: Items, quantities, total amount
- Payment information: Payment type, status
- Context note: Why notification was sent

---

## Complete User Journey Examples

### Example 1: Complete Online Purchase Journey

**Scenario**: User browses products, adds to cart, and completes online payment.

**Step-by-Step Flow**:

1. **User Registration**:
   - User enters: name, email, password, address, mobile, gender
   - Frontend sends: `POST /api/user/auth/register`
   - Backend creates user account
   - User is logged in automatically

2. **Browse Products**:
   - Frontend sends: `GET /api/user/products/?status=active&limit=12`
   - Backend returns: List of active products
   - Frontend displays products in grid
   - User clicks on product → Tracks: `event: "click"`

3. **View Product Details**:
   - Frontend sends: `GET /api/user/products/{product_id}`
   - Backend returns: Full product details
   - Frontend displays: Product images, description, price
   - Tracks: `event: "view"`

4. **Add to Cart**:
   - User selects quantity: 2
   - Frontend sends: `POST /api/user/cart/add` with `{ user_id, product_id, qty: 2 }`
   - Backend adds item to cart, calculates totals
   - Tracks: `event: "add_to_cart"`

5. **View Cart**:
   - Frontend sends: `GET /api/user/cart/view?user_id={user_id}`
   - Backend returns: Cart with all items and totals
   - Frontend displays: Cart items, quantities, total amount

6. **Proceed to Checkout**:
   - User clicks "Proceed to Checkout"
   - Frontend shows: Order summary, payment options

7. **Create Order**:
   - User selects "Online (Card)" payment
   - Frontend sends: `POST /api/user/order/create` with `{ user_id, payment_type: "online" }`
   - Backend creates order, clears cart
   - Backend returns: Order object with ID

8. **Initiate Payment**:
   - Frontend sends: `POST /api/user/payment/initiate` with `{ user_id, order_id, method: "online" }`
   - Backend creates Stripe PaymentIntent
   - Backend returns: Payment object with `client_secret`

9. **Process Payment**:
   - Frontend opens Stripe payment dialog
   - User enters card: 4242 4242 4242 4242
   - Frontend calls: `stripe.confirmCardPayment(client_secret, ...)`
   - Stripe processes payment: Status "succeeded"

10. **Confirm Payment**:
    - Frontend sends: `POST /api/user/payment/confirm` with `{ order_id, outcome: "succeeded", provider_payment_intent_id }`
    - Backend updates: Payment status "succeeded", Order status "Paid"
    - Backend sends: WhatsApp notification to admin

11. **Track Purchase**:
    - Frontend tracks: `POST /api/user/recommend/track` for each order item with `event: "purchase"`

12. **View Orders**:
    - Frontend redirects to orders page
    - Frontend sends: `GET /api/user/order/history?user_id={user_id}`
    - Backend returns: Order history including new paid order
    - Frontend displays: Order with status "Paid"

### Example 2: COD Purchase Journey

**Scenario**: User places order with Cash on Delivery option.

**Flow** (steps 1-6 same as online purchase):

7. **Create Order**:
   - User selects "Cash on Delivery"
   - Frontend sends: `POST /api/user/order/create` with `{ user_id, payment_type: "COD" }`
   - Backend creates order, clears cart
   - **Backend automatically sends WhatsApp notification to admin** (order details)

8. **Track Purchase**:
   - Frontend tracks: `POST /api/user/recommend/track` for each item with `event: "purchase"`

9. **Show Success**:
   - Frontend shows: "Order created successfully"
   - Redirects to orders page
   - Order displayed with status "Pending"

10. **Admin Processes**:
    - Admin receives WhatsApp notification
    - Admin views order in admin panel
    - Admin updates status: "Accepted" or "Denied"
    - User sees updated status in orders page

### Example 3: Recommendation System Journey

**Scenario**: System learns user preferences and provides personalized recommendations.

**Flow**:

1. **New User** (Not logged in):
   - Frontend requests: `GET /api/user/recommend/suggest?limit=8&type=popular`
   - Backend returns: Most popular products (by interaction count)
   - Frontend displays: "Popular Products" section

2. **User Registers and Browses**:
   - User registers and logs in
   - User browses "chocolate" category
   - System tracks: Multiple `event: "click"` and `event: "view"` for chocolate products

3. **User Adds to Cart**:
   - User adds chocolate cake to cart
   - System tracks: `event: "add_to_cart"` for chocolate cake

4. **User Purchases**:
   - User completes purchase of chocolate cake
   - System tracks: `event: "purchase"` for chocolate cake

5. **Next Visit - Personalized Recommendations**:
   - Frontend requests: `GET /api/user/recommend/suggest?user_id={user_id}&limit=8&type=personalized`
   - Backend analyzes: User's interaction history
   - Backend finds: Products similar to chocolate cake (other chocolate items, desserts)
   - Backend returns: Personalized recommendations with scores
   - Frontend displays: "Recommended for You" section with suggested products

6. **User Engages with Recommendations**:
   - User clicks recommended product
   - System tracks: `event: "click"` on recommended product
   - System learns: User is interested in recommendations (feedback loop)

---

## Error Handling Patterns

### How Errors Are Handled

**Error Response Format**:
All API errors return the same format:
```json
{
  "message": "Descriptive error message"
}
```

**Frontend Error Processing**:

1. **API Request Fails**:
   - HTTP helper catches non-OK responses
   - Extracts `message` field from error response
   - Throws Error with the message

2. **Component Catches Error**:
   - Try-catch block captures the error
   - Updates component error state
   - Stores error message

3. **Error Display**:
   - Shows error in Alert component (red banner)
   - Displays user-friendly message
   - Allows user to retry or correct input

**Common Error Scenarios**:

**Network Error**:
- User has no internet connection
- Backend server is down
- Error: "Failed to load [resource]"
- Action: User can retry the operation

**Authentication Error**:
- Wrong email/password
- Error: "invalid credentials"
- Action: User re-enters credentials

**Validation Error**:
- Missing required fields
- Invalid email format
- Error: Backend validation message (e.g., "Email already registered")
- Action: User corrects form input

**Not Found Error**:
- Product doesn't exist
- Order not found
- Error: "Product not found" or "Order not found"
- Action: Redirect to appropriate page

**Payment Error**:
- Card declined
- Stripe processing failed
- Error: Stripe error message or "Payment failed"
- Action: User can retry with different card

**Silent Failures**:
Some operations fail silently to not disrupt user experience:
- Recommendation tracking errors: Logged to console, doesn't affect UI
- Non-critical background operations: Errors caught but not shown to user

---

## Summary

This frontend application provides comprehensive integration with the backend API covering:

**User Features**:
- Account registration and login with session persistence
- Product browsing with search and filtering
- Shopping cart management (add, update, remove)
- Order creation and history viewing
- Online payment processing with Stripe
- COD and WhatsApp order options
- Personalized product recommendations

**Admin Features**:
- Product management (create, read, update, delete) with image uploads
- Order management (view, update status, delete)
- User management (view, delete)
- Payment monitoring
- Dashboard statistics
- WhatsApp notification logs

**Integration Patterns**:
- Centralized API communication layer
- Consistent error handling
- Loading states and user feedback
- Automatic tracking for recommendations
- Secure payment processing
- Real-time data synchronization

All endpoints follow RESTful principles with clear request/response formats, comprehensive error handling, and seamless user experience throughout the entire shopping and administrative workflows.
