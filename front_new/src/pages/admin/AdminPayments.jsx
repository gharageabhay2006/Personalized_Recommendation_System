import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Loader2, CreditCard, CheckCircle, XCircle, Clock, AlertCircle, Search, X } from 'lucide-react';
import { getAdminPayments } from '../../services/adminPaymentService';
import { formatPriceDisplay } from '../../utils/currency';

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [allPayments, setAllPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedMethod, setSelectedMethod] = useState('all');

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAdminPayments();
      const fetchedPayments = response.items || [];
      setAllPayments(fetchedPayments);
      applyFilters(fetchedPayments);
    } catch (err) {
      setError(err.message || 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (allPayments.length > 0) {
      applyFilters(allPayments);
    }
  }, [searchQuery, selectedStatus, selectedMethod]);

  const applyFilters = (paymentList) => {
    let filtered = [...paymentList];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p._id?.toLowerCase().includes(query) ||
        p.order_id?.toLowerCase().includes(query) ||
        p.user_id?.toLowerCase().includes(query) ||
        p.provider_payment_intent_id?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(p => p.status === selectedStatus);
    }

    // Method filter
    if (selectedMethod !== 'all') {
      filtered = filtered.filter(p => p.method === selectedMethod);
    }

    setPayments(filtered);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedStatus('all');
    setSelectedMethod('all');
  };

  const hasActiveFilters = searchQuery || selectedStatus !== 'all' || selectedMethod !== 'all';

  const getStatusColor = (status) => {
    switch (status) {
      case 'succeeded':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'failed':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'canceled':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'requires_action':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'succeeded':
        return <CheckCircle className="h-4 w-4" />;
      case 'failed':
        return <XCircle className="h-4 w-4" />;
      case 'canceled':
        return <AlertCircle className="h-4 w-4" />;
      case 'requires_action':
        return <Clock className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getMethodColor = (method) => {
    return method === 'online' 
      ? 'bg-purple-100 text-purple-700 border-purple-300'
      : 'bg-gray-100 text-gray-700 border-gray-300';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-serif text-rose-700 mb-2">Payments Management</h1>
                <p className="text-rose-600">View all payment transactions</p>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="h-8 w-8 text-rose-600" />
                <span className="text-2xl font-bold text-rose-700">{payments.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            {/* Filter Section */}
            <div className="mb-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by Payment ID, Order ID, User ID, or Intent ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-rose-200"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="all">All Status</option>
                    <option value="succeeded">Succeeded</option>
                    <option value="failed">Failed</option>
                    <option value="canceled">Canceled</option>
                    <option value="requires_action">Requires Action</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <select
                    value={selectedMethod}
                    onChange={(e) => setSelectedMethod(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="all">All Methods</option>
                    <option value="online">Online</option>
                    <option value="cod">COD</option>
                  </select>
                </div>
                <div className="flex items-end">
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="w-full"
                    >
                      <X className="h-3 w-3 mr-1" />
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
              </div>
            ) : payments.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No payments found</p>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="mt-4"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>
                    Showing <span className="font-bold text-rose-600">{payments.length}</span> of <span className="font-bold">{allPayments.length}</span> payments
                    {hasActiveFilters && <span className="ml-2 text-gray-500">(filtered)</span>}
                  </span>
                </div>
                {payments.map((payment) => (
                  <Card key={payment._id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between flex-wrap gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <CreditCard className="h-5 w-5 text-rose-600" />
                            <div>
                              <h3 className="font-semibold text-lg">Payment #{payment._id.slice(-8).toUpperCase()}</h3>
                              <p className="text-sm text-gray-500">
                                Order ID: {payment.order_id?.slice(-8)} | User ID: {payment.user_id?.slice(-8)}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getStatusColor(payment.status)}`}>
                              {getStatusIcon(payment.status)}
                              {payment.status}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-sm text-gray-500">Amount</p>
                              <p className="font-semibold text-rose-600">{formatPriceDisplay(payment.amount || 0)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Currency</p>
                              <p className="font-semibold uppercase">INR</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Method</p>
                              <span className={`px-2 py-1 rounded text-xs font-medium border inline-block ${getMethodColor(payment.method)}`}>
                                {payment.method || 'N/A'}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Provider</p>
                              <p className="font-semibold">{payment.provider || 'N/A'}</p>
                            </div>
                            {payment.provider_payment_intent_id && (
                              <div className="col-span-2">
                                <p className="text-sm text-gray-500">Payment Intent ID</p>
                                <p className="font-semibold text-xs break-all">{payment.provider_payment_intent_id}</p>
                              </div>
                            )}
                            <div>
                              <p className="text-sm text-gray-500">Created At</p>
                              <p className="font-semibold text-sm">
                                {payment.created_at ? new Date(payment.created_at).toLocaleString() : 'N/A'}
                              </p>
                            </div>
                          </div>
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
    </div>
  );
};

export default AdminPayments;

