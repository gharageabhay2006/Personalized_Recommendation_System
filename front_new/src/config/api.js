// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    REGISTER: '/api/user/auth/register',
    LOGIN: '/api/user/auth/login',
    UPDATE: '/api/user/auth/update',
  },
  // Products
  PRODUCTS: {
    LIST: '/api/user/products/',
    DETAIL: (id) => `/api/user/products/${id}`,
  },
  // Cart
  CART: {
    VIEW: '/api/user/cart/view',
    ADD: '/api/user/cart/add',
    UPDATE: '/api/user/cart/update',
    REMOVE: '/api/user/cart/remove',
  },
  // Orders
  ORDERS: {
    CREATE: '/api/user/order/create',
    HISTORY: '/api/user/order/history',
    DETAIL: (id) => `/api/user/order/detail/${id}`,
    STATUS: (id) => `/api/user/order/status/${id}`,
  },
  // Payments
  PAYMENTS: {
    INITIATE: '/api/user/payment/initiate',
    CONFIRM: '/api/user/payment/confirm',
    STATUS: (id) => `/api/user/payment/status/${id}`,
  },
  // Recommendations
  RECOMMEND: {
    TRACK: '/api/user/recommend/track',
    SUGGEST: '/api/user/recommend/suggest',
  },
  // Admin Auth
  ADMIN: {
    AUTH: {
      LOGIN: '/api/admin/auth/login',
      LOGOUT: '/api/admin/auth/logout',
      SIGNUP: '/api/admin/auth/signup',
    },
    PRODUCTS: {
      LIST: '/api/admin/products/',
      CREATE: '/api/admin/products/',
      DETAIL: (id) => `/api/admin/products/${id}`,
      UPDATE: (id) => `/api/admin/products/${id}`,
      DELETE: (id) => `/api/admin/products/${id}`,
    },
    ORDERS: {
      LIST: '/api/admin/orders/',
      DETAIL: (id) => `/api/admin/orders/${id}`,
      UPDATE_STATUS: (id) => `/api/admin/orders/${id}/status`,
      DELETE: (id) => `/api/admin/orders/${id}`,
      STATS: '/api/admin/orders/stats',
    },
    PAYMENTS: {
      LIST: '/api/admin/payments/',
    },
    MESSAGES: {
      LIST: '/api/admin/messages/',
    },
    USERS: {
      LIST: '/api/admin/users/',
      DETAIL: (id) => `/api/admin/users/${id}`,
      DELETE: (id) => `/api/admin/users/${id}`,
    },
  },
};

