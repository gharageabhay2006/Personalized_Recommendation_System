import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Loader2, Users, Activity, Clock, TrendingUp, LogIn, UserCheck, UserX, Search, Calendar, Download, Package, Eye } from 'lucide-react';
import { getAdminUsers } from '../../services/adminUserService';
import { getAdminOrders } from '../../services/adminOrderService';
import { getProductById } from '../../services/productService';
import { formatPriceDisplay } from '../../utils/currency';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { API_BASE_URL } from '../../config/api';

// Component for User Top Products Modal
const UserTopProductsModal = ({ userId, userName, userEmail, orders, onLoad, loading, products, getImage }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    if (dialogOpen) {
      // Reset when userId changes or dialog opens
      if (userId !== currentUserId) {
        setCurrentUserId(userId);
        setHasLoaded(false);
      }
      
      if (!hasLoaded && userId) {
        setHasLoaded(true);
        onLoad(userId);
      }
    } else {
      // Reset when dialog closes
      setHasLoaded(false);
      setCurrentUserId(null);
    }
  }, [dialogOpen, userId, hasLoaded, onLoad, currentUserId]);

  const handleClose = () => {
    setDialogOpen(false);
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300"
        >
          <Eye className="h-4 w-4 mr-1" />
          View Top 5
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="max-w-5xl w-[95vw] sm:w-[90vw] max-h-[90vh] overflow-y-auto px-4 sm:px-6"
        onClose={handleClose}
      >
        <DialogHeader>
          <DialogTitle className="text-xl sm:text-2xl font-serif text-rose-700">
            Top 5 Most Interacted Products
          </DialogTitle>
          <p className="text-xs sm:text-sm text-gray-600 mt-2 break-words">
            {userName} ({userEmail})
          </p>
        </DialogHeader>
        <div className="mt-4 sm:mt-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No product interaction data available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product, index) => {
                const imageUrl = getImage(product);
                return (
                  <Card key={product.product_id || index} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={product.product_name}
                            className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Package className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 w-full min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="text-xs font-bold text-rose-600 bg-rose-100 px-2 py-1 rounded flex-shrink-0">
                              #{index + 1}
                            </span>
                            <h4 className="font-semibold text-gray-800 text-sm sm:text-base break-words">
                              {product.product_name}
                            </h4>
                          </div>
                          <div className="mt-2">
                            <span className="font-bold text-emerald-600 text-base sm:text-lg">
                              {formatPriceDisplay(product.price || product.total_revenue)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const AdminUserActivity = () => {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, active, inactive
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activityData, setActivityData] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userTopProducts, setUserTopProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (users.length > 0 && orders.length > 0) {
      calculateActivity();
    }
  }, [users, orders, filterStatus, startDate, endDate, searchQuery]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [usersRes, ordersRes] = await Promise.allSettled([
        getAdminUsers({ limit: 10000 }),
        getAdminOrders({ limit: 10000 }),
      ]);

      const usersData = usersRes.status === 'fulfilled' ? (usersRes.value.items || []) : [];
      const ordersData = ordersRes.status === 'fulfilled' ? (ordersRes.value.items || []) : [];

      setUsers(usersData);
      setOrders(ordersData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message || 'Failed to load user activity data');
    } finally {
      setLoading(false);
    }
  };

  const calculateActivity = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const activity = users.map(user => {
      const userOrders = orders.filter(o => o.user_id === user._id);
      const acceptedOrders = userOrders.filter(o => o.status === 'Accepted');
      
      // Get order dates
      const orderDates = userOrders
        .map(o => new Date(o.created_at))
        .sort((a, b) => b - a);
      
      const lastOrderDate = orderDates.length > 0 ? orderDates[0] : null;
      const firstOrderDate = orderDates.length > 0 ? orderDates[orderDates.length - 1] : null;
      
      // Activity status
      const isActive = lastOrderDate && lastOrderDate >= thirtyDaysAgo;
      const isRecentlyActive = lastOrderDate && lastOrderDate >= sevenDaysAgo;
      
      // Days calculations
      const daysSinceLastOrder = lastOrderDate 
        ? Math.floor((new Date() - lastOrderDate) / (1000 * 60 * 60 * 24))
        : null;
      const daysSinceRegistration = user.created_at 
        ? Math.floor((new Date() - new Date(user.created_at)) / (1000 * 60 * 60 * 24))
        : 0;
      
      // Registration date info
      const registrationDate = user.created_at ? new Date(user.created_at) : null;
      const lastUpdated = user.updated_at ? new Date(user.updated_at) : null;
      
      // Activity level
      let activityLevel = 'Inactive';
      if (isRecentlyActive) {
        activityLevel = 'Very Active';
      } else if (isActive) {
        activityLevel = 'Active';
      } else if (userOrders.length > 0) {
        activityLevel = 'Inactive';
      } else {
        activityLevel = 'Never Ordered';
      }

      return {
        userId: user._id,
        userName: user.name || 'Unknown',
        userEmail: user.email || '',
        userMob: user.mob || '',
        registrationDate,
        lastUpdated,
        lastOrderDate,
        firstOrderDate,
        totalOrders: userOrders.length,
        acceptedOrders: acceptedOrders.length,
        totalRevenue: acceptedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
        isActive,
        isRecentlyActive,
        activityLevel,
        daysSinceLastOrder,
        daysSinceRegistration,
        orderFrequency: userOrders.length > 0 && daysSinceRegistration > 0 
          ? (userOrders.length / daysSinceRegistration) * 30 // orders per month
          : 0,
      };
    });

    // Apply filters
    let filtered = activity;

    // Status filter
    if (filterStatus === 'active') {
      filtered = filtered.filter(a => a.isActive);
    } else if (filterStatus === 'inactive') {
      filtered = filtered.filter(a => !a.isActive && a.totalOrders > 0);
    } else if (filterStatus === 'never') {
      filtered = filtered.filter(a => a.totalOrders === 0);
    }

    // Date filter
    if (startDate && endDate) {
      const start = startOfDay(new Date(startDate));
      const end = endOfDay(new Date(endDate));
      filtered = filtered.filter(a => {
        if (filterStatus === 'active' || filterStatus === 'inactive') {
          return a.lastOrderDate && a.lastOrderDate >= start && a.lastOrderDate <= end;
        }
        return a.registrationDate && a.registrationDate >= start && a.registrationDate <= end;
      });
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(a => 
        a.userName.toLowerCase().includes(query) ||
        a.userEmail.toLowerCase().includes(query) ||
        a.userMob.includes(query)
      );
    }

    // Sort by activity
    filtered.sort((a, b) => {
      if (a.isRecentlyActive && !b.isRecentlyActive) return -1;
      if (!a.isRecentlyActive && b.isRecentlyActive) return 1;
      if (a.isActive && !b.isActive) return -1;
      if (!a.isActive && b.isActive) return 1;
      if (a.lastOrderDate && b.lastOrderDate) {
        return b.lastOrderDate - a.lastOrderDate;
      }
      if (a.lastOrderDate) return -1;
      if (b.lastOrderDate) return 1;
      return b.daysSinceRegistration - a.daysSinceRegistration;
    });

    setActivityData(filtered);
  };

  const exportToCSV = () => {
    if (activityData.length === 0) return;
    
    const csvData = activityData.map(a => ({
      'Name': a.userName,
      'Email': a.userEmail,
      'Mobile': a.userMob,
      'Registration Date': a.registrationDate ? format(a.registrationDate, 'yyyy-MM-dd') : 'N/A',
      'Last Order': a.lastOrderDate ? format(a.lastOrderDate, 'yyyy-MM-dd') : 'Never',
      'Days Since Last Order': a.daysSinceLastOrder !== null ? a.daysSinceLastOrder : 'N/A',
      'Activity Status': a.activityLevel,
      'Total Orders': a.totalOrders,
      'Total Revenue': a.totalRevenue,
      'Orders per Month': a.orderFrequency.toFixed(2),
    }));

    const headers = Object.keys(csvData[0]);
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `user-activity-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getActivityColor = (level) => {
    switch (level) {
      case 'Very Active':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'Active':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'Inactive':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'Never Ordered':
        return 'bg-gray-100 text-gray-700 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  // Calculate top 5 most interacted/purchased products for a user
  const calculateUserTopProducts = (userId) => {
    const userOrders = orders.filter(o => o.user_id === userId);
    
    // Aggregate products from all orders
    const productStats = {};
    
    userOrders.forEach(order => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach(item => {
          const productId = item.product_id;
          if (productId) {
            if (!productStats[productId]) {
              productStats[productId] = {
                product_id: productId,
                product_name: item.product_name || 'Unknown Product',
                total_quantity: 0,
                total_revenue: 0,
                order_count: 0,
              };
            }
            productStats[productId].total_quantity += item.quantity || 0;
            productStats[productId].total_revenue += item.subtotal || 0;
            productStats[productId].order_count += 1;
          }
        });
      }
    });

    // Sort by quantity (most purchased) and take top 5
    const topProducts = Object.values(productStats)
      .sort((a, b) => b.total_quantity - a.total_quantity)
      .slice(0, 5);

    return topProducts;
  };

  // Load product details for top products
  const loadUserTopProducts = async (userId) => {
    setSelectedUserId(userId);
    setLoadingProducts(true);
    setUserTopProducts([]);
    
    try {
      const topProducts = calculateUserTopProducts(userId);
      
      if (topProducts.length === 0) {
        setLoadingProducts(false);
        return;
      }

      // Fetch full product details for each product
      const productsWithDetails = await Promise.all(
        topProducts.map(async (product) => {
          try {
            const productDetails = await getProductById(product.product_id);
            return {
              ...product,
              ...productDetails,
            };
          } catch (err) {
            console.error(`Failed to load product ${product.product_id}:`, err);
            return {
              ...product,
              images: [],
              price: 0,
              category: '',
            };
          }
        })
      );

      setUserTopProducts(productsWithDetails);
    } catch (err) {
      console.error('Error loading user top products:', err);
      setError('Failed to load user product data');
    } finally {
      setLoadingProducts(false);
    }
  };

  const getUserProductImage = (product) => {
    if (!product || !product.images || product.images.length === 0) {
      return null;
    }
    const primaryImage = product.images.find(img => img.is_primary);
    const firstImage = product.images[0];
    const imageToUse = primaryImage || firstImage;
    if (imageToUse.url) {
      if (imageToUse.url.startsWith('http://') || imageToUse.url.startsWith('https://')) {
        return imageToUse.url;
      }
      return `${API_BASE_URL}${imageToUse.url.startsWith('/') ? '' : '/'}${imageToUse.url}`;
    }
    return null;
  };

  const stats = {
    total: users.length,
    active: activityData.filter(a => a.isActive).length,
    inactive: activityData.filter(a => !a.isActive && a.totalOrders > 0).length,
    neverOrdered: activityData.filter(a => a.totalOrders === 0).length,
    recentlyActive: activityData.filter(a => a.isRecentlyActive).length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-serif text-rose-700 mb-2">User Activity & Login Tracking</h1>
                <p className="text-rose-600">Track user activity, registration dates, and order patterns</p>
              </div>
              <Button
                onClick={exportToCSV}
                className="bg-rose-600 hover:bg-rose-700"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-2">Total Users</p>
                  <p className="text-4xl font-bold text-blue-600">{stats.total}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-2">Active (30d)</p>
                  <p className="text-4xl font-bold text-green-600">{stats.active}</p>
                </div>
                <UserCheck className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-2">Inactive</p>
                  <p className="text-4xl font-bold text-amber-600">{stats.inactive}</p>
                </div>
                <UserX className="h-8 w-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-2">Never Ordered</p>
                  <p className="text-4xl font-bold text-purple-600">{stats.neverOrdered}</p>
                </div>
                <LogIn className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-2">Recent (7d)</p>
                  <p className="text-4xl font-bold text-emerald-600">{stats.recentlyActive}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, email, mobile..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
              >
                <option value="all">All Users</option>
                <option value="active">Active (30d)</option>
                <option value="inactive">Inactive</option>
                <option value="never">Never Ordered</option>
              </select>
              <Input
                type="date"
                placeholder="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border-gray-300 focus:ring-rose-500"
              />
              <Input
                type="date"
                placeholder="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border-gray-300 focus:ring-rose-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Activity Table */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
          </div>
        ) : activityData.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No user activity data found</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-serif text-gray-800">User Activity Details</h2>
                <p className="text-sm text-gray-600">
                  Showing <span className="font-bold text-rose-600">{activityData.length}</span> users
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-rose-50 to-pink-50">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">User</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Registration</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Last Order</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Orders</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Revenue</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Frequency</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Top Products</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activityData.map((activity) => (
                      <tr key={activity.userId} className="border-b border-rose-100 hover:bg-rose-50 transition-colors">
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-semibold text-gray-800">{activity.userName}</p>
                            <p className="text-xs text-gray-500">{activity.userEmail}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm text-gray-800">
                              {activity.registrationDate ? format(activity.registrationDate, 'MMM dd, yyyy') : 'N/A'}
                            </p>
                            <p className="text-xs text-gray-500">{activity.daysSinceRegistration} days ago</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm text-gray-800">
                              {activity.lastOrderDate ? format(activity.lastOrderDate, 'MMM dd, yyyy') : 'Never'}
                            </p>
                            {activity.daysSinceLastOrder !== null && (
                              <p className="text-xs text-gray-500">{activity.daysSinceLastOrder} days ago</p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-md text-xs font-semibold border ${getActivityColor(activity.activityLevel)}`}>
                            {activity.activityLevel}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{activity.totalOrders}</p>
                            <p className="text-xs text-gray-500">{activity.acceptedOrders} accepted</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-semibold text-emerald-600">
                            {formatPriceDisplay(activity.totalRevenue)}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-gray-700">
                            {activity.orderFrequency > 0 ? `${activity.orderFrequency.toFixed(1)}/month` : '-'}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {activity.totalOrders > 0 ? (
                            <UserTopProductsModal
                              userId={activity.userId}
                              userName={activity.userName}
                              userEmail={activity.userEmail}
                              orders={orders}
                              onLoad={loadUserTopProducts}
                              loading={loadingProducts}
                              products={userTopProducts}
                              getImage={getUserProductImage}
                            />
                          ) : (
                            <span className="text-xs text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Clock className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">About User Activity Tracking</h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <p><strong>Registration Date:</strong> When the user created their account.</p>
                  <p><strong>Last Order Date:</strong> Most recent order placement date (used to determine activity status).</p>
                  <p><strong>Activity Status:</strong></p>
                  <ul className="list-disc list-inside ml-4 space-y-1">
                    <li><strong>Very Active:</strong> Placed order in last 7 days</li>
                    <li><strong>Active:</strong> Placed order in last 30 days</li>
                    <li><strong>Inactive:</strong> Has orders but none in last 30 days</li>
                    <li><strong>Never Ordered:</strong> Registered but never placed an order</li>
                  </ul>
                  <p className="mt-2 text-xs text-gray-600">
                    <strong>Note:</strong> Activity is determined by order placement, as explicit login tracking is not available. Registration date serves as the account creation timestamp.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminUserActivity;

