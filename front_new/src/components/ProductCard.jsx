import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { ShoppingCart, ShoppingBag, Plus, Minus, TrendingUp, Star } from 'lucide-react';
import { getPrimaryImage, getImageUrl } from '../services/productService';
import { API_BASE_URL } from '../config/api';
import { trackInteraction } from '../services/recommendationService';
import { useAuth } from '../contexts/AuthContext';
import { usePopularProducts } from '../contexts/PopularProductsContext';

const ProductCard = ({ product, onAddToCart, onBuyNow, user, isRecommended = false }) => {
  const { getProductRank, isTop3, isTop5 } = usePopularProducts();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [showDialog, setShowDialog] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Track product click when card is clicked
  useEffect(() => {
    if (product?._id && showDialog) {
      // Track view when dialog opens
      const userId = (user || authUser)?._id || '';
      trackInteraction(userId, product._id, 'view');
    }
  }, [showDialog, product?._id, user, authUser]);

  const handleCardClick = () => {
    // Track click when user clicks on product card
    const userId = (user || authUser)?._id || '';
    if (product?._id) {
      trackInteraction(userId, product._id, 'click');
    }
    setShowDialog(true);
  };

  const primaryImage = getPrimaryImage(product, API_BASE_URL);
  // Normalize id used for rank lookups (support `_id` and `product_id`)
  const productIdForRank = product?._id || product?.product_id;
  
  // Fallback emoji/image if no image URL
  const displayImage = imageError || !primaryImage ? (
    <div className="h-full w-full flex items-center justify-center text-8xl">
      {product.category === 'cakes' ? '🎂' : 
       product.category === 'cupcakes' ? '🧁' : 
       product.category === 'pastries' ? '🥐' : 
       product.category === 'macarons' ? '🍪' : '🍰'}
    </div>
  ) : (
    <img 
      src={primaryImage} 
      alt={product.name || 'Product'} 
      className="h-full w-full object-contain rounded-t-2xl"
      onError={() => setImageError(true)}
    />
  );

  const handleAddToCart = () => {
    if (onAddToCart && user) {
      // Track add to cart
      const userId = (user || authUser)?._id || '';
      if (product?._id) {
        trackInteraction(userId, product._id, 'add_to_cart');
      }
      onAddToCart(product._id, quantity);
      setQuantity(1);
      setShowDialog(false);
    } else {
      navigate('/login');
    }
  };

  const handleBuyNow = () => {
    if (onBuyNow && user) {
      onBuyNow(product._id, quantity);
      setShowDialog(false);
    } else {
      navigate('/login');
    }
  };

  const formatPrice = (price) => {
    return typeof price === 'number' ? price.toFixed(2) : parseFloat(price || 0).toFixed(2);
  };

  const handleQuickAddToCart = (e) => {
    e.stopPropagation(); // Prevent dialog from opening
    if (onAddToCart && user) {
      // Track add to cart
      const userId = (user || authUser)?._id || '';
      if (product?._id) {
        trackInteraction(userId, product._id, 'add_to_cart');
      }
      onAddToCart(product._id, 1);
    } else {
      navigate('/login');
    }
  };

  const handleQuickBuy = (e) => {
    e.stopPropagation(); // Prevent dialog from opening
    if (onBuyNow && user) {
      onBuyNow(product._id, 1);
    } else {
      navigate('/login');
    }
  };

  return (
    <>
      <Card 
        className="group hover:shadow-xl transition-all duration-300 border-0 overflow-hidden cursor-pointer h-full flex flex-col rounded-2xl"
        onClick={handleCardClick}
      >
        <CardContent className="p-0 flex flex-col h-full">
          <div className="h-44 sm:h-52 md:h-60 bg-white relative overflow-hidden rounded-t-2xl">
            {displayImage}
            
            {/* Top Rank Badge - Top Left (Priority) */}
            {(() => {
              const rank = getProductRank(productIdForRank);
              if (rank) {
                if (rank <= 3) {
                  return (
                    <Badge className="absolute top-2 left-2 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 text-white shadow-xl z-20 text-xs font-bold px-3 py-1.5 flex items-center gap-1.5 border-2 border-white/50 animate-pulse hover:animate-none hover:scale-110 transition-transform cursor-pointer">
                      <Star className="h-3 w-3 fill-white animate-spin-slow" />
                      <span>TOP {rank}</span>
                      <TrendingUp className="h-3 w-3" />
                    </Badge>
                  );
                } else if (rank <= 5) {
                  return (
                    <Badge className="absolute top-2 left-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600 text-white shadow-xl z-20 text-xs font-bold px-3 py-1.5 flex items-center gap-1.5 border-2 border-white/50 hover:scale-110 transition-transform cursor-pointer">
                      <TrendingUp className="h-3 w-3" />
                      <span>TOP {rank}</span>
                    </Badge>
                  );
                }
              }
              return null;
            })()}
            
            {/* Recommended Badge - Top Right (if not top ranked) */}
            {isRecommended && !isTop5(productIdForRank) && (
              <Badge className="absolute top-2 right-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg z-10 text-xs px-2 py-1">
                Recommended for You
              </Badge>
            )}
            
            {/* Discount Badge - Position based on other badges */}
            {product.compare_at_price && product.compare_at_price > product.price && (
              <Badge className={`absolute ${
                isTop5(productIdForRank) ? 'top-2 right-2' : 
                isRecommended ? 'top-12 right-2' : 
                'top-2 right-2'
              } bg-red-500 text-white shadow-lg z-10 text-xs font-semibold px-2 py-1`}>
                {Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)}% OFF
              </Badge>
            )}
            
            {product.status === 'out-of-stock' && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Badge className="bg-red-600 text-white text-lg px-4 py-1">Out of Stock</Badge>
              </div>
            )}
          </div>
          
          <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col bg-white rounded-b-2xl">
            <div className="flex-1">
              <h3 className="font-semibold text-sm sm:text-base text-gray-800 line-clamp-2 leading-tight mb-2">{product.name}</h3>
            </div>
            
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-bold text-emerald-600">₹{formatPrice(product.price)}</span>
                {product.compare_at_price && product.compare_at_price > product.price && (
                  <span className="text-xs text-gray-400 line-through">₹{formatPrice(product.compare_at_price)}</span>
                )}
              </div>
            </div>

            {/* Quick Action Buttons */}
            {product.status !== 'out-of-stock' && (
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  className="flex-1 text-xs sm:text-sm bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white transition-all shadow-sm hover:shadow rounded-xl"
                  onClick={handleQuickAddToCart}
                >
                  <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Add</span>
                </Button>
                <Button
                  size="sm"
                  className="flex-1 text-xs sm:text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white transition-all shadow-sm hover:shadow rounded-xl"
                  onClick={handleQuickBuy}
                >
                  <ShoppingBag className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Buy</span>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto z-[9999]">
          <div className="pr-8 mb-4 pb-4 border-b border-gray-200">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-emerald-600 mb-2 leading-tight break-words">
              {/* Use description as title if name is too short/generic (1-2 words), otherwise use name */}
              {(() => {
                if (product.description && product.name) {
                  const nameWords = product.name.trim().split(/\s+/).length;
                  const descWords = product.description.trim().split(/\s+/).length;
                  // If name is very short (1-2 words) and description is significantly longer, use description
                  if (nameWords <= 2 && descWords > nameWords && descWords >= 3) {
                    return product.description;
                  }
                }
                return product.name || product.description || 'Product';
              })()}
            </h2>
            {product.category && (
              <Badge variant="secondary" className="inline-flex mt-1 capitalize">{product.category}</Badge>
            )}
          </div>
          
          <div className="space-y-4 sm:space-y-6">
            {/* Product Image */}
            <div className="h-64 sm:h-80 md:h-96 bg-white rounded-2xl overflow-hidden relative">
              {displayImage}
            </div>

            {/* Product Details */}
            <div className="space-y-4">
              {/* Show description only if it's different from what's shown in the title */}
              {(() => {
                if (!product.description) return false;
                
                // Determine what was shown in title
                let titleText = product.name || product.description || 'Product';
                if (product.description && product.name) {
                  const nameWords = product.name.trim().split(/\s+/).length;
                  const descWords = product.description.trim().split(/\s+/).length;
                  if (nameWords <= 2 && descWords > nameWords && descWords >= 3) {
                    titleText = product.description; // Description was used as title
                  } else {
                    titleText = product.name; // Name was used as title
                  }
                }
                
                // Only show description if it's different from title text
                return product.description !== titleText;
              })() && (
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2 text-base sm:text-lg">Description</h4>
                  <p className="text-gray-600 text-sm sm:text-base leading-relaxed">{product.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {product.category && (
                  <div>
                    <span className="text-sm text-gray-500">Category</span>
                    <p className="font-medium">{product.category}</p>
                  </div>
                )}
                {product.stock_qty !== undefined && (
                  <div>
                    <span className="text-sm text-gray-500">Stock</span>
                    <p className="font-medium">{product.stock_qty} available</p>
                  </div>
                )}
              </div>

              {product.tags && product.tags.length > 0 && (
                <div>
                  <span className="text-sm text-gray-500">Tags</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {product.tags.map((tag, idx) => (
                      <Badge key={idx} variant="outline">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Price */}
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-sm text-gray-500">Price</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-2xl sm:text-3xl font-bold text-emerald-600">₹{formatPrice(product.price)}</span>
                    {product.compare_at_price && product.compare_at_price > product.price && (
                      <span className="text-base sm:text-lg text-gray-400 line-through">₹{formatPrice(product.compare_at_price)}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quantity Selector and Actions */}
              {product.status !== 'out-of-stock' && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-sm font-medium text-gray-700">Quantity:</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="border-gray-300 hover:bg-gray-50"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-12 text-center font-semibold">{quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.min(quantity + 1, product.stock_qty || 999))}
                        disabled={product.stock_qty !== undefined && quantity >= product.stock_qty}
                        className="border-gray-300 hover:bg-gray-50"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex gap-3 flex-col sm:flex-row">
                    <Button
                      variant="outline"
                      className="flex-1 border-blue-300 text-blue-600 hover:bg-blue-50 transition-colors"
                      onClick={handleAddToCart}
                    >
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      Add to Cart
                    </Button>
                    <Button
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white transition-all shadow-sm hover:shadow"
                      onClick={handleBuyNow}
                    >
                      <ShoppingBag className="mr-2 h-5 w-5" />
                      Buy Now
                    </Button>
                  </div>
                  {!user && (
                    <p className="text-sm text-gray-500 text-center">
                      Please <button onClick={() => navigate('/login')} className="text-emerald-600 hover:underline">login</button> to add items to cart
                    </p>
                  )}
                </div>
              )}

              {product.status === 'out-of-stock' && (
                <div className="text-center py-4">
                  <Badge className="bg-red-600 text-white text-lg px-4 py-2">Currently Out of Stock</Badge>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProductCard;

