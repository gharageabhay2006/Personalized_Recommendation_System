import React, { useState, useEffect } from 'react';
import NavigationBar from '../components/NavigationBar';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ShoppingCart, CreditCard, X, Plus, Minus, Loader2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { getProductById } from '../services/productService';
import { getPrimaryImage, getImageUrl } from '../services/productService';
import { API_BASE_URL } from '../config/api';
import { formatPriceDisplay } from '../utils/currency';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, removeFromCart, updateQuantity, totalAmount, loading } = useCart();
  const { showSuccess, showError, showInfo } = useToast();
  const [productImages, setProductImages] = useState({});
  const [loadingImages, setLoadingImages] = useState(true);

  useEffect(() => {
    if (!user || !user._id) {
      navigate('/login');
      return;
    }

    // Load product images for cart items
    const loadProductImages = async () => {
      if (cartItems.length === 0) {
        setLoadingImages(false);
        return;
      }

      try {
        setLoadingImages(true);
        const imageMap = {};
        
        await Promise.all(
          cartItems.map(async (item) => {
            try {
              const product = await getProductById(item.product_id);
              const primaryImage = getPrimaryImage(product, API_BASE_URL);
              imageMap[item.product_id] = primaryImage;
            } catch (err) {
              console.error(`Error loading product ${item.product_id}:`, err);
              imageMap[item.product_id] = null;
            }
          })
        );
        
        setProductImages(imageMap);
      } catch (err) {
        console.error('Error loading product images:', err);
      } finally {
        setLoadingImages(false);
      }
    };

    loadProductImages();
  }, [cartItems, user, navigate]);

  const handleQuantityChange = async (productId, newQuantity) => {
    try {
      if (newQuantity <= 0) {
        await removeFromCart(productId);
        showInfo('Item removed from cart');
      } else {
        await updateQuantity(productId, newQuantity);
        showSuccess('Cart updated');
      }
    } catch (err) {
      showError(err.message || 'Failed to update cart');
    }
  };

  const handleRemove = async (productId) => {
    if (window.confirm('Are you sure you want to remove this item from cart?')) {
      try {
        await removeFromCart(productId);
        showSuccess('Item removed from cart');
      } catch (err) {
        showError(err.message || 'Failed to remove item');
      }
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    navigate('/checkout');
  };

  const getProductImage = (productId) => {
    const imageUrl = productImages[productId];
    if (imageUrl) {
      return (
        <img 
          src={imageUrl} 
          alt="Product" 
          className="h-full w-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      );
    }
    return null;
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <NavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-serif text-gray-800 mb-8">Shopping Cart</h1>
        
        {loading || loadingImages ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
          </div>
        ) : cartItems.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <ShoppingCart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 text-lg mb-2">Your cart is empty</p>
              <p className="text-gray-500 text-sm mb-6">Add some delicious treats to your cart!</p>
              <Button 
                className="bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500" 
                onClick={() => navigate('/products')}
              >
                Start Shopping
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-4">
              {cartItems.map(item => (
                <Card key={item.product_id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="h-24 w-24 bg-gradient-to-br from-rose-100 to-pink-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                        {getProductImage(item.product_id)}
                        <div className="h-full w-full flex items-center justify-center text-4xl" style={{ display: productImages[item.product_id] ? 'none' : 'flex' }}>
                          🍰
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg text-gray-800 truncate">{item.product_name}</h3>
                        <p className="text-lg font-bold text-rose-600 mt-1">{formatPriceDisplay(item.price)}</p>
                        <p className="text-sm text-gray-500 mt-1">Subtotal: {formatPriceDisplay(item.subtotal)}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                          disabled={loading}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center font-semibold">{item.quantity}</span>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                          disabled={loading}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleRemove(item.product_id)}
                        disabled={loading}
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Card className="lg:w-96 h-fit sticky top-24 border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-rose-100 to-pink-100">
                <CardTitle className="text-rose-700">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Items ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})</span>
                    <span className="font-semibold">{formatPriceDisplay(totalAmount)}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between items-center">
                    <span className="font-bold text-lg">Total Amount</span>
                    <span className="font-bold text-2xl text-rose-600">{formatPriceDisplay(totalAmount)}</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500 py-6 text-lg font-semibold"
                  onClick={handleCheckout}
                  disabled={loading || cartItems.length === 0}
                >
                  <CreditCard className="mr-2 h-5 w-5" />
                  Proceed to Checkout
                </Button>

                <Button 
                  variant="outline"
                  className="w-full border-rose-300 text-rose-600 hover:bg-rose-50"
                  onClick={() => navigate('/products')}
                >
                  Continue Shopping
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
