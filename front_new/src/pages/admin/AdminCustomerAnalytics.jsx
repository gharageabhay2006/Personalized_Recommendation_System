import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Loader2, Users, TrendingUp, Coins, Download, Eye } from 'lucide-react';
import { getAdminUsers } from '../../services/adminUserService';
import { getAdminOrders } from '../../services/adminOrderService';
import { formatPriceDisplay } from '../../utils/currency';
import { calculateUserAnalytics } from '../../utils/adminAnalytics';
import { useNavigate } from 'react-router-dom';

const AdminCustomerAnalytics = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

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

      const userAnalytics = calculateUserAnalytics(usersData, ordersData);
      setAnalytics(userAnalytics);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message || 'Failed to load customer analytics');
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-serif text-rose-700 mb-2">Customer Analytics</h1>
                <p className="text-rose-600">Customer insights and lifetime value analysis</p>
              </div>
              {analytics && analytics.topCustomers.length > 0 && (
                <Button
                  onClick={() => exportToCSV(
                    analytics.topCustomers.map(c => ({
                      'Rank': analytics.topCustomers.indexOf(c) + 1,
                      'Name': c.userName,
                      'Email': c.userEmail,
                      'Total Orders': c.orderCount,
                      'Total Revenue': c.totalRevenue,
                    })),
                    'top-customers.csv'
                  )}
                  className="bg-rose-600 hover:bg-rose-700"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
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
        ) : analytics ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">Total Customers</p>
                      <p className="text-4xl font-bold text-blue-600">{analytics.total}</p>
                    </div>
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">Active (30d)</p>
                      <p className="text-4xl font-bold text-emerald-600">{analytics.activeUsers}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-emerald-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">Avg Lifetime Value</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {formatPriceDisplay(analytics.averageLifetimeValue)}
                      </p>
                    </div>
                    <Coins className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">Repeat Customers</p>
                      <p className="text-4xl font-bold text-amber-600">{analytics.repeatCustomers.length}</p>
                    </div>
                    <Users className="h-8 w-8 text-amber-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Customers */}
            {analytics.topCustomers.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Top Customers</h2>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => exportToCSV(
                        analytics.topCustomers.map(c => ({
                          'Rank': analytics.topCustomers.indexOf(c) + 1,
                          'Name': c.userName,
                          'Email': c.userEmail,
                          'Mobile': c.userMob || 'N/A',
                          'Total Orders': c.orderCount,
                          'Total Revenue': c.totalRevenue,
                        })),
                        'top-customers.csv'
                      )}
                      className="border-rose-300 text-rose-600 hover:bg-rose-50"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-rose-50 to-pink-50">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Rank</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Customer</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Orders</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Total Revenue</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.topCustomers.map((customer, index) => (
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
                            <td className="px-4 py-3">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate('/admin/users')}
                                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Repeat Customers */}
            {analytics.repeatCustomers.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Users className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Repeat Customers</h2>
                      <span className="px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-sm font-semibold">
                        {analytics.repeatCustomers.length}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => exportToCSV(
                        analytics.repeatCustomers.map(c => ({
                          'Name': c.userName,
                          'Email': c.userEmail,
                          'Total Orders': c.orderCount,
                          'Total Revenue': c.totalRevenue,
                        })),
                        'repeat-customers.csv'
                      )}
                      className="border-rose-300 text-rose-600 hover:bg-rose-50"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-rose-50 to-pink-50">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Customer</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Orders</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Total Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.repeatCustomers.slice(0, 20).map((customer) => (
                          <tr key={customer.userId} className="border-b border-rose-100 hover:bg-rose-50 transition-colors">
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
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-600">No customer data available</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminCustomerAnalytics;

