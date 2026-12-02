# Payment and Messaging Flow Guide

This document explains how payment and messaging endpoints work together, including Stripe integration and WhatsApp notifications.

## Base URL
- **Base URL**: `http://localhost:5000`
- All endpoints are under `/api/user/payment` and `/api/admin/messages`

---

## Payment Flow

### 1. Online Payment (Stripe Integration)

#### Step 1: Initiate Payment
**Endpoint**: `POST /api/user/payment/initiate`

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "order_id": "507f191e810c19729de860ea",
  "method": "online"
}
```

**Response** (201 Created):
```json
{
  "_id": "payment_id",
  "order_id": "507f191e810c19729de860ea",
  "user_id": "507f1f77bcf86cd799439011",
  "amount": 29.99,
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
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

**What happens**:
1. Validates order exists and has items
2. Creates a Stripe PaymentIntent using backend's `STRIPE_SECRET_KEY` from `.env`
3. Stores payment record in database with status `requires_action`
4. Returns `client_secret` for frontend Stripe integration

**Important**: 
- Backend **only uses** `STRIPE_SECRET_KEY` (never exposes it)
- Backend returns `client_secret` (not the public key)
- Frontend must use `STRIPE_PUBLIC_KEY` directly from its own config/env to initialize Stripe

**Frontend Usage**:
- Frontend uses its own `STRIPE_PUBLIC_KEY` (from frontend config) to initialize Stripe
- Use the returned `client_secret` with Stripe.js or Stripe Elements
- The frontend should handle the payment UI and card collection
- After successful payment on frontend, proceed to confirm endpoint

#### Step 2: Confirm Payment (After Frontend Payment Success)
**Endpoint**: `POST /api/user/payment/confirm`

**Request Body**:
```json
{
  "order_id": "507f191e810c19729de860ea",
  "outcome": "succeeded",
  "provider_payment_intent_id": "pi_1234567890abcdef"
}
```

**Response** (200 OK):
```json
{
  "_id": "payment_id",
  "order_id": "507f191e810c19729de860ea",
  "user_id": "507f1f77bcf86cd799439011",
  "amount": 29.99,
  "currency": "usd",
  "method": "online",
  "provider": "stripe",
  "status": "succeeded",
  "provider_payment_intent_id": "pi_1234567890abcdef",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:35:00Z"
}
```

**What happens**:
1. Updates payment status to `succeeded`, `failed`, or `canceled`
2. If outcome is `succeeded`:
   - Updates order status to `Paid`
   - **Sends WhatsApp notification to admin** (if configured)
   - Logs message in database

**Outcome values**:
- `"succeeded"`: Payment successful → Order marked as Paid + WhatsApp sent
- `"failed"`: Payment failed → Order remains Pending
- `"canceled"`: Payment canceled → Order remains Pending

---

### 2. Cash on Delivery (COD)

#### Step 1: Initiate COD Payment
**Endpoint**: `POST /api/user/payment/initiate`

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "order_id": "507f191e810c19729de860ea",
  "method": "offline"
}
```

**Response** (201 Created):
```json
{
  "_id": "payment_id",
  "order_id": "507f191e810c19729de860ea",
  "user_id": "507f1f77bcf86cd799439011",
  "amount": 29.99,
  "currency": "usd",
  "method": "offline",
  "provider": "cod",
  "status": "requires_action",
  "provider_payment_intent_id": null,
  "metadata": {
    "note": "Cash on Delivery initiated"
  },
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

**What happens**:
1. Creates payment record with status `requires_action`
2. No Stripe API call (offline payment)
3. Payment will be collected upon delivery

**Note**: COD payments don't require a confirm step. Admin can update order status manually via admin panel.

---

### 3. Check Payment Status

**Endpoint**: `GET /api/user/payment/status/{order_id}`

**Response** (200 OK):
```json
{
  "order_id": "507f191e810c19729de860ea",
  "status": "succeeded",
  "provider_payment_intent_id": "pi_1234567890abcdef"
}
```

**Status values**:
- `"requires_action"`: Payment initiated, awaiting completion
- `"succeeded"`: Payment successful
- `"failed"`: Payment failed
- `"canceled"`: Payment canceled

---

## Order Creation and WhatsApp Notifications

### Order with COD/WhatsApp Payment Type

**Endpoint**: `POST /api/user/order/create`

**Request Body**:
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "payment_type": "COD"
}
```

**What happens**:
1. Creates order from cart items
2. Clears cart after order creation
3. **If payment_type is `COD` or `WHATSAPP`**:
   - **Sends WhatsApp notification to admin** (if configured)
   - **Logs message in database** (always, even if WhatsApp fails)

**WhatsApp Notification Content**:
```
User: John Doe | john@example.com | 123 Main St
Order: total_items=2 total_amount=29.99 [Chocolate Cake x1, Vanilla Cake x1]
Payment: COD | Status: Pending
Note: New order placed
```

---

## Messaging Endpoints

### View All Messages (Admin)

**Endpoint**: `GET /api/admin/messages/`

**Query Parameters**:
- `limit` (optional, default: 50): Number of messages to return
- `skip` (optional, default: 0): Number of messages to skip

**Request Example**:
```
GET /api/admin/messages/?limit=20&skip=0
```

**Response** (200 OK):
```json
{
  "items": [
    {
      "_id": "message_id_1",
      "user_id": "507f1f77bcf86cd799439011",
      "order_id": "507f191e810c19729de860ea",
      "channel": "whatsapp",
      "content": "User: John Doe | john@example.com | 123 Main St\nOrder: total_items=2 total_amount=29.99 [Chocolate Cake x1, Vanilla Cake x1]\nPayment: COD | Status: Pending\nNote: New order placed",
      "meta": {
        "type": "admin_notification"
      },
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**Message Content Format**:
- **User Info**: Name, Email, Address
- **Order Details**: Total items, Total amount, Item list
- **Payment Info**: Payment type, Order status
- **Note**: Context (e.g., "New order placed", "Online payment succeeded")

---

## Configuration

### Environment Variables Required

```env
# Stripe API Keys (Test Mode)
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_PUBLIC_KEY=pk_test_your_publishable_key

# TextMeBot WhatsApp Notifications
TEXTMEBOT_API_KEY=your_textmebot_api_key
ADMIN_PHONE=+918767432720
```

**Important**: The backend `.env` file only needs `STRIPE_SECRET_KEY`. The `STRIPE_PUBLIC_KEY` shown above is **NOT needed in the backend** - it's only for reference. Your **frontend** should use its own `STRIPE_PUBLIC_KEY` from its own config/env file.

**Frontend config** (separate from backend):
- Frontend should have its own `.env` or config file
- Add: `STRIPE_PUBLIC_KEY=pk_test_your_publishable_key`
- Frontend uses this to initialize Stripe.js

### Stripe Configuration

**Backend (.env file)**:
- **STRIPE_SECRET_KEY**: Used server-side to create PaymentIntents (never exposed to frontend)
- **Test Mode**: Use `sk_test_...` keys
- **Production**: Replace with `sk_live_...` keys

**Frontend (your frontend config)**:
- **STRIPE_PUBLIC_KEY**: Used client-side to initialize Stripe.js (safe to expose)
- **Test Mode**: Use `pk_test_...` keys
- **Production**: Replace with `pk_live_...` keys
- Frontend should load this key from its own environment/config, NOT from backend API

**Important**:
- Backend only uses secret key (server-side)
- Frontend only uses public key (client-side)
- Never expose secret key to frontend
- Stripe amount is converted to cents (multiply by 100)

### WhatsApp Configuration
- **TextMeBot API**: Uses `https://api.textmebot.com/send.php`
- **ADMIN_PHONE**: Must include country code (e.g., `+91` for India)
- If WhatsApp fails to send, message is still logged in database

---

## Complete Flow Examples

### Example 1: Online Payment Flow

1. **User creates order**:
   ```
   POST /api/user/order/create
   { "user_id": "...", "payment_type": "ONLINE" }
   ```

2. **Initiate Stripe payment**:
   ```
   POST /api/user/payment/initiate
   { "user_id": "...", "order_id": "...", "method": "online" }
   ```
   → Returns `client_secret`

3. **Frontend handles Stripe payment**:
   - Use Stripe.js with `client_secret`
   - Collect card details
   - Process payment on Stripe

4. **Confirm payment**:
   ```
   POST /api/user/payment/confirm
   { "order_id": "...", "outcome": "succeeded", "provider_payment_intent_id": "..." }
   ```
   → Order status → `Paid`
   → WhatsApp sent to admin

5. **Check status** (optional):
   ```
   GET /api/user/payment/status/{order_id}
   ```

### Example 2: COD Flow

1. **User creates order**:
   ```
   POST /api/user/order/create
   { "user_id": "...", "payment_type": "COD" }
   ```
   → Order created
   → **WhatsApp sent to admin immediately**

2. **Initiate COD payment** (optional, for tracking):
   ```
   POST /api/user/payment/initiate
   { "user_id": "...", "order_id": "...", "method": "offline" }
   ```

3. **Admin fulfills order**:
   - Update order status via admin panel
   - Payment collected on delivery

---

## Error Handling

### Payment Initiation Errors
- **400**: Missing required fields (`user_id`, `order_id`, `method`)
- **400**: `method must be online or offline`
- **400**: `STRIPE_SECRET_KEY is required for online payments`
- **400**: `invalid order_id` or `order not found`
- **400**: Stripe API errors (e.g., invalid key, network issues)

### Payment Confirmation Errors
- **400**: Missing required fields (`order_id`, `outcome`)
- **400**: `outcome must be one of succeeded, failed, canceled`
- **400**: `payment not found`
- **400**: `invalid order_id`

### WhatsApp Notification Errors
- WhatsApp failures are **silently logged** (doesn't block order flow)
- Messages are **always stored** in database even if WhatsApp send fails
- Check server logs for WhatsApp send success/failure messages

---

## Frontend Integration Guide

### Stripe Integration (Online Payments)

1. **Install Stripe.js**:
   ```html
   <script src="https://js.stripe.com/v3/"></script>
   ```

2. **Initialize Stripe with your public key** (from frontend config, not from backend):
   ```javascript
   // Load STRIPE_PUBLIC_KEY from your frontend's environment/config
   const stripe = Stripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY); // or your config
   // Example: const stripe = Stripe('pk_test_your_publishable_key');
   ```

3. **Get client_secret from initiate endpoint**:
   ```javascript
   const response = await fetch('/api/user/payment/initiate', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
       user_id: userId,
       order_id: orderId,
       method: 'online'
     })
   });
   const data = await response.json();
   const clientSecret = data.client_secret; // Backend returns this, but NOT the public key
   ```

4. **Confirm payment**:
   ```javascript
   const result = await stripe.confirmCardPayment(clientSecret, {
     payment_method: {
       card: cardElement,
       billing_details: {
         name: 'Customer Name'
       }
     }
   });

   if (result.error) {
     // Handle error
   } else {
     // Payment succeeded - call confirm endpoint
     await fetch('/api/user/payment/confirm', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({
         order_id: orderId,
         outcome: 'succeeded',
         provider_payment_intent_id: result.paymentIntent.id
       })
     });
   }
   ```

---

## Testing

### Test Stripe Payments
- Use Stripe test card numbers:
  - **Success**: `4242 4242 4242 4242`
  - **Decline**: `4000 0000 0000 0002`
- Use any future expiry date and any 3-digit CVC
- Test mode doesn't charge real money

### Test WhatsApp Notifications
- Ensure `TEXTMEBOT_API_KEY` and `ADMIN_PHONE` are set in environment
- Create order with `payment_type: "COD"` or `"WHATSAPP"`
- Confirm online payment with `outcome: "succeeded"`
- Check `/api/admin/messages/` endpoint for logged messages

---

## Summary

| Action | Endpoint | WhatsApp Sent? |
|--------|----------|----------------|
| Create order (COD/WhatsApp) | `POST /api/user/order/create` | ✅ Yes (immediately) |
| Create order (Online) | `POST /api/user/order/create` | ❌ No |
| Initiate online payment | `POST /api/user/payment/initiate` | ❌ No |
| Confirm online payment (succeeded) | `POST /api/user/payment/confirm` | ✅ Yes |
| Initiate COD payment | `POST /api/user/payment/initiate` (offline) | ❌ No |
| View messages (admin) | `GET /api/admin/messages/` | N/A |

**Key Points**:
- **Backend**: Uses `STRIPE_SECRET_KEY` from `.env` file (server-side only, never exposed)
- **Frontend**: Uses `STRIPE_PUBLIC_KEY` from its own config/env (client-side, safe to expose)
- **Payment Flow**: Backend creates PaymentIntent with secret key → Returns `client_secret` → Frontend uses public key + client_secret for payment
- WhatsApp notifications are sent when order is created with COD/WhatsApp payment type
- WhatsApp notifications are sent when online payment is confirmed as succeeded
- All messages are logged in database regardless of WhatsApp send success/failure
- Stripe integration uses real API calls (test mode) and returns `client_secret` for frontend

