import React, { useEffect, useRef, useState, useCallback, useMemo, memo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Loader2, X } from 'lucide-react';
import { formatPriceDisplay } from '../utils/currency';

// Stripe Public Key for Test Mode
const STRIPE_PUBLIC_KEY = import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder';

const StripePaymentModal = memo(({ open, onOpenChange, clientSecret, amount, onSuccess, onError }) => {
  const stripeRef = useRef(null);
  const elementsRef = useRef(null);
  const paymentElementRef = useRef(null);
  const containerRef = useRef(null);
  const processingRef = useRef(false);
  const [isStripeLoaded, setIsStripeLoaded] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  // Load Stripe.js script (only once globally)
  useEffect(() => {
    // Check if Stripe is already loaded
    if (window.Stripe) {
      setIsStripeLoaded(true);
      return;
    }

    // Check if script is already being loaded or exists
    const existingScript = document.querySelector('script[src="https://js.stripe.com/v3/"]');
    if (existingScript) {
      // Script exists, wait for it to load
      existingScript.onload = () => setIsStripeLoaded(true);
      if (window.Stripe) {
        setIsStripeLoaded(true);
      }
      return;
    }

    // Create and load script only if it doesn't exist
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.async = true;
    script.onload = () => {
      setIsStripeLoaded(true);
    };
    script.onerror = () => {
      if (onError) onError('Failed to load Stripe.js. Please check your internet connection.');
    };
    
    document.head.appendChild(script);
  }, [onError]);

  // Initialize Stripe Elements when modal opens and everything is ready
  useEffect(() => {
    // console.log('Stripe Modal Effect:', { open, hasClientSecret: !!clientSecret, isStripeLoaded });
    
    // Cleanup when modal closes
    if (!open) {
      // Safe cleanup - check if element exists and container is still mounted
      if (paymentElementRef.current && containerRef.current) {
        try {
          // Only unmount if container is still in DOM and Stripe element is mounted
          if (containerRef.current.parentNode && containerRef.current.hasAttribute('data-stripe-mounted')) {
            // Remove the attribute first to signal React can manage it again
            containerRef.current.removeAttribute('data-stripe-mounted');
            paymentElementRef.current.unmount();
          }
        } catch (e) {
          // Ignore cleanup errors - React might have already removed the node
          console.warn('Stripe cleanup warning (safe to ignore):', e.message);
        }
        paymentElementRef.current = null;
      }
      if (elementsRef.current) {
        elementsRef.current = null;
      }
      return;
    }

    // Don't initialize if missing requirements
    if (!clientSecret) {
      console.log('Waiting for client_secret...');
      return;
    }
    
    if (!isStripeLoaded) {
      console.log('Waiting for Stripe.js to load...');
      return;
    }

    let mounted = true;

    const initializeStripe = async () => {
      try {
        setIsInitializing(true);

        // Wait for DOM to be ready and container to render
        // Try multiple times if container not ready
        let attempts = 0;
        const maxAttempts = 10;
        
        while (attempts < maxAttempts && (!containerRef.current || !mounted)) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
          console.log(`Waiting for container... attempt ${attempts}/${maxAttempts}`);
        }

        if (!mounted || !containerRef.current) {
          console.error('Container not available after all attempts');
          setIsInitializing(false);
          return;
        }

        console.log('Container ready! Initializing Stripe Elements with client_secret');

        // Initialize Stripe (create new instance if needed)
        if (!stripeRef.current && window.Stripe) {
          stripeRef.current = window.Stripe(STRIPE_PUBLIC_KEY);
          console.log('Stripe instance created');
        }

        if (!stripeRef.current) {
          throw new Error('Stripe is not loaded. Please refresh the page.');
        }

        // Always create fresh Elements instance for each client_secret
        console.log('Creating Stripe Elements instance...');
        elementsRef.current = stripeRef.current.elements({
          clientSecret: clientSecret,
          appearance: {
            theme: 'stripe',
            variables: {
              colorPrimary: '#e11d48',
              colorBackground: '#ffffff',
              colorText: '#1f2937',
              colorDanger: '#dc2626',
              fontFamily: 'system-ui, sans-serif',
              spacingUnit: '4px',
              borderRadius: '8px',
            },
            rules: {
              '.Input': {
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
              },
            },
          },
          locale: 'en',
        });
        console.log('Elements instance created');

        // Cleanup any existing payment element before creating new one
        // Use a small delay to ensure React has finished any pending DOM updates
        if (paymentElementRef.current) {
          try {
            // Check if container is still valid before unmounting
            if (containerRef.current && containerRef.current.parentNode) {
              paymentElementRef.current.unmount();
            }
          } catch (e) {
            // Ignore cleanup errors - element might already be unmounted by React
            console.warn('Pre-cleanup warning (safe):', e.message);
          }
          paymentElementRef.current = null;
          // Small delay to let React reconcile
          await new Promise(resolve => setTimeout(resolve, 50));
        }

        // Create and mount Payment Element
        // Verify container is still in DOM before mounting
        if (containerRef.current && elementsRef.current && containerRef.current.parentNode) {
          console.log('Creating Payment Element...');
          paymentElementRef.current = elementsRef.current.create('payment');
          console.log('Mounting Payment Element to container...');
          
          // Double-check container is still valid right before mounting
          if (!containerRef.current.parentNode) {
            console.error('Container removed from DOM before mount');
            setIsInitializing(false);
            return;
          }
          
          paymentElementRef.current.mount(containerRef.current);
          console.log('✅ Stripe Payment Element mounted successfully!');
          
          // Mark container as Stripe-controlled to prevent React reconciliation issues
          if (containerRef.current) {
            containerRef.current.setAttribute('data-stripe-mounted', 'true');
          }
        } else {
          console.error('❌ Container or Elements not ready:', {
            hasContainer: !!containerRef.current,
            hasElements: !!elementsRef.current,
            hasParent: !!containerRef.current?.parentNode,
            containerId: containerRef.current?.id
          });
        }

        setIsInitializing(false);
      } catch (err) {
        console.error('❌ Error initializing Stripe:', err);
        setIsInitializing(false);
        if (onError && mounted) {
          onError(err.message || 'Failed to initialize payment form');
        }
      }
    };

    initializeStripe();

    return () => {
      mounted = false;
      // Use setTimeout to defer cleanup until after React's commit phase
      setTimeout(() => {
        // Cleanup payment element safely
        if (paymentElementRef.current && containerRef.current) {
          try {
            // Check if container is still in DOM and Stripe has mounted
            const isInDOM = containerRef.current && 
                           containerRef.current.parentNode && 
                           document.body.contains(containerRef.current);
            
            if (isInDOM && containerRef.current.hasAttribute('data-stripe-mounted')) {
              containerRef.current.removeAttribute('data-stripe-mounted');
              paymentElementRef.current.unmount();
            }
          } catch (e) {
            // Silently ignore - React or Stripe might have already cleaned up
          }
          paymentElementRef.current = null;
        }
      }, 0);
    };
  }, [open, clientSecret, isStripeLoaded, onError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (processingRef.current || !stripeRef.current || !elementsRef.current) {
      return;
    }

    try {
      processingRef.current = true;
      
      // Confirm payment with Stripe (testing mode)
      const { error: stripeError, paymentIntent } = await stripeRef.current.confirmPayment({
        elements: elementsRef.current,
        confirmParams: {
          return_url: `${window.location.origin}/orders`,
        },
        redirect: 'if_required', // Don't redirect automatically, handle in code
      });

      if (stripeError) {
        throw new Error(stripeError.message);
      }

      // Determine outcome
      let outcome = 'failed';
      if (paymentIntent) {
        if (paymentIntent.status === 'succeeded') {
          outcome = 'succeeded';
        } else if (paymentIntent.status === 'canceled') {
          outcome = 'canceled';
        }
      }

      if (onSuccess) {
        onSuccess(outcome, paymentIntent?.id);
      }
    } catch (err) {
      console.error('Payment error:', err);
      if (onError) {
        onError(err.message || 'Payment failed. Please try again.');
      }
    } finally {
      processingRef.current = false;
    }
  };

  const handleClose = useCallback(() => {
    if (!processingRef.current) {
      // Use requestAnimationFrame to ensure DOM is stable before cleanup
      requestAnimationFrame(() => {
        // Safe cleanup - only unmount if container still exists in DOM
        if (paymentElementRef.current && containerRef.current) {
          try {
            // Double-check container is still in DOM
            const isInDOM = containerRef.current && 
                           containerRef.current.parentNode && 
                           document.body.contains(containerRef.current);
            
            if (isInDOM && containerRef.current.hasAttribute('data-stripe-mounted')) {
              containerRef.current.removeAttribute('data-stripe-mounted');
              paymentElementRef.current.unmount();
            }
          } catch (e) {
            // Silently ignore - React might have already cleaned up
          }
          paymentElementRef.current = null;
        }
        elementsRef.current = null;
        onOpenChange(false);
      });
    }
  }, [onOpenChange]);

  // Don't render if not open - prevents unnecessary DOM operations
  if (!open) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" onClose={handleClose}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif text-rose-600">Complete Payment</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Payment Amount Display */}
          <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-4 rounded-lg border border-rose-200">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Total Amount</span>
              <span className="text-2xl font-bold text-rose-600">{formatPriceDisplay(amount)}</span>
            </div>
          </div>

          {/* Loading State */}
          {(!isStripeLoaded || isInitializing || !clientSecret) && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
              <p className="text-gray-600">
                {!clientSecret 
                  ? 'Initializing payment...' 
                  : !isStripeLoaded 
                    ? 'Loading Stripe...' 
                    : 'Setting up payment form...'}
              </p>
            </div>
          )}

          {/* Error Display */}
          {!clientSecret && !isInitializing && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              Payment initialization failed. Please close and try again.
            </div>
          )}

          {/* Stripe Payment Element Container */}
          {clientSecret && isStripeLoaded && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Enter Card Details</label>
              {/* Use a stable container that React won't try to modify */}
              {/* React should not manage children of this div - Stripe does */}
              <div 
                ref={(el) => {
                  containerRef.current = el;
                  // Prevent React from managing this container's children
                  if (el && paymentElementRef.current) {
                    // If Stripe has mounted, React should ignore this element's children
                    el.setAttribute('data-react-ignore-children', 'true');
                  }
                }}
                id="stripe-payment-element"
                key="stripe-payment-container"
                data-stripe-container="true"
                className={`${isInitializing ? 'opacity-50 pointer-events-none' : ''}`}
                style={{ 
                  minHeight: '300px', 
                  padding: '12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  position: 'relative'
                }}
                suppressContentEditableWarning={true}
                suppressHydrationWarning={true}
              >
                {/* Empty - Stripe will populate this container */}
              </div>
            </div>
          )}

          {/* Payment Form */}
          {clientSecret && isStripeLoaded && !isInitializing && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-3">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500 text-white font-semibold py-3"
                  disabled={processingRef.current || !clientSecret || !isStripeLoaded || isInitializing}
                >
                  {processingRef.current ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing Payment...
                    </>
                  ) : (
                    `Pay ${formatPriceDisplay(amount)}`
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-rose-300 text-rose-600 hover:bg-rose-50"
                  onClick={handleClose}
                  disabled={processingRef.current}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Test Card Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800">
                <p className="font-semibold mb-1">💳 Stripe Test Mode:</p>
                <p>• Card Number: <span className="font-mono">4242 4242 4242 4242</span></p>
                <p>• Expiry Date: Any future date (e.g., <span className="font-mono">12/25</span>)</p>
                <p>• CVC: Any 3 digits (e.g., <span className="font-mono">123</span>)</p>
                <p>• ZIP: Any 5 digits (e.g., <span className="font-mono">12345</span>)</p>
                <p className="mt-2 text-blue-600">Note: This is a test payment. No real charges will be made.</p>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
});

export default StripePaymentModal;
