import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavigationBar from '../components/NavigationBar';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { CreditCard, Wallet, MessageCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { createOrder } from '../services/orderService';
import { initiatePayment, confirmPayment } from '../services/paymentService';
import { formatPriceDisplay } from '../utils/currency';
import { trackInteraction } from '../services/recommendationService';
import StripePaymentModal from '../components/StripePaymentModal';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, totalAmount, loadCart } = useCart();
  const { showSuccess, showError, showInfo } = useToast();
  const [selectedPayment, setSelectedPayment] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [stripeClientSecret, setStripeClientSecret] = useState(null);
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [tempOrderForPayment, setTempOrderForPayment] = useState(null); // Store order created before payment

  useEffect(() => {
    if (!user || !user._id) {
      navigate('/login');
      return;
    }

    // Don't redirect if we're processing an online payment (order created, modal should open)
    // Also check if we have an order ID (meaning order was created)
    if (cartItems.length === 0 && !showStripeModal && !paymentProcessing && selectedPayment !== 'ONLINE' && !orderId) {
      navigate('/cart');
      return;
    }
  }, [user, cartItems, navigate, showStripeModal, paymentProcessing, selectedPayment, orderId]);

  // When ONLINE payment is selected, immediately initiate payment and show Stripe form
  useEffect(() => {
    if (selectedPayment === 'ONLINE' && user?._id && cartItems.length > 0 && !showStripeModal && !stripeClientSecret && !paymentProcessing && !orderId) {
      console.log('Online payment selected, initiating payment...');
      initiateOnlinePayment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPayment]); // Only run when payment method changes

  const initiateOnlinePayment = async () => {
    if (!user?._id || cartItems.length === 0) return;

    try {
      setPaymentProcessing(true);
      setError('');

      // Step 1: Create order first
      console.log('Creating order for payment...');
      const order = await createOrder(user._id, 'ONLINE');
      setOrderId(order._id);
      setTempOrderForPayment(order);
      
      // Don't refresh cart immediately - wait until payment is confirmed
      // This prevents redirect before modal opens
      console.log('Order created, cart will be cleared after payment confirmation');
      
      showInfo('Order created! Opening payment form...');

      // Step 2: Initiate payment to get client_secret
      console.log('Initiating payment...');
      const payment = await initiatePayment(user._id, order._id, 'online');
      
      const clientSecret = payment.client_secret || payment.metadata?.client_secret;

      if (!clientSecret) {
        throw new Error('Payment initialization failed. No client secret received from server.');
      }

      console.log('Payment initiated, opening Stripe modal...');
      setStripeClientSecret(clientSecret);
      setPaymentProcessing(false);
      setShowStripeModal(true);
      
    } catch (err) {
      console.error('Payment initialization error:', err);
      const errorMsg = err.message || 'Failed to initialize payment. Please try again.';
      setError(errorMsg);
      showError(errorMsg);
      setPaymentProcessing(false);
      // If order was created, user can still complete it later or cancel
    }
  };

  const handlePlaceOrder = async () => {
    if (!user || !user._id || cartItems.length === 0) return;

    // For ONLINE payment, payment form should already be open
    if (selectedPayment === 'ONLINE') {
      if (!showStripeModal) {
        // If modal not open, initiate payment
        await initiateOnlinePayment();
      }
      return; // Don't proceed with order creation, wait for payment
    }

    try {
      setLoading(true);
      setError('');

      // For COD and WhatsApp: Create order and complete
      const order = await createOrder(user._id, selectedPayment);
      setOrderId(order._id);

      // Refresh cart (should be empty now)
      loadCart();

      // Track purchase for each item in the order (for COD and WhatsApp)
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          if (item.product_id) {
            trackInteraction(user._id, item.product_id, 'purchase');
          }
        });
      }

      if (selectedPayment === 'WHATSAPP') {
        // For WhatsApp: Backend automatically sends notification via API
        showSuccess('Order placed! WhatsApp notification sent to admin automatically.');
        setTimeout(() => {
          navigate('/orders');
        }, 1500);
      } else {
        // COD - Backend automatically sends WhatsApp notification
        showSuccess('Order placed! You will pay on delivery. WhatsApp notification sent to admin.');
        setTimeout(() => {
          navigate('/orders');
        }, 1500);
      }
    } catch (err) {
      console.error('Error placing order:', err);
      const errorMsg = err.message || 'Failed to place order. Please try again.';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleStripeSuccess = async (outcome, paymentIntentId) => {
    try {
      // Step 4: Confirm payment with backend (POST /api/user/payment/confirm)
      // This updates order status to "Paid" and sends WhatsApp notification
      await confirmPayment(orderId, outcome, paymentIntentId);
      
      // Track purchase for each item in the order
      if (outcome === 'succeeded' && user?._id && tempOrderForPayment?.items) {
        tempOrderForPayment.items.forEach((item) => {
          if (item.product_id) {
            trackInteraction(user._id, item.product_id, 'purchase');
          }
        });
      }
      
      // Clear cart only after payment is confirmed
      loadCart();
      
      setShowStripeModal(false);
      setPaymentProcessing(false);
      
      if (outcome === 'succeeded') {
        // Payment successful: Order status becomes "Paid"
        // Backend automatically sends WhatsApp notification to admin
        showSuccess('Payment successful! Order placed. WhatsApp notification sent to admin. 🎉');
        setTimeout(() => {
          navigate('/orders');
        }, 1500);
      } else if (outcome === 'canceled') {
        showInfo('Payment was canceled. You can try again.');
        setError('Payment canceled. Please try again.');
      } else {
        showError('Payment failed. Please try again.');
        setError('Payment failed. Please try again.');
      }
    } catch (err) {
      console.error('Payment confirmation error:', err);
      const errorMsg = err.message || 'Failed to confirm payment';
      setError(errorMsg);
      showError(errorMsg);
    }
  };

  const handleStripeError = (errorMessage) => {
    setError(errorMessage);
    showError(errorMessage);
    setPaymentProcessing(false);
  };

  // WhatsApp notifications are handled automatically by backend
  // No frontend WhatsApp URL needed - backend sends notification via API

  const paymentOptions = [
    {
      id: 'COD',
      name: 'Cash on Delivery',
      icon: Wallet,
      description: 'Pay when you receive your order',
    },
    {
      id: 'ONLINE',
      name: 'Online Payment (Card)',
      icon: CreditCard,
      description: 'Pay securely with your card',
    },
    {
      id: 'WHATSAPP',
      name: 'WhatsApp Payment',
      icon: MessageCircle,
      description: 'Contact us via WhatsApp to complete payment',
    },
  ];

  // Allow rendering during online payment flow even if cart is empty
  // (cart gets cleared by backend after order creation)
  // CRITICAL: Keep rendering if we have orderId OR if we're in ONLINE payment flow
  const isInPaymentFlow = selectedPayment === 'ONLINE' && (showStripeModal || paymentProcessing || orderId || stripeClientSecret);
  const shouldRender = user && (
    cartItems.length > 0 || 
    isInPaymentFlow ||
    orderId || // Always show if order exists
    tempOrderForPayment // Show if we have temp order data
  );

  // Debug render state (comment out in production)
  // console.log('Checkout render check:', { 
  //   shouldRender, 
  //   hasUser: !!user, 
  //   cartItems: cartItems.length, 
  //   selectedPayment, 
  //   showStripeModal, 
  //   paymentProcessing, 
  //   orderId,
  //   stripeClientSecret: !!stripeClientSecret
  // });

  if (!user || !shouldRender) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <NavigationBar />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-serif text-gray-800 mb-8">Checkout</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Options */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-rose-100 to-pink-100">
                <CardTitle className="text-rose-700">Select Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {paymentOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = selectedPayment === option.id;
                  
                  return (
                    <div
                      key={option.id}
                      onClick={() => setSelectedPayment(option.id)}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50'
                          : 'border-gray-200 hover:border-rose-300 hover:bg-rose-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${
                          isSelected ? 'bg-rose-500' : 'bg-gray-200'
                        }`}>
                          <Icon className={`h-6 w-6 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                        </div>
                        <div className="flex-1">
                          <h3 className={`font-semibold ${isSelected ? 'text-rose-700' : 'text-gray-800'}`}>
                            {option.name}
                          </h3>
                          <p className="text-sm text-gray-600">{option.description}</p>
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="h-6 w-6 text-rose-600" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card className="border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-rose-100 to-pink-100">
                <CardTitle className="text-rose-700">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {/* Show items from cart if available, otherwise from temp order */}
                  {(cartItems.length > 0 ? cartItems : (tempOrderForPayment?.items || [])).map((item, index) => (
                    <div key={item.product_id || index} className="flex justify-between items-center py-2 border-b">
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity} × {formatPriceDisplay(item.price || 0)}</p>
                      </div>
                      <p className="font-semibold text-rose-600">{formatPriceDisplay(item.subtotal || (item.price * item.quantity) || 0)}</p>
                    </div>
                  ))}
                  <div className="pt-3 border-t-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-lg">Total Amount</span>
                      <span className="font-bold text-2xl text-rose-600">
                        {formatPriceDisplay(tempOrderForPayment?.total_amount || totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Place Order Button */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-xl sticky top-24">
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Items</span>
                    <span className="font-semibold">
                      {cartItems.length > 0 
                        ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
                        : (tempOrderForPayment?.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0)
                      }
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>Total</span>
                    <span className="text-rose-600">{formatPriceDisplay(tempOrderForPayment?.total_amount || totalAmount)}</span>
                  </div>
                </div>

                <Button
                  className="w-full bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500 py-6 text-lg font-semibold"
                  onClick={handlePlaceOrder}
                  disabled={loading || paymentProcessing}
                >
                  {loading || paymentProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : selectedPayment === 'ONLINE' ? (
                    <>
                      <CreditCard className="mr-2 h-5 w-5" />
                      {showStripeModal ? 'Complete Payment in Modal' : 'Continue to Payment'}
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-5 w-5" />
                      Place Order
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  className="w-full border-rose-300 text-rose-600 hover:bg-rose-50"
                  onClick={() => navigate('/cart')}
                  disabled={loading || paymentProcessing}
                >
                  Back to Cart
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Stripe Payment Modal - Render always to prevent unmounting issues */}
      <StripePaymentModal
        key={`stripe-modal-${showStripeModal}-${stripeClientSecret?.substring(0, 20) || 'none'}`}
        open={showStripeModal && !!stripeClientSecret}
        onOpenChange={(open) => {
          if (!open && !paymentProcessing) {
            setShowStripeModal(false);
            // Delay clearing client secret to prevent race conditions
            setTimeout(() => {
              if (!showStripeModal) {
                setStripeClientSecret(null);
              }
            }, 200);
            // Only reset payment method if user intentionally closes
            if (!paymentProcessing) {
              setSelectedPayment('COD');
            }
          }
        }}
        clientSecret={stripeClientSecret}
        amount={tempOrderForPayment?.total_amount || totalAmount}
        onSuccess={handleStripeSuccess}
        onError={handleStripeError}
      />
    </div>
  );
};

export default Checkout;

