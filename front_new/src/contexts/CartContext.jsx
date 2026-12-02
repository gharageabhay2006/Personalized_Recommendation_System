import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCart, addToCart as addToCartAPI, updateCartItem, removeFromCart as removeFromCartAPI } from '../services/cartService';
import { getUserFromStorage } from '../utils/localStorage';
import { trackInteraction } from '../services/recommendationService';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Sync with localStorage user (since AuthContext saves there)
  useEffect(() => {
    const checkUserAndLoadCart = () => {
      const user = getUserFromStorage();
      if (user && user._id) {
        loadCart(user._id);
      } else {
        setCartItems([]);
        setTotalAmount(0);
      }
    };

    // Initial load
    checkUserAndLoadCart();

    // Listen for storage changes (when user logs in/out in another tab or component)
    const handleStorageChange = () => {
      checkUserAndLoadCart();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Poll for changes (since storage event doesn't fire in same tab)
    // Using a custom event system instead of polling
    const handleCartRefresh = () => {
      checkUserAndLoadCart();
    };
    
    window.addEventListener('cart-refresh', handleCartRefresh);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('cart-refresh', handleCartRefresh);
    };
  }, []);

  // Trigger refresh when localStorage changes (better approach)
  useEffect(() => {
    const handleStorageSync = () => {
      const user = getUserFromStorage();
      if (user && user._id) {
        loadCart(user._id);
      } else {
        setCartItems([]);
        setTotalAmount(0);
      }
    };

    // Initial check
    handleStorageSync();

    // Listen for custom refresh events
    window.addEventListener('user-login', handleStorageSync);
    window.addEventListener('user-logout', () => {
      setCartItems([]);
      setTotalAmount(0);
    });

    return () => {
      window.removeEventListener('user-login', handleStorageSync);
      window.removeEventListener('user-logout', handleStorageSync);
    };
  }, []);

  const loadCart = async (userId) => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const cart = await getCart(userId);
      setCartItems(cart.items || []);
      setTotalAmount(cart.total_amount || 0);
    } catch (error) {
      console.error('Error loading cart:', error);
      // Initialize empty cart on error
      setCartItems([]);
      setTotalAmount(0);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    const user = getUserFromStorage();
    if (!user || !user._id) {
      throw new Error('User must be logged in to add items to cart');
    }

    try {
      setLoading(true);
      const cart = await addToCartAPI(user._id, productId, quantity);
      setCartItems(cart.items || []);
      setTotalAmount(cart.total_amount || 0);
      
      // Track add to cart interaction (non-blocking)
      trackInteraction(user._id, productId, 'add_to_cart').catch(err => {
        console.error('Failed to track add to cart:', err);
      });
      
      return cart;
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    const user = getUserFromStorage();
    if (!user || !user._id) return;

    try {
      setLoading(true);
      const cart = await removeFromCartAPI(user._id, productId);
      setCartItems(cart.items || []);
      setTotalAmount(cart.total_amount || 0);
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    const user = getUserFromStorage();
    if (!user || !user._id) return;
    if (newQuantity <= 0) {
      await removeFromCart(productId);
      return;
    }

    try {
      setLoading(true);
      const cart = await updateCartItem(user._id, productId, newQuantity);
      setCartItems(cart.items || []);
      setTotalAmount(cart.total_amount || 0);
    } catch (error) {
      console.error('Error updating cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getCartTotal = () => {
    return totalAmount.toFixed(2);
  };

  const clearCart = () => {
    setCartItems([]);
    setTotalAmount(0);
  };

  const refreshCart = () => {
    const user = getUserFromStorage();
    if (user && user._id) {
      loadCart(user._id);
    } else {
      setCartItems([]);
      setTotalAmount(0);
    }
  };

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      totalAmount,
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      getCartTotal,
      loadCart: refreshCart,
      clearCart,
      loading
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

