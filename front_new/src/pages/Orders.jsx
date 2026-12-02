import React, { useState, useEffect } from 'react';
import NavigationBar from '../components/NavigationBar';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Package, Clock, Check, X, Loader2, Eye } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { getOrderHistory, getOrderDetails } from '../services/orderService';
import { formatPriceDisplay } from '../utils/currency';

const Orders = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showError } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (!user || !user._id) {
      navigate('/login');
      return;
    }

    loadOrders();
  }, [user, navigate]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getOrderHistory(user._id, { limit: 50, skip: 0 });
      setOrders(response.items || []);
    } catch (err) {
      console.error('Error loading orders:', err);
      setError(err.message || 'Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const order = await getOrderDetails(orderId);
      setSelectedOrder(order);
      setShowDetails(true);
    } catch (err) {
      console.error('Error loading order details:', err);
      showError('Failed to load order details');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'Paid': 'bg-blue-100 text-blue-800 border-blue-300',
      'Accepted': 'bg-green-100 text-green-800 border-green-300',
      'Denied': 'bg-red-100 text-red-800 border-red-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getShortOrderId = (orderId) => {
    return orderId ? orderId.slice(-8).toUpperCase() : 'N/A';
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <NavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-serif text-gray-800 mb-8">Order History</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 text-lg mb-2">No orders yet</p>
              <p className="text-gray-500 text-sm mb-6">Start shopping to see your orders here!</p>
              <Button 
                className="bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500"
                onClick={() => navigate('/products')}
              >
                Browse Products
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <Card key={order._id} className="hover:shadow-lg transition-shadow border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <Package className="h-5 w-5 text-rose-600" />
                        <span className="font-semibold text-lg">Order #{getShortOrderId(order._id)}</span>
                        {/* Display actual order status from API */}
                        <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                        {/* Show payment type badge */}
                        {order.payment_type && (
                          <Badge variant="outline" className="text-xs">
                            {order.payment_type}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDate(order.created_at)}
                        </span>
                        <span>{order.total_items || order.items?.length || 0} items</span>
                      </div>

                      {order.items && order.items.length > 0 && (
                        <div className="text-sm text-gray-600">
                          <p className="font-medium mb-1">Items:</p>
                          <p className="line-clamp-2">
                            {order.items.slice(0, 3).map(item => `${item.product_name} (${item.quantity})`).join(', ')}
                            {order.items.length > 3 && ` +${order.items.length - 3} more`}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col md:flex-row items-end md:items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="text-2xl font-bold text-rose-600">{formatPriceDisplay(order.total_amount)}</p>
                      </div>
                      <Button 
                        variant="outline" 
                        className="border-rose-300 text-rose-600 hover:bg-rose-50"
                        onClick={() => handleViewDetails(order._id)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </div>
                  
                  {/* Order Status Timeline */}
                  <div className="mt-6 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      {['Pending', 'Paid', 'Accepted'].map((step, idx) => {
                        // For COD/WhatsApp orders: Never show "Paid" step as completed
                        // For ONLINE orders: Show "Paid" only when status is actually "Paid"
                        const isCODOrWhatsApp = order.payment_type === 'COD' || order.payment_type === 'WHATSAPP';
                        
                        let stepStatus = 'pending';
                        if (order.status === 'Denied') {
                          stepStatus = 'denied';
                        } else if (order.status === 'Accepted') {
                          // Accepted: All steps up to Accepted are completed
                          if (idx <= 2) stepStatus = 'completed';
                        } else if (order.status === 'Paid' && !isCODOrWhatsApp) {
                          // Only ONLINE orders can show "Paid" status
                          if (idx === 1) stepStatus = 'completed';
                          else if (idx === 0) stepStatus = 'completed';
                          else if (idx === 2) stepStatus = 'pending';
                        } else if (order.status === 'Pending') {
                          // Pending: Only first step is active
                          if (idx === 0) stepStatus = 'active';
                        }
                        
                        const icons = {
                          'Pending': Clock,
                          'Paid': Check,
                          'Accepted': Package,
                        };
                        
                        const Icon = icons[step] || Clock;
                        
                        return (
                          <React.Fragment key={step}>
                            <div className={`flex items-center gap-2 ${idx < 2 ? 'flex-1' : ''}`}>
                              <div className={`h-10 w-10 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                                stepStatus === 'completed' ? 'bg-green-500 text-white' :
                                stepStatus === 'active' ? 'bg-rose-500 text-white animate-pulse' :
                                stepStatus === 'denied' ? 'bg-red-500 text-white' :
                                'bg-gray-200 text-gray-500'
                              }`}>
                                {stepStatus === 'completed' || (stepStatus === 'active' && step === 'Pending') ? (
                                  <Check className="h-5 w-5" />
                                ) : stepStatus === 'denied' ? (
                                  <X className="h-5 w-5" />
                                ) : (
                                  <Icon className="h-5 w-5" />
                                )}
                              </div>
                              <span className={`text-xs font-medium ${
                                stepStatus === 'completed' ? 'text-green-700' :
                                stepStatus === 'active' ? 'text-rose-700' :
                                stepStatus === 'denied' ? 'text-red-700' :
                                'text-gray-500'
                              } hidden md:inline`}>{step}</span>
                            </div>
                            {idx < 2 && (
                              <div className={`h-1 flex-1 transition-all ${
                                stepStatus === 'completed' ? 'bg-green-500' :
                                (stepStatus === 'active' && idx === 0) ? 'bg-green-500' :
                                stepStatus === 'denied' ? 'bg-red-500' :
                                'bg-gray-200'
                              }`} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Order Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-rose-600">
              Order #{selectedOrder ? getShortOrderId(selectedOrder._id) : ''} Details
            </DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-500">Order ID</span>
                  <p className="font-medium">{getShortOrderId(selectedOrder._id)}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Status</span>
                  <Badge className={getStatusColor(selectedOrder.status)}>{selectedOrder.status}</Badge>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Payment Type</span>
                  <p className="font-medium">{selectedOrder.payment_type || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Order Date</span>
                  <p className="font-medium">{formatDate(selectedOrder.created_at)}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Order Items</h4>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-2 border-b">
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-sm text-gray-600">Quantity: {item.quantity} × {formatPriceDisplay(item.price)}</p>
                      </div>
                      <p className="font-semibold text-rose-600">{formatPriceDisplay(item.subtotal)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg">Total Amount</span>
                  <span className="font-bold text-2xl text-rose-600">{formatPriceDisplay(selectedOrder.total_amount)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Orders;
