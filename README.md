# Personalized Recommendation System

A full-stack e-commerce web application for a bakery/cake shop featuring a **hybrid personalized product recommendation engine**, customer storefront, online/offline checkout, and an administrative analytics portal.

## Overview

The platform tracks user interactions (views, clicks, cart additions, and purchases) and combines content-based filtering (**TF-IDF** + cosine similarity via `scikit-learn`) with behavioral scoring and order-history enrichment to deliver tailored product recommendations for each user, falling back to popularity-based recommendations for new or anonymous visitors.

## Features

### Customer Storefront (`front_new`)
- **Personalized Recommendations**: Dynamic recommendation sections powered by user behavior tracking (`/api/user/recommend/track` & `/api/user/recommend/suggest`).
- **Product Discovery**: Browse catalog, search, filter by category/price, sort, and view popular products.
- **User Accounts & Profile**: Registration, login, profile updates, and order history tracking.
- **Shopping Cart & Checkout**: Persistent cart management, checkout flow, Stripe online payment modal, and Cash on Delivery (COD) support.

### Backend API & Recommendation Engine (`backend-back`)
- **Hybrid Recommendation Service** (`services/recommend_service.py`):
  - **30% TF-IDF Content Similarity**: Computes cosine similarity across product names, descriptions, categories, and tags.
  - **70% User Behavior Scoring**: Weights purchases, cart items, clicks, and views, enriched with historical order metadata.
  - **Popularity Fallback**: Serves top-interacted products when user history is unavailable.
  - Includes a standalone K-Means clustering recommender prototype (`services/kmeans_cake_recommender.py`).
- **RESTful API Blueprints**: Modular Flask routes for user auth, products, cart, orders, payments, recommendations, and admin operations.
- **Payment Processing**: Stripe PaymentIntent integration (`stripe`) and Cash on Delivery workflows (with Razorpay dependency support).
- **Order Notifications**: Optional WhatsApp admin notifications via TextMeBot API.
- **Media Handling**: Product image upload handling and static serving from `/uploads/`.

### Admin Portal
- **Dashboard & Analytics**: Revenue trends, order analytics, product performance metrics, customer analytics, financial reports, and user activity views powered by Recharts.
- **Management Tools**: Full CRUD for products, order status updates, user management, payment logs, and message logs.

## Tech Stack

- **Frontend**: React 19, Vite 7, React Router DOM 7, Tailwind CSS 3, Recharts, Lucide React
- **Backend**: Python 3, Flask 3, PyMongo, scikit-learn, Flask-CORS, Flask-JWT-Extended, python-dotenv, Stripe, Razorpay, Requests
- **Database**: MongoDB

## Project Structure

```text
Recommendation_System/
├── backend-back/                # Flask API & Recommendation Engine
│   ├── app.py                   # Flask application factory & blueprint registration
│   ├── config.py                # Environment configuration
│   ├── extensions.py            # MongoDB, CORS, and JWT setup
│   ├── models/                  # MongoDB collection helpers & schemas
│   ├── routes/                  # User & Admin API blueprints
│   ├── services/                # Business logic & recommendation engine
│   ├── utils/                   # File upload & helper utilities
│   ├── uploads/                 # Uploaded product images
│   ├── requirements.txt         # Python dependencies
│   └── seed_products.py         # Sample product seeding script
└── front_new/                   # React + Vite Frontend
    ├── src/
    │   ├── components/          # UI components, Stripe modal, RecommendationSection
    │   ├── config/              # API base URL & endpoint definitions
    │   ├── contexts/            # Auth, AdminAuth, Cart, Toast, PopularProducts contexts
    │   ├── pages/               # Customer pages & Admin analytics/management pages
    │   ├── routes/              # AppRoutes & AdminRoutes
    │   ├── services/            # API client modules
    │   └── utils/               # Analytics, currency, and storage helpers
    └── package.json             # Node dependencies & scripts
```

## Installation & Setup

### Prerequisites
- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **MongoDB** running locally (default: `mongodb://localhost:27017/cafe`) or a MongoDB connection URI

### 1. Backend Setup (`backend-back`)

```powershell
cd backend-back
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file inside `backend-back/` with your environment variables:

```env
FLASK_DEBUG=1
SECRET_KEY=your_secret_key
MONGO_URI=mongodb://localhost:27017/cafe
CORS_ORIGINS=*
STRIPE_PUBLIC_KEY=pk_test_your_publishable_key
STRIPE_SECRET_KEY=sk_test_your_secret_key
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
TEXTMEBOT_API_KEY=
ADMIN_PHONE=
```

*(Optional)* Seed sample cake products into MongoDB:

```powershell
python seed_products.py
```

Start the Flask server (runs on `http://localhost:5000`):

```powershell
python app.py
```

### 2. Frontend Setup (`front_new`)

Open a new terminal:

```powershell
cd front_new
npm install
```

*(Optional)* Create a `.env` file inside `front_new/` if overriding the backend URL:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Start the Vite development server (runs on `http://localhost:5173`):

```powershell
npm run dev
```

## Usage

- **Customer App**: Open `http://localhost:5173` in your browser to browse products, register/login, view personalized recommendations, add items to cart, and place orders.
- **Admin Portal**: Navigate to `http://localhost:5173/admin-log` to access product, order, user, payment, and analytics dashboards.
- **Health Check**: Verify the backend is running via `GET http://localhost:5000/health` (`{"status": "ok"}`).
- **Recommendation Endpoints**:
  - `POST /api/user/recommend/track` — Log user interactions (`view`, `click`, `add_to_cart`, `purchase`).
  - `GET /api/user/recommend/suggest?user_id=<id>&limit=10&type=personalized` — Fetch personalized or popular recommendations.
