import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Loader2, Users, Trash2, Eye, Mail, Phone, MapPin, User as UserIcon, Search, X, CheckSquare, Square, Filter, Clock, Activity, TrendingUp, ShoppingBag } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { getAdminUsers, getAdminUserById, deleteAdminUser } from '../../services/adminUserService';
import { getAdminOrders } from '../../services/adminOrderService';
import { formatPriceDisplay } from '../../utils/currency';

const AdminUsers = () => {
  const { showSuccess, showError } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);
  const [orders, setOrders] = useState([]);
  const [userActivity, setUserActivity] = useState({});

  useEffect(() => {
    loadUsers();
    loadOrders();
  }, []);

  useEffect(() => {
    if (users.length > 0 && orders.length > 0) {
      calculateUserActivity();
    }
  }, [users, orders]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await getAdminUsers({ limit: 10000 });
      setUsers(response.items || []);
    } catch (err) {
      showError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await getAdminOrders({ limit: 10000 });
      setOrders(response.items || []);
    } catch (err) {
      console.error('Failed to load orders for activity tracking:', err);
    }
  };

  const calculateUserActivity = () => {
    const activity = {};
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    users.forEach(user => {
      const userOrders = orders.filter(o => o.user_id === user._id);
      const acceptedOrders = userOrders.filter(o => o.status === 'Accepted');
      const lastOrderDate = userOrders.length > 0 
        ? new Date(Math.max(...userOrders.map(o => new Date(o.created_at).getTime())))
        : null;
      
      const isActive = lastOrderDate && lastOrderDate >= thirtyDaysAgo;
      const daysSinceLastOrder = lastOrderDate 
        ? Math.floor((new Date() - lastOrderDate) / (1000 * 60 * 60 * 24))
        : null;

      activity[user._id] = {
        totalOrders: userOrders.length,
        acceptedOrders: acceptedOrders.length,
        totalRevenue: acceptedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
        lastOrderDate,
        isActive,
        daysSinceLastOrder,
        registrationDate: user.created_at ? new Date(user.created_at) : null,
        daysSinceRegistration: user.created_at 
          ? Math.floor((new Date() - new Date(user.created_at)) / (1000 * 60 * 60 * 24))
          : 0,
      };
    });

    setUserActivity(activity);
  };

  const handleViewDetails = async (userId) => {
    try {
      const user = await getAdminUserById(userId);
      setSelectedUser(user);
      setIsDetailDialogOpen(true);
    } catch (err) {
      showError(err.message || 'Failed to load user details');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This will also delete their cart. Orders will be retained for audit.')) return;

    try {
      await deleteAdminUser(userId);
      showSuccess('User deleted successfully');
      loadUsers();
      if (selectedUser && selectedUser._id === userId) {
        setIsDetailDialogOpen(false);
        setSelectedUser(null);
      }
    } catch (err) {
      showError(err.message || 'Failed to delete user');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedUsers.size === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedUsers.size} user(s)? This will also delete their carts. Orders will be retained for audit.`)) return;

    try {
      const deletePromises = Array.from(selectedUsers).map(id => deleteAdminUser(id));
      await Promise.all(deletePromises);
      showSuccess(`${selectedUsers.size} user(s) deleted successfully`);
      setSelectedUsers(new Set());
      setIsBulkDeleteMode(false);
      loadUsers();
    } catch (err) {
      showError(err.message || 'Failed to delete users');
    }
  };

  const toggleUserSelection = (userId) => {
    const newSelection = new Set(selectedUsers);
    if (newSelection.has(userId)) {
      newSelection.delete(userId);
    } else {
      newSelection.add(userId);
    }
    setSelectedUsers(newSelection);
  };

  const toggleAllSelection = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredUsers.map(u => u._id)));
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchQuery || 
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.mob?.includes(searchQuery);
    const matchesGender = selectedGender === 'all' || user.gender === selectedGender;
    return matchesSearch && matchesGender;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-serif text-rose-700 mb-2">Users Management</h1>
                <p className="text-rose-600">Manage registered users</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-8 w-8 text-rose-600" />
                  <span className="text-2xl font-bold text-rose-700">{users.length}</span>
                </div>
                {isBulkDeleteMode && selectedUsers.size > 0 && (
                  <Button
                    variant="destructive"
                    onClick={handleBulkDelete}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected ({selectedUsers.size})
                  </Button>
                )}
                <Button
                  variant={isBulkDeleteMode ? "default" : "outline"}
                  onClick={() => {
                    setIsBulkDeleteMode(!isBulkDeleteMode);
                    setSelectedUsers(new Set());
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
            {/* Filter Section */}
            <div className="mb-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search users by name, email, or mobile..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-rose-200"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <select
                    value={selectedGender}
                    onChange={(e) => setSelectedGender(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="all">All Genders</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="flex items-end">
                  {(searchQuery || selectedGender !== 'all') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedGender('all');
                      }}
                      className="w-full"
                    >
                      <X className="h-3 w-3 mr-1" />
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No users found</p>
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
                        {selectedUsers.size === filteredUsers.length ? (
                          <CheckSquare className="h-5 w-5 text-rose-600" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-400" />
                        )}
                        <span className="text-sm">
                          {selectedUsers.size === filteredUsers.length ? 'Deselect All' : 'Select All'}
                        </span>
                      </Button>
                      <span className="text-sm text-gray-600">
                        {selectedUsers.size} of {filteredUsers.length} selected
                      </span>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredUsers.map((user) => (
                    <Card key={user._id} className={`border-0 shadow-md hover:shadow-lg transition-shadow relative ${isBulkDeleteMode && selectedUsers.has(user._id) ? 'ring-2 ring-rose-500' : ''}`}>
                      {isBulkDeleteMode && (
                        <div className="absolute top-2 left-2 z-10">
                          <button
                            onClick={() => toggleUserSelection(user._id)}
                            className="p-1 rounded-full bg-white shadow-md hover:bg-rose-50 transition-colors"
                          >
                            {selectedUsers.has(user._id) ? (
                              <CheckSquare className="h-5 w-5 text-rose-600" />
                            ) : (
                              <Square className="h-5 w-5 text-gray-400" />
                            )}
                          </button>
                        </div>
                      )}
                      <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-semibold text-lg">
                            {user.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{user.name}</h3>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          <span>{user.mob || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <UserIcon className="h-4 w-4" />
                          <span className="capitalize">{user.gender || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate">{user.address || 'N/A'}</span>
                        </div>
                        <div className="text-xs text-gray-500 pt-2 space-y-1">
                          <div>Joined: {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</div>
                          {userActivity[user._id] && (
                            <>
                              <div className="flex items-center gap-1">
                                <Activity className={`h-3 w-3 ${userActivity[user._id].isActive ? 'text-green-500' : 'text-gray-400'}`} />
                                <span className={userActivity[user._id].isActive ? 'text-green-600 font-medium' : 'text-gray-500'}>
                                  {userActivity[user._id].isActive ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                              {userActivity[user._id].totalOrders > 0 && (
                                <div className="flex items-center gap-1 text-gray-600">
                                  <ShoppingBag className="h-3 w-3" />
                                  <span>{userActivity[user._id].totalOrders} orders</span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(user._id)}
                          className="flex-1 border-rose-300 text-rose-600 hover:bg-rose-50"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(user._id)}
                          className="border-red-300 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* User Details Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-semibold text-3xl">
                  {selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h3 className="text-2xl font-semibold">{selectedUser.name}</h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">User ID</p>
                  <p className="font-semibold text-sm break-all">{selectedUser._id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Gender</p>
                  <p className="font-semibold capitalize">{selectedUser.gender || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Mobile</p>
                  <p className="font-semibold">{selectedUser.mob || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Created At</p>
                  <p className="font-semibold text-sm">
                    {selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleString() : 'N/A'}
                  </p>
                  {userActivity[selectedUser._id]?.daysSinceRegistration !== undefined && (
                    <p className="text-xs text-gray-500 mt-1">
                      {userActivity[selectedUser._id].daysSinceRegistration} days ago
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Last Updated</p>
                  <p className="font-semibold text-sm">
                    {selectedUser.updated_at ? new Date(selectedUser.updated_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500 mb-1">Address</p>
                  <p className="font-semibold">{selectedUser.address || 'N/A'}</p>
                </div>
              </div>

              {/* User Activity Section */}
              {userActivity[selectedUser._id] && (
                <div className="pt-4 border-t">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-rose-600" />
                    User Activity & Statistics
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Status</p>
                      <div className="flex items-center gap-2">
                        <Activity className={`h-4 w-4 ${userActivity[selectedUser._id].isActive ? 'text-green-500' : 'text-gray-400'}`} />
                        <p className={`font-semibold ${userActivity[selectedUser._id].isActive ? 'text-green-600' : 'text-gray-600'}`}>
                          {userActivity[selectedUser._id].isActive ? 'Active Customer' : 'Inactive Customer'}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {userActivity[selectedUser._id].isActive 
                          ? 'Placed order in last 30 days'
                          : userActivity[selectedUser._id].daysSinceLastOrder !== null
                            ? `No orders in ${userActivity[selectedUser._id].daysSinceLastOrder} days`
                            : 'No orders yet'}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Total Orders</p>
                      <p className="text-2xl font-bold text-emerald-600">
                        {userActivity[selectedUser._id].totalOrders}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {userActivity[selectedUser._id].acceptedOrders} accepted
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Total Revenue</p>
                      <p className="text-xl font-bold text-purple-600">
                        {formatPriceDisplay(userActivity[selectedUser._id].totalRevenue)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">From accepted orders</p>
                    </div>
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Last Order</p>
                      <p className="font-semibold text-amber-600">
                        {userActivity[selectedUser._id].lastOrderDate 
                          ? new Date(userActivity[selectedUser._id].lastOrderDate).toLocaleDateString()
                          : 'Never'}
                      </p>
                      {userActivity[selectedUser._id].daysSinceLastOrder !== null && (
                        <p className="text-xs text-gray-500 mt-1">
                          {userActivity[selectedUser._id].daysSinceLastOrder} days ago
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">
                      <strong>Note:</strong> Active status is determined by order placement. A user is considered active if they placed an order in the last 30 days. Registration date: {userActivity[selectedUser._id].registrationDate?.toLocaleDateString() || 'N/A'} ({userActivity[selectedUser._id].daysSinceRegistration} days ago).
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t">
                <Button
                  onClick={() => handleDelete(selectedUser._id)}
                  className="w-full bg-red-600 hover:bg-red-700"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete User
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;

