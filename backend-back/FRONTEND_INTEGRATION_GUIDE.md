# Cafe Website Frontend Integration Guide

## 🚀 Overview

This guide provides comprehensive instructions for integrating your frontend with the Cafe Website Backend API. It covers authentication, session management, API calls, and complete user flows.

---

## 📋 Table of Contents

1. [Base Configuration](#base-configuration)
2. [Authentication System](#authentication-system)
3. [Session Management](#session-management)
4. [API Integration](#api-integration)
5. [User Flows](#user-flows)
6. [Admin Flows](#admin-flows)
7. [Error Handling](#error-handling)
8. [Best Practices](#best-practices)

---

## 🔧 Base Configuration

### **API Base URL**
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

### **Headers Configuration**
```javascript
const getHeaders = () => ({
  'Content-Type': 'application/json',
  // Add any additional headers here
});
```

### **API Client Setup**
```javascript
class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: getHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // GET request
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  // POST request
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT request
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

const api = new ApiClient(API_BASE_URL);
```

---

## 🔐 Authentication System

### **User Authentication**

#### **Registration**
```javascript
const registerUser = async (userData) => {
  try {
    const response = await api.post('/user/auth/register', {
      name: userData.name,
      email: userData.email,
      pass: userData.password,
      address: userData.address,
      mob: userData.mobile,
      gender: userData.gender
    });

    // Store user data in localStorage
    localStorage.setItem('user', JSON.stringify(response));
    localStorage.setItem('user_id', response._id);
    
    return response;
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
};
```

#### **Login**
```javascript
const loginUser = async (email, password) => {
  try {
    const response = await api.post('/user/auth/login', {
      email: email,
      pass: password
    });

    // Store user data in localStorage
    localStorage.setItem('user', JSON.stringify(response));
    localStorage.setItem('user_id', response._id);
    localStorage.setItem('isLoggedIn', 'true');
    
    return response;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};
```

#### **Logout**
```javascript
const logoutUser = () => {
  // Clear all user data
  localStorage.removeItem('user');
  localStorage.removeItem('user_id');
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('cart');
  
  // Redirect to login page
  window.location.href = '/login';
};
```

### **Admin Authentication**

#### **Admin Login**
```javascript
const loginAdmin = async (username, password) => {
  try {
    const response = await api.post('/admin/auth/login', {
      username: username,
      password: password
    });

    // Store admin data in localStorage
    localStorage.setItem('admin', JSON.stringify(response));
    localStorage.setItem('admin_username', response.user);
    localStorage.setItem('isAdminLoggedIn', 'true');
    
    return response;
  } catch (error) {
    console.error('Admin login failed:', error);
    throw error;
  }
};
```

#### **Admin Logout**
```javascript
const logoutAdmin = () => {
  localStorage.removeItem('admin');
  localStorage.removeItem('admin_username');
  localStorage.removeItem('isAdminLoggedIn');
  
  window.location.href = '/admin/login';
};
```

---

## 💾 Session Management

### **User Session Management**
```javascript
class UserSession {
  // Check if user is logged in
  static isLoggedIn() {
    return localStorage.getItem('isLoggedIn') === 'true';
  }

  // Get current user
  static getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // Get user ID
  static getUserId() {
    return localStorage.getItem('user_id');
  }

  // Check if user has valid session
  static hasValidSession() {
    return this.isLoggedIn() && this.getCurrentUser() && this.getUserId();
  }

  // Initialize session from localStorage
  static initializeSession() {
    if (this.hasValidSession()) {
      // User is logged in, redirect to dashboard
      if (window.location.pathname === '/login' || window.location.pathname === '/register') {
        window.location.href = '/dashboard';
      }
    } else {
      // User is not logged in, redirect to login
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
  }
}
```

### **Admin Session Management**
```javascript
class AdminSession {
  // Check if admin is logged in
  static isLoggedIn() {
    return localStorage.getItem('isAdminLoggedIn') === 'true';
  }

  // Get current admin
  static getCurrentAdmin() {
    const admin = localStorage.getItem('admin');
    return admin ? JSON.parse(admin) : null;
  }

  // Get admin username
  static getAdminUsername() {
    return localStorage.getItem('admin_username');
  }

  // Check if admin has valid session
  static hasValidSession() {
    return this.isLoggedIn() && this.getCurrentAdmin() && this.getAdminUsername();
  }

  // Initialize admin session
  static initializeSession() {
    if (this.hasValidSession()) {
      // Admin is logged in
      if (window.location.pathname === '/admin/login') {
        window.location.href = '/admin/dashboard';
      }
    } else {
      // Admin is not logged in
      if (window.location.pathname.startsWith('/admin/') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
  }
}
```

### **Cart Session Management**
```javascript
class CartSession {
  // Get cart from localStorage
  static getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : { items: [], total: 0 };
  }

  // Save cart to localStorage
  static saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  // Clear cart
  static clearCart() {
    localStorage.removeItem('cart');
  }

  // Add item to cart
  static addItem(product, quantity = 1) {
    const cart = this.getCart();
    const existingItem = cart.items.find(item => item.product_id === product._id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product_id: product._id,
        product_name: product.name,
        price: product.price,
        quantity: quantity
      });
    }
    
    this.updateTotal(cart);
    this.saveCart(cart);
    return cart;
  }

  // Remove item from cart
  static removeItem(productId) {
    const cart = this.getCart();
    cart.items = cart.items.filter(item => item.product_id !== productId);
    this.updateTotal(cart);
    this.saveCart(cart);
    return cart;
  }

  // Update item quantity
  static updateQuantity(productId, quantity) {
    const cart = this.getCart();
    const item = cart.items.find(item => item.product_id === productId);
    
    if (item) {
      if (quantity <= 0) {
        return this.removeItem(productId);
      }
      item.quantity = quantity;
    }
    
    this.updateTotal(cart);
    this.saveCart(cart);
    return cart;
  }

  // Calculate total
  static updateTotal(cart) {
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  // Get cart item count
  static getItemCount() {
    const cart = this.getCart();
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}
```

---

## 🔌 API Integration

### **Product Management**

#### **Get All Products**
```javascript
const getProducts = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams();
    
    if (filters.category) queryParams.append('category', filters.category);
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.search) queryParams.append('q', filters.search);
    if (filters.limit) queryParams.append('limit', filters.limit);
    if (filters.skip) queryParams.append('skip', filters.skip);
    
    const endpoint = `/user/products/?${queryParams.toString()}`;
    const response = await api.get(endpoint);
    
    return response.items;
  } catch (error) {
    console.error('Failed to fetch products:', error);
    throw error;
  }
};
```

#### **Get Single Product**
```javascript
const getProduct = async (productId) => {
  try {
    const response = await api.get(`/user/products/${productId}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch product:', error);
    throw error;
  }
};
```

### **Cart Management**

#### **View Cart**
```javascript
const viewCart = async (userId) => {
  try {
    const response = await api.get(`/user/cart/view?user_id=${userId}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch cart:', error);
    throw error;
  }
};
```

#### **Add to Cart**
```javascript
const addToCart = async (userId, productId, quantity = 1) => {
  try {
    const response = await api.post('/user/cart/add', {
      user_id: userId,
      product_id: productId,
      qty: quantity
    });
    
    // Update local cart session
    const product = await getProduct(productId);
    CartSession.addItem(product, quantity);
    
    return response;
  } catch (error) {
    console.error('Failed to add to cart:', error);
    throw error;
  }
};
```

#### **Update Cart**
```javascript
const updateCart = async (userId, productId, quantity) => {
  try {
    const response = await api.put('/user/cart/update', {
      user_id: userId,
      product_id: productId,
      qty: quantity
    });
    
    // Update local cart session
    CartSession.updateQuantity(productId, quantity);
    
    return response;
  } catch (error) {
    console.error('Failed to update cart:', error);
    throw error;
  }
};
```

#### **Remove from Cart**
```javascript
const removeFromCart = async (userId, productId) => {
  try {
    const response = await api.delete('/user/cart/remove', {
      body: JSON.stringify({
        user_id: userId,
        product_id: productId
      })
    });
    
    // Update local cart session
    CartSession.removeItem(productId);
    
    return response;
  } catch (error) {
    console.error('Failed to remove from cart:', error);
    throw error;
  }
};
```

### **Order Management**

#### **Create Order**
```javascript
const createOrder = async (userId, paymentType = 'COD') => {
  try {
    const response = await api.post('/user/order/create', {
      user_id: userId,
      payment_type: paymentType
    });
    
    // Clear cart after successful order
    CartSession.clearCart();
    
    return response;
  } catch (error) {
    console.error('Failed to create order:', error);
    throw error;
  }
};
```

#### **Get Order Status**
```javascript
const getOrderStatus = async (orderId) => {
  try {
    const response = await api.get(`/user/order/status/${orderId}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch order status:', error);
    throw error;
  }
};
```

#### **Get Order Detail**
```javascript
const getOrderDetail = async (orderId) => {
  try {
    const response = await api.get(`/user/order/detail/${orderId}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch order detail:', error);
    throw error;
  }
};
```

#### **Get Order History**
```javascript
const getOrderHistory = async (userId, limit = 10, skip = 0) => {
  try {
    const response = await api.get(`/user/order/history?user_id=${userId}&limit=${limit}&skip=${skip}`);
    return response.items;
  } catch (error) {
    console.error('Failed to fetch order history:', error);
    throw error;
  }
};
```

### **Payment Management**

#### **Initiate Payment**
```javascript
const initiatePayment = async (userId, orderId, method = 'online') => {
  try {
    const response = await api.post('/user/payment/initiate', {
      user_id: userId,
      order_id: orderId,
      method: method
    });
    
    return response;
  } catch (error) {
    console.error('Failed to initiate payment:', error);
    throw error;
  }
};
```

#### **Confirm Payment**
```javascript
const confirmPayment = async (orderId, outcome, paymentIntentId) => {
  try {
    const response = await api.post('/user/payment/confirm', {
      order_id: orderId,
      outcome: outcome,
      provider_payment_intent_id: paymentIntentId
    });
    
    return response;
  } catch (error) {
    console.error('Failed to confirm payment:', error);
    throw error;
  }
};
```

#### **Get Payment Status**
```javascript
const getPaymentStatus = async (orderId) => {
  try {
    const response = await api.get(`/user/payment/status/${orderId}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch payment status:', error);
    throw error;
  }
};
```

### **Recommendation System**

#### **Track User Interaction**
```javascript
const trackInteraction = async (userId, productId, event = 'click') => {
  try {
    const response = await api.post('/user/recommend/track', {
      user_id: userId,
      product_id: productId,
      event: event
    });
    
    return response;
  } catch (error) {
    console.error('Failed to track interaction:', error);
    // Don't throw error for tracking failures
  }
};
```

#### **Get Recommendations**
```javascript
const getRecommendations = async () => {
  try {
    const response = await api.get('/user/recommend/suggest');
    return response.popular;
  } catch (error) {
    console.error('Failed to fetch recommendations:', error);
    return [];
  }
};
```

---

## 👤 User Flows

### **Complete User Registration Flow**
```javascript
const handleUserRegistration = async (formData) => {
  try {
    // 1. Register user
    const user = await registerUser(formData);
    
    // 2. Initialize user session
    UserSession.initializeSession();
    
    // 3. Track registration event
    await trackInteraction(user._id, null, 'register');
    
    // 4. Redirect to dashboard
    window.location.href = '/dashboard';
    
    return user;
  } catch (error) {
    console.error('Registration flow failed:', error);
    throw error;
  }
};
```

### **Complete Shopping Flow**
```javascript
const handleShoppingFlow = async (productId, quantity = 1) => {
  try {
    const userId = UserSession.getUserId();
    
    if (!userId) {
      throw new Error('User not logged in');
    }
    
    // 1. Track product view
    await trackInteraction(userId, productId, 'view');
    
    // 2. Add to cart
    await addToCart(userId, productId, quantity);
    
    // 3. Track add to cart event
    await trackInteraction(userId, productId, 'add_to_cart');
    
    // 4. Show success message
    showNotification('Product added to cart successfully!');
    
    // 5. Update cart UI
    updateCartUI();
    
  } catch (error) {
    console.error('Shopping flow failed:', error);
    showError('Failed to add product to cart');
  }
};
```

### **Complete Order Flow**
```javascript
const handleOrderFlow = async (paymentType = 'COD') => {
  try {
    const userId = UserSession.getUserId();
    
    if (!userId) {
      throw new Error('User not logged in');
    }
    
    // 1. Create order
    const order = await createOrder(userId, paymentType);
    
    // 2. Handle payment based on type
    if (paymentType === 'ONLINE') {
      // Initiate online payment
      const payment = await initiatePayment(userId, order._id, 'online');
      
      // Redirect to payment gateway
      redirectToPaymentGateway(payment);
      
    } else {
      // COD or WhatsApp - show success message
      showOrderSuccess(order);
    }
    
    // 3. Track purchase event
    order.items.forEach(item => {
      trackInteraction(userId, item.product_id, 'purchase');
    });
    
    return order;
    
  } catch (error) {
    console.error('Order flow failed:', error);
    showError('Failed to create order');
  }
};
```

### **Order Tracking Flow**
```javascript
const handleOrderTracking = async (orderId) => {
  try {
    // 1. Get order status
    const status = await getOrderStatus(orderId);
    
    // 2. Get order details
    const details = await getOrderDetail(orderId);
    
    // 3. Update UI with order information
    updateOrderStatusUI(status, details);
    
    // 4. Set up polling for status updates
    const pollInterval = setInterval(async () => {
      const newStatus = await getOrderStatus(orderId);
      if (newStatus.status !== status.status) {
        updateOrderStatusUI(newStatus, details);
        clearInterval(pollInterval);
      }
    }, 30000); // Poll every 30 seconds
    
    return { status, details };
    
  } catch (error) {
    console.error('Order tracking failed:', error);
    showError('Failed to track order');
  }
};
```

---

## 🔧 Admin Flows

### **Admin Dashboard Flow**
```javascript
const loadAdminDashboard = async () => {
  try {
    // 1. Check admin session
    if (!AdminSession.hasValidSession()) {
      window.location.href = '/admin/login';
      return;
    }
    
    // 2. Load dashboard statistics
    const stats = await api.get('/admin/orders/stats');
    
    // 3. Load recent orders
    const orders = await api.get('/admin/orders/?limit=10');
    
    // 4. Load recent messages
    const messages = await api.get('/admin/messages/?limit=10');
    
    // 5. Update dashboard UI
    updateDashboardUI(stats, orders.items, messages.items);
    
  } catch (error) {
    console.error('Failed to load admin dashboard:', error);
    showError('Failed to load dashboard');
  }
};
```

### **Product Management Flow**
```javascript
const handleProductManagement = {
  // Create product
  async create(productData) {
    try {
      const response = await api.post('/admin/products/', productData);
      showNotification('Product created successfully!');
      return response;
    } catch (error) {
      console.error('Failed to create product:', error);
      showError('Failed to create product');
    }
  },
  
  // Update product
  async update(productId, productData) {
    try {
      const response = await api.put(`/admin/products/${productId}`, productData);
      showNotification('Product updated successfully!');
      return response;
    } catch (error) {
      console.error('Failed to update product:', error);
      showError('Failed to update product');
    }
  },
  
  // Delete product
  async delete(productId) {
    try {
      await api.delete(`/admin/products/${productId}`);
      showNotification('Product deleted successfully!');
    } catch (error) {
      console.error('Failed to delete product:', error);
      showError('Failed to delete product');
    }
  }
};
```

### **Order Management Flow**
```javascript
const handleOrderManagement = {
  // Update order status
  async updateStatus(orderId, status) {
    try {
      const response = await api.put(`/admin/orders/${orderId}/status`, { status });
      showNotification(`Order ${status.toLowerCase()} successfully!`);
      return response;
    } catch (error) {
      console.error('Failed to update order status:', error);
      showError('Failed to update order status');
    }
  },
  
  // Delete order
  async delete(orderId) {
    try {
      await api.delete(`/admin/orders/${orderId}`);
      showNotification('Order deleted successfully!');
    } catch (error) {
      console.error('Failed to delete order:', error);
      showError('Failed to delete order');
    }
  }
};
```

---

## ⚠️ Error Handling

### **Global Error Handler**
```javascript
class ErrorHandler {
  static handle(error, context = '') {
    console.error(`Error in ${context}:`, error);
    
    // Show user-friendly error message
    const message = this.getErrorMessage(error);
    this.showError(message);
    
    // Log error for debugging
    this.logError(error, context);
  }
  
  static getErrorMessage(error) {
    if (error.message) {
      return error.message;
    }
    
    // Default error messages
    const errorMessages = {
      'Network Error': 'Please check your internet connection',
      'Failed to fetch': 'Server is not responding. Please try again later',
      'Unauthorized': 'Please login to continue',
      'Forbidden': 'You do not have permission to perform this action'
    };
    
    return errorMessages[error.message] || 'An unexpected error occurred';
  }
  
  static showError(message) {
    // Show error notification
    showNotification(message, 'error');
  }
  
  static logError(error, context) {
    // Log error to console or external service
    console.error(`[${context}] ${error.message}`, error);
  }
}
```

### **API Error Handling**
```javascript
const handleApiError = (error, endpoint) => {
  ErrorHandler.handle(error, `API call to ${endpoint}`);
  
  // Handle specific error cases
  if (error.message.includes('401')) {
    // Unauthorized - redirect to login
    UserSession.logout();
  } else if (error.message.includes('403')) {
    // Forbidden - show access denied
    showError('Access denied');
  } else if (error.message.includes('404')) {
    // Not found - show not found message
    showError('Resource not found');
  } else if (error.message.includes('500')) {
    // Server error - show server error message
    showError('Server error. Please try again later');
  }
};
```

---

## 🎯 Best Practices

### **1. Session Management**
```javascript
// Always check session before API calls
const makeAuthenticatedRequest = async (endpoint, options = {}) => {
  if (!UserSession.hasValidSession()) {
    throw new Error('User not authenticated');
  }
  
  return api.request(endpoint, options);
};

// Initialize sessions on app load
document.addEventListener('DOMContentLoaded', () => {
  UserSession.initializeSession();
  AdminSession.initializeSession();
});
```

### **2. Loading States**
```javascript
const showLoading = (element) => {
  element.innerHTML = '<div class="loading-spinner">Loading...</div>';
};

const hideLoading = (element) => {
  element.innerHTML = '';
};

// Usage in API calls
const loadProducts = async () => {
  const container = document.getElementById('products-container');
  showLoading(container);
  
  try {
    const products = await getProducts();
    renderProducts(products);
  } catch (error) {
    showError('Failed to load products');
  } finally {
    hideLoading(container);
  }
};
```

### **3. Form Validation**
```javascript
const validateRegistrationForm = (formData) => {
  const errors = [];
  
  if (!formData.name || formData.name.length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  
  if (!formData.email || !isValidEmail(formData.email)) {
    errors.push('Please enter a valid email address');
  }
  
  if (!formData.password || formData.password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  
  if (!formData.address || formData.address.length < 10) {
    errors.push('Please enter a complete address');
  }
  
  if (!formData.mobile || !isValidMobile(formData.mobile)) {
    errors.push('Please enter a valid mobile number');
  }
  
  return errors;
};
```

### **4. Notification System**
```javascript
const showNotification = (message, type = 'success') => {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Auto remove after 3 seconds
  setTimeout(() => {
    notification.remove();
  }, 3000);
};
```

### **5. Local Storage Management**
```javascript
const StorageManager = {
  // Set item with expiration
  setItem(key, value, expirationMinutes = 60) {
    const item = {
      value: value,
      expiration: Date.now() + (expirationMinutes * 60 * 1000)
    };
    localStorage.setItem(key, JSON.stringify(item));
  },
  
  // Get item with expiration check
  getItem(key) {
    const item = localStorage.getItem(key);
    if (!item) return null;
    
    const parsed = JSON.parse(item);
    if (Date.now() > parsed.expiration) {
      localStorage.removeItem(key);
      return null;
    }
    
    return parsed.value;
  },
  
  // Clear expired items
  clearExpired() {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      this.getItem(key); // This will remove expired items
    });
  }
};
```

---

## 🔄 Complete Integration Example

### **React Component Example**
```javascript
import React, { useState, useEffect } from 'react';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await getProducts({ status: 'active' });
      setProducts(productsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      const userId = UserSession.getUserId();
      if (!userId) {
        throw new Error('Please login to add items to cart');
      }
      
      await addToCart(userId, productId, 1);
      showNotification('Product added to cart!');
    } catch (err) {
      showError(err.message);
    }
  };

  if (loading) return <div>Loading products...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="product-list">
      {products.map(product => (
        <div key={product._id} className="product-card">
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          <p>Price: ${product.price}</p>
          <button onClick={() => handleAddToCart(product._id)}>
            Add to Cart
          </button>
        </div>
      ))}
    </div>
  );
};
```

---

## 📱 Mobile Considerations

### **Responsive API Calls**
```javascript
const isMobile = () => window.innerWidth <= 768;

const getProducts = async (filters = {}) => {
  // Adjust limit for mobile
  if (isMobile()) {
    filters.limit = filters.limit || 10;
  }
  
  return await api.get(`/user/products/?${new URLSearchParams(filters)}`);
};
```

### **Touch Events**
```javascript
const handleProductClick = (productId) => {
  // Track interaction
  trackInteraction(UserSession.getUserId(), productId, 'click');
  
  // Navigate to product detail
  window.location.href = `/product/${productId}`;
};
```

---

## 🚀 Deployment Considerations

### **Environment Configuration**
```javascript
const getApiBaseUrl = () => {
  if (process.env.NODE_ENV === 'production') {
    return 'https://your-production-api.com/api';
  }
  return 'http://localhost:5000/api';
};
```

### **CORS Configuration**
```javascript
// Ensure CORS is properly configured in your backend
const corsConfig = {
  origin: ['http://localhost:3000', 'https://your-frontend-domain.com'],
  credentials: true
};
```

---

This comprehensive guide provides everything needed to integrate your frontend with the Cafe Website Backend API, including authentication, session management, API calls, and complete user flows.
