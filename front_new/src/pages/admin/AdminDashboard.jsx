import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Loader2, Users, ShoppingBag, Package, MessageSquare, BarChart3, CheckCircle, XCircle, Clock, TrendingUp, Star, Coins, CreditCard, AlertTriangle, FileText, Download } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../config/api';
import { getProductById } from '../../services/productService';
import { API_BASE_URL } from '../../config/api';
import { formatPriceDisplay } from '../../utils/currency';
import { getAdminOrders } from '../../services/adminOrderService';
import { getAdminProducts } from '../../services/adminProductService';
import { getAdminUsers } from '../../services/adminUserService';
import { getAdminPayments } from '../../services/adminPaymentService';
import {
  calculateRevenue,
  calculateOrderAnalytics,
  getBestSellers,
  calculateProductMetrics,
  calculateUserAnalytics,
  calculatePaymentAnalytics,
  calculateRevenueTrends,
  calculateStockValue,
} from '../../utils/adminAnalytics';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

const AdminDashboard = () => {
  const { admin } = useAdminAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [popularProducts, setPopularProducts] = useState([]);
  const [loadingPopular, setLoadingPopular] = useState(true);
  
  // Enhanced analytics data
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setLoadingAnalytics(true);
      setError('');
      
      // Load all data in parallel
      const [statsRes, ordersRes, productsRes, usersRes, paymentsRes] = await Promise.allSettled([
        api.get(API_ENDPOINTS.ADMIN.ORDERS.STATS),
        getAdminOrders({ limit: 10000 }),
        getAdminProducts({ limit: 10000 }),
        getAdminUsers({ limit: 10000 }),
        getAdminPayments(),
      ]);

      // Set basic stats
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value);
      }

      // Set data for analytics
      const ordersData = ordersRes.status === 'fulfilled' ? (ordersRes.value.items || []) : [];
      const productsData = productsRes.status === 'fulfilled' ? (productsRes.value.items || []) : [];
      const usersData = usersRes.status === 'fulfilled' ? (usersRes.value.items || []) : [];
      const paymentsData = paymentsRes.status === 'fulfilled' ? (paymentsRes.value.items || []) : [];

      setOrders(ordersData);
      setProducts(productsData);
      setUsers(usersData);
      setPayments(paymentsData);

      // Calculate all analytics
      const revenueAnalytics = calculateRevenue(ordersData);
      const orderAnalytics = calculateOrderAnalytics(ordersData);
      const productMetrics = calculateProductMetrics(productsData, ordersData);
      const userAnalytics = calculateUserAnalytics(usersData, ordersData);
      const paymentAnalytics = calculatePaymentAnalytics(paymentsData);
      const revenueTrends = calculateRevenueTrends(ordersData);
      const stockValue = calculateStockValue(productsData);
      const bestSellers = getBestSellers(ordersData);

      setAnalytics({
        revenue: revenueAnalytics,
        orders: orderAnalytics,
        products: productMetrics,
        users: userAnalytics,
        payments: paymentAnalytics,
        trends: revenueTrends,
        stockValue,
        bestSellers: bestSellers.slice(0, 10),
      });

      setLoadingAnalytics(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPopularProducts();
  }, []);

  const loadPopularProducts = async () => {
    try {
      setLoadingPopular(true);
      let response;
      try {
        response = await api.get(`${API_ENDPOINTS.RECOMMEND.SUGGEST}?limit=10&type=popular`);
      } catch (err) {
        response = await api.get(`${API_ENDPOINTS.RECOMMEND.SUGGEST}?limit=10`);
      }
      
      let recommendations = [];
      if (response.recommendations && Array.isArray(response.recommendations)) {
        recommendations = response.recommendations;
      } else if (response.popular && Array.isArray(response.popular)) {
        recommendations = response.popular;
      } else if (Array.isArray(response)) {
        recommendations = response;
      }
      
      if (recommendations.length === 0) {
        setPopularProducts([]);
        return;
      }
      
      const productsWithDetails = await Promise.all(
        recommendations.map(async (rec) => {
          try {
            const productId = rec.product_id || rec._id;
            if (!productId) return null;
            const product = await getProductById(productId);
            if (!product) return null;
            const interactionCount = rec.score || rec.count || 0;
            return {
              ...product,
              interactionCount: Number(interactionCount),
            };
          } catch (error) {
            return null;
          }
        })
      );

      const validProducts = productsWithDetails.filter(p => p !== null && p._id);
      setPopularProducts(validProducts);
    } catch (err) {
      console.error('Error loading popular products:', err);
      setPopularProducts([]);
    } finally {
      setLoadingPopular(false);
    }
  };

  const getOrderStatusPercentage = (status) => {
    if (!stats || !stats.total_orders) return 0;
    const statusMap = {
      'Pending': stats.pending_orders || 0,
      'Accepted': stats.accepted_orders || 0,
      'Denied': stats.denied_orders || 0,
    };
    return ((statusMap[status] / stats.total_orders) * 100).toFixed(1);
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${API_BASE_URL}${imageUrl}`;
  };

  // Chart data preparation
  const paymentTypeChartData = analytics?.orders.byPaymentType ? 
    Object.entries(analytics.orders.byPaymentType).map(([name, value]) => ({ name, value })) : [];

  const orderStatusChartData = analytics?.orders.byStatus ?
    Object.entries(analytics.orders.byStatus).map(([name, value]) => ({ name, value })) : [];

  const revenueByPaymentTypeData = analytics?.revenue.byPaymentType ?
    Object.entries(analytics.revenue.byPaymentType).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) })) : [];

  const categoryChartData = analytics?.products.byCategory ?
    Object.entries(analytics.products.byCategory).map(([name, value]) => ({ name, value })) : [];

  const COLORS = ['#f43f5e', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444'];

  // Export functions
  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.total_users || 0,
      icon: Users,
      color: 'from-blue-400 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100',
    },
    {
      title: 'Total Orders',
      value: stats?.total_orders || 0,
      icon: ShoppingBag,
      color: 'from-amber-400 to-amber-600',
      bgColor: 'from-amber-50 to-amber-100',
    },
    {
      title: 'Total Products',
      value: stats?.total_products || 0,
      icon: Package,
      color: 'from-green-400 to-green-600',
      bgColor: 'from-green-50 to-green-100',
    },
    {
      title: 'Pending Orders',
      value: stats?.pending_orders || 0,
      icon: Clock,
      color: 'from-yellow-400 to-yellow-600',
      bgColor: 'from-yellow-50 to-yellow-100',
    },
    {
      title: 'Accepted Orders',
      value: stats?.accepted_orders || 0,
      icon: CheckCircle,
      color: 'from-green-400 to-green-600',
      bgColor: 'from-green-50 to-green-100',
    },
    {
      title: 'Denied Orders',
      value: stats?.denied_orders || 0,
      icon: XCircle,
      color: 'from-red-400 to-red-600',
      bgColor: 'from-red-50 to-red-100',
    },
    {
      title: 'Total Messages',
      value: stats?.total_messages || 0,
      icon: MessageSquare,
      color: 'from-purple-400 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-8">
            <h1 className="text-4xl font-serif text-rose-700 mb-2">
              Welcome, {admin?.user || admin?.username || 'Admin'}! 👋
            </h1>
            <p className="text-rose-600">Comprehensive analytics and insights</p>
          </CardContent>
        </Card>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
          </div>
        ) : (
          <>
            {/* Basic Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card
                    key={stat.title}
                    className={`bg-gradient-to-br ${stat.bgColor} border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-600 text-sm font-medium mb-2">{stat.title}</p>
                          <p className={`text-4xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                            {stat.value}
                          </p>
                        </div>
                        <div className={`p-4 rounded-full bg-gradient-to-br ${stat.color} bg-opacity-20`}>
                          <Icon className={`h-8 w-8 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} style={{ color: 'currentColor' }} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Revenue Analytics Section */}
            {analytics && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Coins className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Revenue Analytics</h2>
                    </div>
                    <button
                      onClick={() => exportToCSV(analytics.trends.monthly.map(t => ({
                        Month: t.date,
                        Revenue: t.revenue,
                        Orders: t.orders,
                      })), 'revenue-report.csv')}
                      className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      Export
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                        <p className="text-2xl font-bold text-emerald-600">
                          {formatPriceDisplay(analytics.revenue.total)}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Average Order Value</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {formatPriceDisplay(analytics.revenue.averageOrderValue)}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Accepted Revenue</p>
                        <p className="text-2xl font-bold text-amber-600">
                          {formatPriceDisplay(analytics.revenue.acceptedRevenue)}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Denied Revenue</p>
                        <p className="text-2xl font-bold text-red-600">
                          {formatPriceDisplay(analytics.revenue.deniedRevenue)}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Revenue Trend Chart */}
                  {analytics.trends.monthly.length > 0 && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-800">Monthly Revenue Trend</h3>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <FileText className="h-4 w-4" />
                          <span>Revenue (₹) vs Orders (Count)</span>
                        </div>
                      </div>
                      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs text-blue-700">
                          <strong>Note:</strong> Revenue values are in ₹ (rupees) and represent total sales amount. Order count is the number of transactions. Revenue is typically much higher because each order contains multiple items.
                        </p>
                      </div>
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={analytics.trends.monthly.slice(-12)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="date" stroke="#6b7280" />
                          <YAxis 
                            yAxisId="revenue"
                            stroke="#6b7280" 
                            label={{ value: 'Revenue (₹)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }}
                          />
                          <YAxis 
                            yAxisId="orders"
                            orientation="right"
                            stroke="#6b7280"
                            label={{ value: 'Orders', angle: 90, position: 'insideRight', style: { textAnchor: 'middle' } }}
                          />
                          <Tooltip 
                            content={({ active, payload, label }) => {
                              if (!active || !payload || !payload.length) return null;
                              
                              return (
                                <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
                                  <p className="font-semibold text-gray-800 mb-2">{`Period: ${label}`}</p>
                                  {payload.map((entry, index) => {
                                    const dataKey = entry.dataKey || entry.name?.toLowerCase() || '';
                                    let label = '';
                                    let formattedValue = '';
                                    
                                    if (dataKey === 'revenue' || (typeof entry.name === 'string' && entry.name.toLowerCase().includes('revenue'))) {
                                      label = 'Revenue (₹)';
                                      formattedValue = formatPriceDisplay(entry.value);
                                    } else if (dataKey === 'orders' || (typeof entry.name === 'string' && entry.name.toLowerCase().includes('orders'))) {
                                      label = 'Orders (Count)';
                                      formattedValue = entry.value;
                                    } else {
                                      // Fallback: check value range
                                      if (entry.value > 100) {
                                        label = 'Revenue (₹)';
                                        formattedValue = formatPriceDisplay(entry.value);
                                      } else {
                                        label = 'Orders (Count)';
                                        formattedValue = entry.value;
                                      }
                                    }
                                    
                                    return (
                                      <div key={index} className="flex items-center gap-2 mb-1">
                                        <div 
                                          className="w-3 h-3 rounded-full" 
                                          style={{ backgroundColor: entry.color || '#8884d8' }}
                                        ></div>
                                        <span className="text-sm text-gray-700">
                                          <strong>{label}:</strong> {formattedValue}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            }}
                          />
                          <Legend />
                          <Area 
                            yAxisId="revenue"
                            type="monotone" 
                            dataKey="revenue" 
                            stroke="#f43f5e" 
                            fill="#f43f5e" 
                            fillOpacity={0.3} 
                            name="Revenue (₹)" 
                          />
                          <Area 
                            yAxisId="orders"
                            type="monotone" 
                            dataKey="orders" 
                            stroke="#ec4899" 
                            fill="#ec4899" 
                            fillOpacity={0.3} 
                            name="Orders (Count)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Revenue by Payment Type */}
                  {revenueByPaymentTypeData.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue by Payment Type</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={revenueByPaymentTypeData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="name" stroke="#6b7280" />
                          <YAxis stroke="#6b7280" />
                          <Tooltip 
                            formatter={(value) => formatPriceDisplay(value)}
                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                          />
                          <Bar dataKey="value" fill="#f43f5e" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Order Analytics Section */}
            {analytics && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <BarChart3 className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Order Analytics</h2>
                    </div>
                    
                    <div className="space-y-4 mb-6">
                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                        <span className="text-sm font-medium text-gray-700">Conversion Rate</span>
                        <span className="text-xl font-bold text-blue-600">{analytics.orders.conversionRate.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                        <span className="text-sm font-medium text-gray-700">Avg Items per Order</span>
                        <span className="text-xl font-bold text-emerald-600">{analytics.orders.averageItemsPerOrder.toFixed(1)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg">
                        <span className="text-sm font-medium text-gray-700">Total Items Sold</span>
                        <span className="text-xl font-bold text-amber-600">{analytics.orders.totalItems}</span>
                      </div>
                    </div>

                    {/* Order Status Breakdown */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-700">Pending</span>
                          <span className="text-sm font-bold text-yellow-600">
                            {stats?.pending_orders || 0} ({getOrderStatusPercentage('Pending')}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-4 rounded-full transition-all duration-1000"
                            style={{ width: `${getOrderStatusPercentage('Pending')}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-700">Accepted</span>
                          <span className="text-sm font-bold text-green-600">
                            {stats?.accepted_orders || 0} ({getOrderStatusPercentage('Accepted')}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all duration-1000"
                            style={{ width: `${getOrderStatusPercentage('Accepted')}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-700">Denied</span>
                          <span className="text-sm font-bold text-red-600">
                            {stats?.denied_orders || 0} ({getOrderStatusPercentage('Denied')}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-red-400 to-red-600 h-4 rounded-full transition-all duration-1000"
                            style={{ width: `${getOrderStatusPercentage('Denied')}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Orders by Payment Type Chart */}
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <CreditCard className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Orders by Payment Type</h2>
                    </div>
                    
                    {paymentTypeChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={paymentTypeChartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {paymentTypeChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-64 text-gray-500">
                        No payment data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Product Performance Section */}
            {analytics && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Package className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Product Performance</h2>
                    </div>
                    <div className="flex gap-2">
                      {analytics.products.lowStock.length > 0 && (
                        <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full">
                          <AlertTriangle className="h-4 w-4" />
                          <span className="text-sm font-semibold">{analytics.products.lowStock.length} Low Stock</span>
                        </div>
                      )}
                      {analytics.products.outOfStock.length > 0 && (
                        <div className="flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full">
                          <AlertTriangle className="h-4 w-4" />
                          <span className="text-sm font-semibold">{analytics.products.outOfStock.length} Out of Stock</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Total Products</p>
                        <p className="text-2xl font-bold text-purple-600">{analytics.products.total}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Stock Value</p>
                        <p className="text-2xl font-bold text-amber-600">
                          {formatPriceDisplay(analytics.stockValue)}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Best Sellers</p>
                        <p className="text-2xl font-bold text-emerald-600">{analytics.bestSellers.length}</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Best Sellers Table */}
                  {analytics.bestSellers.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Selling Products</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gradient-to-r from-rose-50 to-pink-50">
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Product</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Quantity Sold</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Revenue</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Orders</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analytics.bestSellers.map((product, index) => (
                              <tr key={product.product_id} className="border-b border-rose-100 hover:bg-rose-50 transition-colors">
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-rose-600">#{index + 1}</span>
                                    <span className="text-gray-800">{product.product_name}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-gray-700">{product.quantity}</td>
                                <td className="px-4 py-3 text-emerald-600 font-semibold">
                                  {formatPriceDisplay(product.revenue)}
                                </td>
                                <td className="px-4 py-3 text-gray-700">{product.orderCount}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Products by Category */}
                  {categoryChartData.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Products by Category</h3>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={categoryChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="name" stroke="#6b7280" />
                          <YAxis stroke="#6b7280" />
                          <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                          <Bar dataKey="value" fill="#ec4899" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Customer Analytics Section */}
            {analytics && analytics.users.topCustomers.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Users className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Customer Analytics</h2>
                    </div>
                    <button
                      onClick={() => exportToCSV(analytics.users.topCustomers.map(c => ({
                        Name: c.userName,
                        Email: c.userEmail,
                        'Total Orders': c.orderCount,
                        'Total Revenue': c.totalRevenue,
                      })), 'top-customers.csv')}
                      className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      Export
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Total Customers</p>
                        <p className="text-2xl font-bold text-blue-600">{analytics.users.total}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Active Customers (30d)</p>
                        <p className="text-2xl font-bold text-emerald-600">{analytics.users.activeUsers}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Avg Lifetime Value</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {formatPriceDisplay(analytics.users.averageLifetimeValue)}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Top Customers Table */}
                      <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Customers</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-gradient-to-r from-rose-50 to-pink-50">
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Rank</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Customer</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Orders</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Total Revenue</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analytics.users.topCustomers.slice(0, 10).map((customer, index) => (
                            <tr key={customer.userId} className="border-b border-rose-100 hover:bg-rose-50 transition-colors">
                              <td className="px-4 py-3">
                                <span className="font-semibold text-rose-600">#{index + 1}</span>
                              </td>
                              <td className="px-4 py-3 text-gray-800">{customer.userName}</td>
                              <td className="px-4 py-3 text-gray-600 text-sm">{customer.userEmail}</td>
                              <td className="px-4 py-3 text-gray-700">{customer.orderCount}</td>
                              <td className="px-4 py-3 text-emerald-600 font-semibold">
                                {formatPriceDisplay(customer.totalRevenue)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Payment Analytics Section */}
            {analytics && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <CreditCard className="h-6 w-6 text-rose-600" />
                    <h2 className="text-2xl font-serif text-gray-800">Payment Analytics</h2>
                        </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Success Rate</p>
                        <p className="text-2xl font-bold text-green-600">
                          {analytics.payments.finalStateCount > 0 ? analytics.payments.successRate.toFixed(1) : 0}%
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {analytics.payments.finalStateCount > 0 
                            ? `Based on ${analytics.payments.finalStateCount} final payments`
                            : 'No final payments'}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-green-50 to-teal-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Succeeded</p>
                        <p className="text-2xl font-bold text-green-600">{analytics.payments.succeededCount}</p>
                        <p className="text-xs text-gray-500 mt-1">Completed payments</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Failed</p>
                        <p className="text-2xl font-bold text-red-600">{analytics.payments.failedCount}</p>
                        <p className="text-xs text-gray-500 mt-1">Failed payments</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Pending</p>
                        <p className="text-2xl font-bold text-amber-600">{analytics.payments.pendingCount || 0}</p>
                        <p className="text-xs text-gray-500 mt-1">Awaiting completion</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-gray-50 to-slate-50 border-0">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600 mb-1">Total</p>
                        <p className="text-2xl font-bold text-gray-600">{analytics.payments.total}</p>
                        <p className="text-xs text-gray-500 mt-1">All payments</p>
                      </CardContent>
                    </Card>
                        </div>

                  {/* Failed Payments */}
                  {analytics.payments.failedPayments.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Failed Payments</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gradient-to-r from-red-50 to-pink-50">
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Payment ID</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Method</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analytics.payments.failedPayments.slice(0, 5).map((payment) => (
                              <tr key={payment._id} className="border-b border-red-100 hover:bg-red-50 transition-colors">
                                <td className="px-4 py-3 text-gray-800 text-sm">{payment._id?.slice(-8)}</td>
                                <td className="px-4 py-3 text-gray-700">{payment.method || 'N/A'}</td>
                                <td className="px-4 py-3 text-gray-700">
                                  {formatPriceDisplay(payment.amount || 0)}
                                </td>
                                <td className="px-4 py-3 text-gray-600 text-sm">
                                  {payment.created_at ? new Date(payment.created_at).toLocaleDateString() : 'N/A'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  </CardContent>
                </Card>
            )}

            {/* Popular Products Section */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-gradient-to-br from-rose-100 to-pink-100">
                      <Star className="h-6 w-6 text-rose-600 animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-serif text-gray-800">Most Popular Products</h2>
                      <span className="text-sm text-gray-500">Based on user interactions • Updated in real-time</span>
                    </div>
                  </div>
                  {popularProducts.length > 0 && (
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-50 to-pink-50 rounded-full">
                      <TrendingUp className="h-4 w-4 text-amber-600" />
                      <span className="text-sm font-semibold text-amber-600">
                        {popularProducts.reduce((sum, p) => sum + (p.interactionCount || 0), 0)} Total Interactions
                      </span>
                    </div>
                  )}
                </div>
                
                {loadingPopular ? (
                  <div className="flex justify-center items-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-rose-600" />
                  </div>
                ) : popularProducts.length === 0 ? (
                  <div className="text-center py-12 bg-gradient-to-br from-rose-50 to-pink-50 rounded-lg border-2 border-dashed border-rose-200">
                    <Star className="h-16 w-16 text-rose-200 mx-auto mb-4" />
                    <p className="text-gray-700 font-medium mb-2">No Popular Products Yet</p>
                    <p className="text-sm text-gray-500 mb-4">
                      Popular products will appear here once users start interacting with products.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {popularProducts.map((product, index) => {
                      const maxInteractions = popularProducts[0]?.interactionCount || 1;
                      const interactionPercentage = ((product.interactionCount || 0) / maxInteractions) * 100;
                      const isTopThree = index < 3;
                      const rankColors = [
                        'from-yellow-400 via-amber-400 to-yellow-500',
                        'from-gray-300 via-gray-400 to-gray-500',
                        'from-amber-600 via-orange-500 to-amber-700',
                      ];
                      
                      return (
                        <div
                          key={product._id}
                          className="group relative flex items-center gap-4 p-5 bg-gradient-to-r from-white via-rose-50/50 to-white rounded-xl border border-rose-100 hover:border-rose-300 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer overflow-hidden"
                        >
                          <div className="flex-shrink-0 relative z-10">
                            {isTopThree ? (
                              <div className={`relative h-16 w-16 rounded-xl bg-gradient-to-br ${rankColors[index]} shadow-lg flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}>
                                <span className="text-white font-bold text-lg drop-shadow-lg">#{index + 1}</span>
                                {index === 0 && (
                                  <Star className="absolute -top-1 -right-1 h-4 w-4 text-yellow-300 animate-pulse" fill="currentColor" />
                                )}
                              </div>
                            ) : (
                              <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-rose-200 to-pink-200 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                                <span className="text-rose-700 font-bold text-lg">#{index + 1}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex-shrink-0 relative z-10">
                            <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-rose-100 to-pink-100 flex items-center justify-center overflow-hidden shadow-md group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                              {product.images && product.images[0]?.url ? (
                                <img
                                  src={getImageUrl(product.images[0].url)}
                                  alt={product.name}
                                  className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-500"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <Package className="h-10 w-10 text-rose-300" />
                              )}
                            </div>
                          </div>

                          <div className="flex-1 min-w-0 relative z-10">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h3 className="font-bold text-lg text-gray-800 group-hover:text-rose-600 transition-colors truncate">
                                {product.name}
                              </h3>
                              {isTopThree && (
                                <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-200 to-pink-200 text-amber-800 text-xs font-semibold">
                                  {index === 0 ? '🔥 HOT' : index === 1 ? '⭐ POPULAR' : '✨ TRENDING'}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3 flex-wrap">
                              <span className="font-bold text-rose-600 text-base">{formatPriceDisplay(product.price || 0)}</span>
                              <span className="px-2 py-1 rounded-md bg-gray-100 text-gray-700 capitalize font-medium">
                                {product.category}
                              </span>
                            </div>
                            
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>Popularity Score</span>
                                <span className="font-semibold text-amber-600">{interactionPercentage.toFixed(0)}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden shadow-inner relative">
                                <div 
                                  className={`h-full rounded-full relative overflow-hidden transition-all duration-1000 ease-out ${
                                    index === 0 ? 'bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500' :
                                    index === 1 ? 'bg-gradient-to-r from-gray-300 via-gray-400 to-gray-500' :
                                    index === 2 ? 'bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700' :
                                    'bg-gradient-to-r from-rose-400 via-pink-400 to-rose-500'
                                  }`}
                                  style={{ width: `${interactionPercentage}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>

                          <div className="flex-shrink-0 text-right relative z-10">
                            <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-pink-50 border border-amber-200 group-hover:from-amber-100 group-hover:to-pink-100 transition-all duration-300">
                              <div className="flex items-center gap-2 justify-end mb-1">
                                <TrendingUp className={`h-5 w-5 text-amber-600 ${isTopThree ? 'animate-pulse' : ''}`} />
                                <span className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                                  {product.interactionCount || 0}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 font-medium">interactions</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
