import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Loader2, TrendingUp, Calendar, Download, FileText, Coins, ShoppingBag } from 'lucide-react';
import { getAdminOrders } from '../../services/adminOrderService';
import { formatPriceDisplay } from '../../utils/currency';
import {
  calculateRevenue,
  calculateRevenueTrends,
  filterOrdersByDateRange,
} from '../../utils/adminAnalytics';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays, subMonths, startOfMonth, endOfMonth } from 'date-fns';

const AdminFinancialReports = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revenueAnalytics, setRevenueAnalytics] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (orders.length > 0) {
      calculateAnalytics();
    }
  }, [orders, selectedPeriod, customStartDate, customEndDate]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAdminOrders({ limit: 10000 });
      setOrders(response.items || []);
    } catch (err) {
      console.error('Error loading orders:', err);
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = () => {
    let filteredOrders = [...orders];

    // Apply date filter based on selected period
    if (selectedPeriod === 'custom' && customStartDate && customEndDate) {
      filteredOrders = filterOrdersByDateRange(orders, customStartDate, customEndDate);
    } else if (selectedPeriod !== 'all') {
      const now = new Date();
      let startDate;
      
      if (selectedPeriod === 'today') {
        startDate = new Date(now.setHours(0, 0, 0, 0));
      } else if (selectedPeriod === 'week') {
        startDate = subDays(now, 7);
      } else if (selectedPeriod === 'month') {
        startDate = startOfMonth(now);
      } else if (selectedPeriod === 'year') {
        startDate = new Date(now.getFullYear(), 0, 1);
      }
      
      if (startDate) {
        filteredOrders = orders.filter(order => {
          const orderDate = new Date(order.created_at);
          return orderDate >= startDate;
        });
      }
    }

    const revenue = calculateRevenue(filteredOrders);
    const trends = calculateRevenueTrends(filteredOrders);

    // Calculate period-specific metrics
    const thisMonth = startOfMonth(new Date());
    const lastMonth = startOfMonth(subMonths(new Date(), 1));
    
    const thisMonthOrders = orders.filter(o => {
      const orderDate = new Date(o.created_at);
      return orderDate >= thisMonth && o.status === 'Accepted';
    });
    
    const lastMonthOrders = orders.filter(o => {
      const orderDate = new Date(o.created_at);
      return orderDate >= lastMonth && orderDate < thisMonth && o.status === 'Accepted';
    });

    const thisMonthRevenue = thisMonthOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const lastMonthRevenue = lastMonthOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const growthRate = lastMonthRevenue > 0 ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0;

    setRevenueAnalytics({
      ...revenue,
      trends,
      thisMonthRevenue,
      lastMonthRevenue,
      growthRate,
      filteredOrdersCount: filteredOrders.length,
    });
  };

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

  const exportRevenueReport = () => {
    if (!revenueAnalytics) return;
    
    const reportData = revenueAnalytics.trends.monthly.map(t => ({
      'Month': t.date,
      'Revenue': t.revenue,
      'Orders': t.orders,
      'Accepted': t.accepted,
      'Denied': t.denied,
    }));

    exportToCSV(reportData, `revenue-report-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-serif text-rose-700 mb-2">Financial Reports</h1>
                <p className="text-rose-600">Comprehensive revenue and financial analytics</p>
              </div>
              {revenueAnalytics && (
                <Button
                  onClick={exportRevenueReport}
                  className="bg-rose-600 hover:bg-rose-700"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Period Selector */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 flex-wrap">
              <Calendar className="h-5 w-5 text-rose-600" />
              <label className="text-sm font-medium text-gray-700">Period:</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
                <option value="custom">Custom Range</option>
              </select>
              
              {selectedPeriod === 'custom' && (
                <div className="flex gap-2 items-center">
                  <Input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    placeholder="Start Date"
                    className="border-gray-300 focus:ring-rose-500"
                  />
                  <span className="text-gray-500">to</span>
                  <Input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    placeholder="End Date"
                    className="border-gray-300 focus:ring-rose-500"
                  />
                </div>
              )}
            </div>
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
        ) : revenueAnalytics ? (
          <>
            {/* Financial Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">Total Revenue</p>
                      <p className="text-3xl font-bold text-emerald-600">
                        {formatPriceDisplay(revenueAnalytics.total)}
                      </p>
                    </div>
                    <Coins className="h-8 w-8 text-emerald-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">This Month</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatPriceDisplay(revenueAnalytics.thisMonthRevenue)}
                      </p>
                    </div>
                    <Calendar className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">Avg Order Value</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {formatPriceDisplay(revenueAnalytics.averageOrderValue)}
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className={`bg-gradient-to-br border-0 shadow-lg ${
                revenueAnalytics.growthRate >= 0 
                  ? 'from-green-50 to-emerald-50' 
                  : 'from-red-50 to-pink-50'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">Growth Rate</p>
                      <p className={`text-2xl font-bold ${
                        revenueAnalytics.growthRate >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {revenueAnalytics.growthRate >= 0 ? '+' : ''}{revenueAnalytics.growthRate.toFixed(1)}%
                      </p>
                    </div>
                    <TrendingUp className={`h-8 w-8 ${
                      revenueAnalytics.growthRate >= 0 ? 'text-green-600' : 'text-red-600'
                    }`} />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-0 shadow-lg overflow-hidden">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue by Payment Type</h3>
                  <div className="space-y-3">
                    {Object.entries(revenueAnalytics.byPaymentType).map(([type, amount]) => (
                      <div key={type} className="overflow-hidden">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-700">{type}</span>
                          <span className="text-sm font-bold text-rose-600">
                            {formatPriceDisplay(amount)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden relative">
                          <div
                            className="bg-gradient-to-r from-rose-400 to-pink-500 h-2 rounded-full"
                            style={{
                              width: `${Math.min((amount / revenueAnalytics.total) * 100, 100)}%`,
                              maxWidth: '100%'
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg overflow-hidden">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue by Status</h3>
                  <div className="space-y-3">
                    {(() => {
                      // Calculate total revenue across all statuses for proper percentage calculation
                      const statusTotal = Object.values(revenueAnalytics.byStatus).reduce((sum, amt) => sum + amt, 0);
                      return Object.entries(revenueAnalytics.byStatus).map(([status, amount]) => {
                        // Ensure percentage never exceeds 100% and handle division by zero
                        const percentage = statusTotal > 0 ? Math.min((amount / statusTotal) * 100, 100) : 0;
                        return (
                          <div key={status} className="overflow-hidden">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700">{status}</span>
                              <span className={`text-sm font-bold ${
                                status === 'Accepted' ? 'text-green-600' :
                                status === 'Denied' ? 'text-red-600' :
                                'text-yellow-600'
                              }`}>
                                {formatPriceDisplay(amount)}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden relative">
                              <div
                                className={`h-2 rounded-full ${
                                  status === 'Accepted' ? 'bg-gradient-to-r from-green-400 to-green-600' :
                                  status === 'Denied' ? 'bg-gradient-to-r from-red-400 to-red-600' :
                                  'bg-gradient-to-r from-yellow-400 to-yellow-600'
                                }`}
                                style={{
                                  width: `${percentage}%`,
                                  maxWidth: '100%'
                                }}
                              ></div>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue Trend Charts - Separate for clarity */}
            {revenueAnalytics.trends.monthly.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Chart */}
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Coins className="h-6 w-6 text-rose-600" />
                        <h2 className="text-xl font-serif text-gray-800">Revenue Trend</h2>
                      </div>
                    </div>
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs text-blue-700">
                        <strong>Revenue (₹):</strong> Total sales amount from accepted orders. Each order contains multiple items, so revenue is typically much higher than order count.
                      </p>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={revenueAnalytics.trends.monthly.slice(-12)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="date" stroke="#6b7280" />
                        <YAxis 
                          stroke="#6b7280" 
                          label={{ value: 'Revenue (₹)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }}
                        />
                        <Tooltip 
                          content={({ active, payload, label }) => {
                            if (!active || !payload || !payload.length) return null;
                            
                            return (
                              <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
                                <p className="font-semibold text-gray-800 mb-2">{`Period: ${label}`}</p>
                                <div className="flex items-center gap-2">
                                  <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: payload[0]?.color || '#f43f5e' }}
                                  ></div>
                                  <span className="text-sm text-gray-700">
                                    <strong>Revenue (₹):</strong> {formatPriceDisplay(payload[0]?.value || 0)}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Total sales amount from accepted orders</p>
                              </div>
                            );
                          }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="revenue" 
                          stroke="#f43f5e" 
                          strokeWidth={3}
                          dot={{ fill: '#f43f5e', r: 4 }}
                          activeDot={{ r: 6 }}
                          name="Revenue (₹)" 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Orders Chart */}
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <ShoppingBag className="h-6 w-6 text-rose-600" />
                        <h2 className="text-xl font-serif text-gray-800">Orders Trend</h2>
                      </div>
                    </div>
                    <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <p className="text-xs text-emerald-700">
                        <strong>Orders (Count):</strong> Number of transactions. Lower than revenue because each order contains multiple items. Example: 1 order with 5 items = ₹2,500 revenue but only 1 order.
                      </p>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={revenueAnalytics.trends.monthly.slice(-12)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="date" stroke="#6b7280" />
                        <YAxis 
                          stroke="#6b7280" 
                          label={{ value: 'Orders (Count)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }}
                        />
                        <Tooltip 
                          content={({ active, payload, label }) => {
                            if (!active || !payload || !payload.length) return null;
                            
                            return (
                              <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
                                <p className="font-semibold text-gray-800 mb-2">{`Period: ${label}`}</p>
                                <div className="flex items-center gap-2">
                                  <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: payload[0]?.color || '#ec4899' }}
                                  ></div>
                                  <span className="text-sm text-gray-700">
                                    <strong>Orders (Count):</strong> {payload[0]?.value || 0}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Number of transactions placed</p>
                              </div>
                            );
                          }}
                        />
                        <Legend />
                        <Bar 
                          dataKey="orders" 
                          fill="#ec4899" 
                          radius={[8, 8, 0, 0]}
                          name="Orders (Count)" 
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Daily Revenue Chart */}
            {revenueAnalytics.trends.daily.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <FileText className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Daily Revenue (Last 30 Days)</h2>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={revenueAnalytics.trends.daily.slice(-30)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (!active || !payload || !payload.length) return null;
                          
                          return (
                            <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
                              <p className="font-semibold text-gray-800 mb-2">{`Date: ${label}`}</p>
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
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#f43f5e" 
                        strokeWidth={2}
                        name="Revenue (₹)" 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="orders" 
                        stroke="#ec4899" 
                        strokeWidth={2}
                        name="Orders (Count)" 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-600">No financial data available</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminFinancialReports;

