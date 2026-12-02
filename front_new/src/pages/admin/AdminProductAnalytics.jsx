import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Loader2, Package, TrendingUp, AlertTriangle, Download, BarChart3, HelpCircle, Info } from 'lucide-react';
import { getAdminProducts } from '../../services/adminProductService';
import { getAdminOrders } from '../../services/adminOrderService';
import { formatPriceDisplay } from '../../utils/currency';
import {
  calculateProductMetrics,
  getBestSellers,
  calculateStockValue,
} from '../../utils/adminAnalytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminProductAnalytics = () => {
  const [products, setProducts] = useState([]);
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
      
      const [productsRes, ordersRes] = await Promise.allSettled([
        getAdminProducts({ limit: 10000 }),
        getAdminOrders({ limit: 10000 }),
      ]);

      const productsData = productsRes.status === 'fulfilled' ? (productsRes.value.items || []) : [];
      const ordersData = ordersRes.status === 'fulfilled' ? (ordersRes.value.items || []) : [];

      setProducts(productsData);
      setOrders(ordersData);

      const productMetrics = calculateProductMetrics(productsData, ordersData);
      const bestSellers = getBestSellers(ordersData);
      const stockValue = calculateStockValue(productsData);

      setAnalytics({
        ...productMetrics,
        bestSellers: bestSellers.slice(0, 20),
        stockValue,
      });
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message || 'Failed to load product analytics');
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

  const COLORS = ['#f43f5e', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

  const categoryChartData = analytics?.byCategory ?
    Object.entries(analytics.byCategory).map(([name, value]) => ({ name, value })) : [];

  const statusChartData = analytics?.byStatus ?
    Object.entries(analytics.byStatus).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-serif text-rose-700 mb-2">Product Analytics</h1>
                <p className="text-rose-600">Comprehensive product performance and inventory insights</p>
              </div>
              <Button
                onClick={() => exportToCSV(
                  analytics?.bestSellers.map(bs => ({
                    'Product Name': bs.product_name,
                    'Quantity Sold': bs.quantity,
                    'Revenue': bs.revenue,
                    'Orders': bs.orderCount,
                  })) || [],
                  'product-analytics.csv'
                )}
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

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
          </div>
        ) : analytics ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-gray-700 text-sm font-semibold">Total Products</p>
                        <div className="group relative">
                          <HelpCircle className="h-4 w-4 text-gray-400 cursor-help" />
                          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                            Total number of products in your inventory
                          </div>
                        </div>
                      </div>
                      <p className="text-4xl font-bold text-purple-600">{analytics.total}</p>
                      <p className="text-xs text-gray-500 mt-1">All products in catalog</p>
                    </div>
                    <Package className="h-8 w-8 text-purple-600 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-gray-700 text-sm font-semibold">Low Stock</p>
                        <div className="group relative">
                          <HelpCircle className="h-4 w-4 text-gray-400 cursor-help" />
                          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-56 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                            Products with stock quantity less than 10 units. Time to reorder!
                          </div>
                        </div>
                      </div>
                      <p className="text-4xl font-bold text-yellow-600">{analytics.lowStock.length}</p>
                      <p className="text-xs text-gray-500 mt-1">Stock &lt; 10 units</p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-yellow-600 flex-shrink-0" />
                  </div>
                  {analytics.lowStock.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-yellow-200">
                      <p className="text-xs text-yellow-700 font-medium">⚠️ Action Required</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-gray-700 text-sm font-semibold">Out of Stock</p>
                        <div className="group relative">
                          <HelpCircle className="h-4 w-4 text-gray-400 cursor-help" />
                          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-56 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                            Products with zero stock or marked as out-of-stock. Urgent restocking needed!
                          </div>
                        </div>
                      </div>
                      <p className="text-4xl font-bold text-red-600">{analytics.outOfStock.length}</p>
                      <p className="text-xs text-gray-500 mt-1">No stock available</p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-red-600 flex-shrink-0" />
                  </div>
                  {analytics.outOfStock.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-red-200">
                      <p className="text-xs text-red-700 font-medium">🚨 Urgent: Restock Now</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-gray-700 text-sm font-semibold">Total Stock Value</p>
                        <div className="group relative">
                          <HelpCircle className="h-4 w-4 text-gray-400 cursor-help" />
                          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-64 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                            Total value of all inventory: Sum of (Stock Quantity × Price) for all products
                          </div>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-emerald-600">
                        {formatPriceDisplay(analytics.stockValue)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Inventory worth</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-emerald-600 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Products by Category */}
              {categoryChartData.length > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-6 w-6 text-rose-600" />
                        <h2 className="text-2xl font-serif text-gray-800">Products by Category</h2>
                        <div className="group relative">
                          <Info className="h-4 w-4 text-gray-400 cursor-help" />
                          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-56 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                            Distribution of products across different categories
                          </div>
                        </div>
                      </div>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={categoryChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis 
                          dataKey="name" 
                          stroke="#6b7280"
                          tick={{ fontSize: 12 }}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis 
                          stroke="#6b7280"
                          tick={{ fontSize: 12 }}
                          label={{ value: 'Number of Products', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '8px' }}
                          formatter={(value) => [`${value} products`, 'Count']}
                          labelFormatter={(label) => `Category: ${label}`}
                        />
                        <Bar dataKey="value" fill="#ec4899" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Products by Status */}
              {statusChartData.length > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Package className="h-6 w-6 text-rose-600" />
                        <h2 className="text-2xl font-serif text-gray-800">Products by Status</h2>
                        <div className="group relative">
                          <Info className="h-4 w-4 text-gray-400 cursor-help" />
                          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-56 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                            Breakdown of products by their current availability status
                          </div>
                        </div>
                      </div>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {statusChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '8px' }}
                          formatter={(value, name) => [`${value} products`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 flex flex-wrap gap-3 justify-center">
                      {statusChartData.map((entry, index) => (
                        <div key={entry.name} className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          ></div>
                          <span className="text-sm text-gray-600 capitalize">{entry.name}: {entry.value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Low Stock Alerts */}
            {analytics.lowStock.length > 0 && (
              <Card className="border-0 shadow-lg border-yellow-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-6 w-6 text-yellow-600" />
                      <div>
                        <h2 className="text-2xl font-serif text-gray-800">Low Stock Alerts</h2>
                        <p className="text-sm text-gray-500 mt-1">Products with stock quantity less than 10 units</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => exportToCSV(
                        analytics.lowStock.map(p => ({
                          'Product Name': p.name,
                          'Category': p.category || 'N/A',
                          'Current Stock': p.stock_qty || 0,
                          'Price': p.price || 0,
                          'Status': p.status || 'active',
                        })),
                        'low-stock-products.csv'
                      )}
                      className="border-yellow-300 text-yellow-600 hover:bg-yellow-50"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-yellow-50 to-orange-50">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Product Name</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                            <div className="flex items-center gap-1">
                              Current Stock
                              <div className="group relative">
                                <HelpCircle className="h-3 w-3 text-gray-400 cursor-help" />
                                <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                                  Remaining units in inventory
                                </div>
                              </div>
                            </div>
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Price per Unit</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.lowStock.slice(0, 10).map((product) => (
                          <tr key={product._id} className="border-b border-yellow-100 hover:bg-yellow-50 transition-colors">
                            <td className="px-4 py-3 text-gray-800">{product.name}</td>
                            <td className="px-4 py-3 text-gray-700 capitalize">{product.category || 'N/A'}</td>
                            <td className="px-4 py-3">
                              <span className="font-semibold text-yellow-600">{product.stock_qty || 0}</span>
                            </td>
                            <td className="px-4 py-3 text-gray-700">{formatPriceDisplay(product.price || 0)}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-md text-xs font-semibold ${
                                product.status === 'active' ? 'bg-green-100 text-green-700' :
                                product.status === 'out-of-stock' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {product.status || 'active'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Best Sellers */}
            {analytics.bestSellers && analytics.bestSellers.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-6 w-6 text-rose-600" />
                      <h2 className="text-2xl font-serif text-gray-800">Best Selling Products</h2>
                      <div className="group relative">
                        <Info className="h-4 w-4 text-gray-400 cursor-help" />
                        <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-64 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                          Top products ranked by total quantity sold across all accepted orders
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => exportToCSV(
                        analytics.bestSellers.map(bs => ({
                          'Rank': analytics.bestSellers.indexOf(bs) + 1,
                          'Product Name': bs.product_name,
                          'Quantity Sold': bs.quantity,
                          'Revenue': bs.revenue,
                          'Orders': bs.orderCount,
                        })),
                        'best-sellers.csv'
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
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Product Name</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                            <div className="flex items-center gap-1">
                              Quantity Sold
                              <div className="group relative">
                                <HelpCircle className="h-3 w-3 text-gray-400 cursor-help" />
                                <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                                  Total units sold across all orders
                                </div>
                              </div>
                            </div>
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                            <div className="flex items-center gap-1">
                              Revenue Generated
                              <div className="group relative">
                                <HelpCircle className="h-3 w-3 text-gray-400 cursor-help" />
                                <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                                  Total revenue from this product
                                </div>
                              </div>
                            </div>
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                            <div className="flex items-center gap-1">
                              Order Count
                              <div className="group relative">
                                <HelpCircle className="h-3 w-3 text-gray-400 cursor-help" />
                                <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10">
                                  Number of orders containing this product
                                </div>
                              </div>
                            </div>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.bestSellers.map((product, index) => (
                          <tr key={product.product_id} className="border-b border-rose-100 hover:bg-rose-50 transition-colors">
                            <td className="px-4 py-3">
                              <span className="font-semibold text-rose-600">#{index + 1}</span>
                            </td>
                            <td className="px-4 py-3 text-gray-800">{product.product_name}</td>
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
                </CardContent>
              </Card>
            )}

            {/* Out of Stock Products */}
            {analytics.outOfStock.length > 0 && (
              <Card className="border-0 shadow-lg border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                      <div>
                        <h2 className="text-2xl font-serif text-gray-800">Out of Stock Products</h2>
                        <p className="text-sm text-gray-500 mt-1">Products with zero stock or marked as unavailable</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => exportToCSV(
                        analytics.outOfStock.map(p => ({
                          'Product Name': p.name,
                          'Category': p.category || 'N/A',
                          'Price': p.price || 0,
                          'Last Updated': p.updated_at ? new Date(p.updated_at).toLocaleDateString() : 'N/A',
                        })),
                        'out-of-stock-products.csv'
                      )}
                      className="border-red-300 text-red-600 hover:bg-red-50"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-red-50 to-pink-50">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Product Name</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Price per Unit</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Last Updated</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.outOfStock.slice(0, 10).map((product) => (
                          <tr key={product._id} className="border-b border-red-100 hover:bg-red-50 transition-colors">
                            <td className="px-4 py-3 text-gray-800">{product.name}</td>
                            <td className="px-4 py-3 text-gray-700 capitalize">{product.category || 'N/A'}</td>
                            <td className="px-4 py-3 text-gray-700">{formatPriceDisplay(product.price || 0)}</td>
                            <td className="px-4 py-3 text-gray-600 text-sm">
                              {product.updated_at ? new Date(product.updated_at).toLocaleDateString() : 'N/A'}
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
              <p className="text-gray-600">No product data available</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminProductAnalytics;

