import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Loader2, ShoppingBag, CheckCircle, XCircle, Clock, Eye, Trash2, AlertCircle, CheckSquare, Square, X, Search, Filter, Download, Calendar } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { getAdminOrders, getAdminOrderById, updateOrderStatus, deleteAdminOrder } from '../../services/adminOrderService';
import { getAdminUsers } from '../../services/adminUserService';
import { formatPriceDisplay } from '../../utils/currency';
import { filterOrdersByDateRange } from '../../utils/adminAnalytics';

const AdminOrders = () => {
  const { showSuccess, showError } = useToast();
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrders, setSelectedOrders] = useState(new Set());
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);
  
  // Advanced filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPaymentType, setFilterPaymentType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('date-desc');

  useEffect(() => {
    loadOrders();
    loadUsers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filterStatus, searchQuery, filterPaymentType, startDate, endDate, minAmount, maxAmount, sortBy, allOrders]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await getAdminOrders({ limit: 10000 });
      const ordersData = response.items || [];
      setAllOrders(ordersData);
      setOrders(ordersData);
    } catch (err) {
      showError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await getAdminUsers({ limit: 10000 });
      setUsers(response.items || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const applyFilters = () => {
    let filtered = [...allOrders];

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(order => order.status === filterStatus);
    }

    // Payment type filter
    if (filterPaymentType !== 'all') {
      filtered = filtered.filter(order => order.payment_type === filterPaymentType);
    }

    // Date range filter
    if (startDate && endDate) {
      filtered = filterOrdersByDateRange(filtered, startDate, endDate);
    }

    // Amount range filter
    if (minAmount) {
      const min = parseFloat(minAmount);
      if (!isNaN(min)) {
        filtered = filtered.filter(order => (order.total_amount || 0) >= min);
      }
    }
    if (maxAmount) {
      const max = parseFloat(maxAmount);
      if (!isNaN(max)) {
        filtered = filtered.filter(order => (order.total_amount || 0) <= max);
      }
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(order => {
        const orderId = order._id?.toLowerCase() || '';
        const userId = order.user_id?.toLowerCase() || '';
        const user = users.find(u => u._id === order.user_id);
        const userName = user?.name?.toLowerCase() || '';
        const userEmail = user?.email?.toLowerCase() || '';
        
        return orderId.includes(query) || 
               userId.includes(query) ||
               userName.includes(query) ||
               userEmail.includes(query) ||
               order.payment_type?.toLowerCase().includes(query);
      });
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.created_at) - new Date(a.created_at);
      } else if (sortBy === 'date-asc') {
        return new Date(a.created_at) - new Date(b.created_at);
      } else if (sortBy === 'amount-desc') {
        return (b.total_amount || 0) - (a.total_amount || 0);
      } else if (sortBy === 'amount-asc') {
        return (a.total_amount || 0) - (b.total_amount || 0);
      }
      return 0;
    });

    setOrders(filtered);
  };

  const clearFilters = () => {
    setFilterStatus('all');
    setFilterPaymentType('all');
    setSearchQuery('');
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
    setSortBy('date-desc');
  };

  const hasActiveFilters = filterStatus !== 'all' || 
    filterPaymentType !== 'all' || 
    searchQuery || 
    startDate || 
    endDate || 
    minAmount || 
    maxAmount;

  const getUserInfo = (userId) => {
    return users.find(u => u._id === userId);
  };

  const exportToCSV = () => {
    if (orders.length === 0) return;
    
    const csvData = orders.map(order => {
      const user = getUserInfo(order.user_id);
      return {
        'Order ID': order._id,
        'User Name': user?.name || 'N/A',
        'User Email': user?.email || 'N/A',
        'Status': order.status,
        'Payment Type': order.payment_type || 'N/A',
        'Total Items': order.total_items || 0,
        'Total Amount': order.total_amount || 0,
        'Created At': order.created_at ? new Date(order.created_at).toLocaleString() : 'N/A',
        'Updated At': order.updated_at ? new Date(order.updated_at).toLocaleString() : 'N/A',
      };
    });

    const headers = Object.keys(csvData[0]);
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    showSuccess('Orders exported successfully');
  };

  const handleBulkStatusUpdate = async (newStatus) => {
    if (selectedOrders.size === 0) return;
    if (!window.confirm(`Are you sure you want to ${newStatus.toLowerCase()} ${selectedOrders.size} order(s)?`)) return;

    try {
      const updatePromises = Array.from(selectedOrders).map(id => updateOrderStatus(id, newStatus));
      await Promise.all(updatePromises);
      showSuccess(`${selectedOrders.size} order(s) ${newStatus.toLowerCase()} successfully`);
      setSelectedOrders(new Set());
      loadOrders();
    } catch (err) {
      showError(err.message || 'Failed to update orders');
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const order = await getAdminOrderById(orderId);
      setSelectedOrder(order);
      setIsDetailDialogOpen(true);
    } catch (err) {
      showError(err.message || 'Failed to load order details');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    if (!window.confirm(`Are you sure you want to ${newStatus.toLowerCase()} this order?`)) return;

    try {
      await updateOrderStatus(orderId, newStatus);
      showSuccess(`Order ${newStatus.toLowerCase()} successfully`);
      loadOrders();
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (err) {
      showError(err.message || 'Failed to update order status');
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order? This will also delete related payments.')) return;

    try {
      await deleteAdminOrder(orderId);
      showSuccess('Order deleted successfully');
      loadOrders();
      if (selectedOrder && selectedOrder._id === orderId) {
        setIsDetailDialogOpen(false);
        setSelectedOrder(null);
      }
    } catch (err) {
      showError(err.message || 'Failed to delete order');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'Paid':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'Accepted':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'Denied':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return <Clock className="h-4 w-4" />;
      case 'Paid':
        return <CheckCircle className="h-4 w-4" />;
      case 'Accepted':
        return <CheckCircle className="h-4 w-4" />;
      case 'Denied':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const filteredOrders = orders;

  const handleBulkDelete = async () => {
    if (selectedOrders.size === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedOrders.size} order(s)? This will also delete related payments.`)) return;

    try {
      const deletePromises = Array.from(selectedOrders).map(id => deleteAdminOrder(id));
      await Promise.all(deletePromises);
      showSuccess(`${selectedOrders.size} order(s) deleted successfully`);
      setSelectedOrders(new Set());
      setIsBulkDeleteMode(false);
      loadOrders();
    } catch (err) {
      showError(err.message || 'Failed to delete orders');
    }
  };

  const toggleOrderSelection = (orderId) => {
    const newSelection = new Set(selectedOrders);
    if (newSelection.has(orderId)) {
      newSelection.delete(orderId);
    } else {
      newSelection.add(orderId);
    }
    setSelectedOrders(newSelection);
  };

  const toggleAllSelection = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filteredOrders.map(o => o._id)));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-serif text-rose-700 mb-2">Orders Management</h1>
                <p className="text-rose-600">View and manage all customer orders</p>
              </div>
              <div className="flex items-center gap-2">
                {isBulkDeleteMode && selectedOrders.size > 0 && (
                  <Button
                    variant="destructive"
                    onClick={handleBulkDelete}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected ({selectedOrders.size})
                  </Button>
                )}
                <Button
                  variant={isBulkDeleteMode ? "default" : "outline"}
                  onClick={() => {
                    setIsBulkDeleteMode(!isBulkDeleteMode);
                    setSelectedOrders(new Set());
                  }}
                  className={isBulkDeleteMode ? "bg-rose-600 hover:bg-rose-700" : ""}
                >
                  {isBulkDeleteMode ? (
                    <>
                      <X className="mr-2 h-4 w-4" />
                      Cancel
                    </>
                  ) : (
                    <>
                      <CheckSquare className="mr-2 h-4 w-4" />
                      Bulk Delete
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            {/* Search and Filter Bar */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by Order ID, User ID, Name, Email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="border-rose-300 text-rose-600 hover:bg-rose-50"
                >
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="ml-2 bg-rose-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                      {[
                        filterStatus !== 'all' && 1,
                        filterPaymentType !== 'all' && 1,
                        searchQuery && 1,
                        startDate && 1,
                        endDate && 1,
                        minAmount && 1,
                        maxAmount && 1,
                      ].filter(Boolean).length}
                    </span>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={exportToCSV}
                  className="border-emerald-300 text-emerald-600 hover:bg-emerald-50"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>

            {/* Advanced Filters Panel */}
            {showFilters && (
              <Card className="mb-6 border-rose-200 bg-gradient-to-br from-white to-rose-50/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-800">Advanced Filters</h3>
                    <div className="flex gap-2">
                      {hasActiveFilters && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearFilters}
                          className="text-xs text-gray-600 hover:text-rose-600"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Clear All
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowFilters(false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Status Filter */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Status</label>
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                      >
                        <option value="all">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Denied">Denied</option>
                      </select>
                    </div>

                    {/* Payment Type Filter */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Payment Type</label>
                      <select
                        value={filterPaymentType}
                        onChange={(e) => setFilterPaymentType(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                      >
                        <option value="all">All Types</option>
                        <option value="COD">COD</option>
                        <option value="ONLINE">ONLINE</option>
                        <option value="WHATSAPP">WHATSAPP</option>
                      </select>
                    </div>

                    {/* Start Date */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Start Date</label>
                      <Input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="border-gray-300 focus:ring-rose-500"
                      />
                    </div>

                    {/* End Date */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">End Date</label>
                      <Input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="border-gray-300 focus:ring-rose-500"
                      />
                    </div>

                    {/* Min Amount */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Min Amount (₹)</label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={minAmount}
                        onChange={(e) => setMinAmount(e.target.value)}
                        className="border-gray-300 focus:ring-rose-500"
                      />
                    </div>

                    {/* Max Amount */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Max Amount (₹)</label>
                      <Input
                        type="number"
                        placeholder="10000"
                        value={maxAmount}
                        onChange={(e) => setMaxAmount(e.target.value)}
                        className="border-gray-300 focus:ring-rose-500"
                      />
                    </div>

                    {/* Sort By */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Sort By</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                      >
                        <option value="date-desc">Newest First</option>
                        <option value="date-asc">Oldest First</option>
                        <option value="amount-desc">Highest Amount</option>
                        <option value="amount-asc">Lowest Amount</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Status Filters */}
            <div className="flex gap-2 mb-6 flex-wrap">
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('all')}
                className={filterStatus === 'all' ? 'bg-rose-600 hover:bg-rose-700' : ''}
              >
                All ({allOrders.length})
              </Button>
              <Button
                variant={filterStatus === 'Pending' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('Pending')}
                className={filterStatus === 'Pending' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
              >
                Pending ({allOrders.filter(o => o.status === 'Pending').length})
              </Button>
              <Button
                variant={filterStatus === 'Paid' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('Paid')}
                className={filterStatus === 'Paid' ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                Paid ({allOrders.filter(o => o.status === 'Paid').length})
              </Button>
              <Button
                variant={filterStatus === 'Accepted' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('Accepted')}
                className={filterStatus === 'Accepted' ? 'bg-blue-600 hover:bg-blue-700' : ''}
              >
                Accepted ({allOrders.filter(o => o.status === 'Accepted').length})
              </Button>
              <Button
                variant={filterStatus === 'Denied' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('Denied')}
                className={filterStatus === 'Denied' ? 'bg-red-600 hover:bg-red-700' : ''}
              >
                Denied ({allOrders.filter(o => o.status === 'Denied').length})
              </Button>
            </div>

            {/* Results Count */}
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing <span className="font-bold text-rose-600">{filteredOrders.length}</span> of{' '}
                <span className="font-bold">{allOrders.length}</span> orders
                {hasActiveFilters && <span className="ml-2 text-gray-500">(filtered)</span>}
              </p>
              {isBulkDeleteMode && selectedOrders.size > 0 && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkStatusUpdate('Accepted')}
                    className="border-green-300 text-green-600 hover:bg-green-50"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Accept Selected ({selectedOrders.size})
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkStatusUpdate('Denied')}
                    className="border-red-300 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Deny Selected ({selectedOrders.size})
                  </Button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No orders found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {isBulkDeleteMode && (
                  <div className="flex items-center justify-between p-3 bg-rose-50 border border-rose-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleAllSelection}
                        className="flex items-center gap-2"
                      >
                        {selectedOrders.size === filteredOrders.length ? (
                          <CheckSquare className="h-5 w-5 text-rose-600" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-400" />
                        )}
                        <span className="text-sm">
                          {selectedOrders.size === filteredOrders.length ? 'Deselect All' : 'Select All'}
                        </span>
                      </Button>
                      <span className="text-sm text-gray-600">
                        {selectedOrders.size} of {filteredOrders.length} selected
                      </span>
                    </div>
                  </div>
                )}
                {filteredOrders.map((order) => (
                  <Card key={order._id} className={`border-0 shadow-md hover:shadow-lg transition-shadow relative ${isBulkDeleteMode && selectedOrders.has(order._id) ? 'ring-2 ring-rose-500' : ''}`}>
                    {isBulkDeleteMode && (
                      <div className="absolute top-2 left-2 z-10">
                        <button
                          onClick={() => toggleOrderSelection(order._id)}
                          className="p-1 rounded-full bg-white shadow-md hover:bg-rose-50 transition-colors"
                        >
                          {selectedOrders.has(order._id) ? (
                            <CheckSquare className="h-5 w-5 text-rose-600" />
                          ) : (
                            <Square className="h-5 w-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                    )}
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between flex-wrap gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <ShoppingBag className="h-5 w-5 text-rose-600" />
                            <div>
                              <h3 className="font-semibold text-lg">Order #{order._id.slice(-8).toUpperCase()}</h3>
                              {(() => {
                                const user = getUserInfo(order.user_id);
                                return (
                                  <div className="text-sm text-gray-500">
                                    {user ? (
                                      <>
                                        <p>{user.name || 'Unknown User'}</p>
                                        <p className="text-xs">{user.email || 'N/A'}</p>
                                      </>
                                    ) : (
                                      <p>User ID: {order.user_id?.slice(-8)}</p>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getStatusColor(order.status)}`}>
                              {getStatusIcon(order.status)}
                              {order.status}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-gray-500">Total Items</p>
                              <p className="font-semibold">{order.total_items || 0}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Total Amount</p>
                              <p className="font-semibold text-rose-600">{formatPriceDisplay(order.total_amount || 0)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Payment Type</p>
                              <p className="font-semibold">{order.payment_type || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Date</p>
                              <p className="font-semibold text-sm">
                                {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
                              </p>
                            </div>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm text-gray-500 mb-2">Items:</p>
                            <div className="space-y-1">
                              {order.items?.slice(0, 3).map((item, idx) => (
                                <p key={idx} className="text-sm text-gray-700">
                                  {item.product_name} x{item.quantity} - {formatPriceDisplay(item.subtotal || 0)}
                                </p>
                              ))}
                              {order.items?.length > 3 && (
                                <p className="text-sm text-gray-500">+{order.items.length - 3} more items</p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(order._id)}
                            className="border-rose-300 text-rose-600 hover:bg-rose-50"
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Button>
                          {order.status === 'Pending' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateStatus(order._id, 'Accepted')}
                                className="border-green-300 text-green-600 hover:bg-green-50"
                              >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Accept
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateStatus(order._id, 'Denied')}
                                className="border-red-300 text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="mr-2 h-4 w-4" />
                                Deny
                              </Button>
                            </>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(order._id)}
                            className="border-red-300 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Details Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-semibold">{selectedOrder._id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">User Information</p>
                  {(() => {
                    const user = getUserInfo(selectedOrder.user_id);
                    return user ? (
                      <div>
                        <p className="font-semibold">{user.name || 'Unknown'}</p>
                        <p className="text-sm text-gray-600">{user.email || 'N/A'}</p>
                        <p className="text-xs text-gray-500">Mobile: {user.mob || 'N/A'}</p>
                        <p className="text-xs text-gray-500">ID: {selectedOrder.user_id}</p>
                      </div>
                    ) : (
                      <p className="font-semibold">{selectedOrder.user_id}</p>
                    );
                  })()}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border inline-flex items-center gap-1 ${getStatusColor(selectedOrder.status)}`}>
                    {getStatusIcon(selectedOrder.status)}
                    {selectedOrder.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Payment Type</p>
                  <p className="font-semibold">{selectedOrder.payment_type || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Items</p>
                  <p className="font-semibold">{selectedOrder.total_items || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="font-semibold text-rose-600">{formatPriceDisplay(selectedOrder.total_amount || 0)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Created At</p>
                  <p className="font-semibold text-sm">
                    {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Updated At</p>
                  <p className="font-semibold text-sm">
                    {selectedOrder.updated_at ? new Date(selectedOrder.updated_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">Order Items:</p>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold">{item.product_name}</p>
                          <p className="text-sm text-gray-500">Product ID: {item.product_id}</p>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatPriceDisplay(item.price || 0)}</p>
                          <p className="text-sm text-gray-600">Subtotal: {formatPriceDisplay(item.subtotal || 0)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedOrder.status === 'Pending' && (
                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    onClick={() => handleUpdateStatus(selectedOrder._id, 'Accepted')}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Accept Order
                  </Button>
                  <Button
                    onClick={() => handleUpdateStatus(selectedOrder._id, 'Denied')}
                    className="flex-1 bg-red-600 hover:bg-red-700"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Deny Order
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;

