import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Loader2, Plus, Edit, Trash2, Search, Package, Image as ImageIcon, Filter, X, CheckSquare, Square } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { getAdminProducts, createAdminProduct, updateAdminProduct, deleteAdminProduct } from '../../services/adminProductService';
import { API_BASE_URL } from '../../config/api';
import { formatPriceDisplay } from '../../utils/currency';

const AdminProducts = () => {
  const { showSuccess, showError } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState(new Set());
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    compare_at_price: '',
    stock_qty: '',
    status: 'active',
    tags: '',
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await getAdminProducts({ limit: 1000 });
      setProducts(response.items || []);
    } catch (err) {
      showError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setFormData({
      name: '',
      description: '',
      category: '',
      price: '',
      compare_at_price: '',
      stock_qty: '',
      status: 'active',
      tags: '',
    });
    setImageFiles([]);
    setSelectedProduct(null);
    setIsCreateDialogOpen(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      category: product.category || '',
      price: product.price || '',
      compare_at_price: product.compare_at_price || '',
      stock_qty: product.stock_qty || '',
      status: product.status || 'active',
      tags: Array.isArray(product.tags) ? product.tags.join(', ') : (product.tags || ''),
    });
    setImageFiles([]);
    setIsEditDialogOpen(true);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await deleteAdminProduct(productId);
      showSuccess('Product deleted successfully');
      loadProducts();
    } catch (err) {
      showError(err.message || 'Failed to delete product');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const productPayload = {
        ...formData,
        price: formData.price ? parseFloat(formData.price) : undefined,
        compare_at_price: formData.compare_at_price ? parseFloat(formData.compare_at_price) : undefined,
        stock_qty: formData.stock_qty ? parseInt(formData.stock_qty) : undefined,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(t => t) : [],
      };

      if (selectedProduct) {
        await updateAdminProduct(selectedProduct._id, productPayload, imageFiles);
        showSuccess('Product updated successfully');
        setIsEditDialogOpen(false);
      } else {
        await createAdminProduct(productPayload, imageFiles);
        showSuccess('Product created successfully');
        setIsCreateDialogOpen(false);
      }

      setFormData({
        name: '',
        description: '',
        category: '',
        price: '',
        compare_at_price: '',
        stock_qty: '',
        status: 'active',
        tags: '',
      });
      setImageFiles([]);
      setSelectedProduct(null);
      loadProducts();
    } catch (err) {
      showError(err.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = !searchQuery || 
      product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || product.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))].sort();

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedProducts.size} product(s)?`)) return;

    try {
      const deletePromises = Array.from(selectedProducts).map(id => deleteAdminProduct(id));
      await Promise.all(deletePromises);
      showSuccess(`${selectedProducts.size} product(s) deleted successfully`);
      setSelectedProducts(new Set());
      setIsBulkDeleteMode(false);
      loadProducts();
    } catch (err) {
      showError(err.message || 'Failed to delete products');
    }
  };

  const toggleProductSelection = (productId) => {
    const newSelection = new Set(selectedProducts);
    if (newSelection.has(productId)) {
      newSelection.delete(productId);
    } else {
      newSelection.add(productId);
    }
    setSelectedProducts(newSelection);
  };

  const toggleAllSelection = () => {
    if (selectedProducts.size === filteredProducts.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(filteredProducts.map(p => p._id)));
    }
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${API_BASE_URL}${imageUrl}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-serif text-rose-700 mb-2">Products Management</h1>
                <p className="text-rose-600">Manage your product catalog</p>
              </div>
              <div className="flex items-center gap-2">
                {isBulkDeleteMode && selectedProducts.size > 0 && (
                  <Button
                    variant="destructive"
                    onClick={handleBulkDelete}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected ({selectedProducts.size})
                  </Button>
                )}
                <Button
                  variant={isBulkDeleteMode ? "default" : "outline"}
                  onClick={() => {
                    setIsBulkDeleteMode(!isBulkDeleteMode);
                    setSelectedProducts(new Set());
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
                <Button
                  onClick={handleCreate}
                  className="bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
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
                  placeholder="Search products by name or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-rose-200"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="out-of-stock">Out of Stock</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
              </div>
              {(searchQuery || selectedCategory || selectedStatus !== 'all') && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('');
                      setSelectedStatus('all');
                    }}
                    className="text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No products found</p>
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
                        {selectedProducts.size === filteredProducts.length ? (
                          <CheckSquare className="h-5 w-5 text-rose-600" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-400" />
                        )}
                        <span className="text-sm">
                          {selectedProducts.size === filteredProducts.length ? 'Deselect All' : 'Select All'}
                        </span>
                      </Button>
                      <span className="text-sm text-gray-600">
                        {selectedProducts.size} of {filteredProducts.length} selected
                      </span>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <Card key={product._id} className={`border-0 shadow-md hover:shadow-xl transition-shadow relative ${isBulkDeleteMode && selectedProducts.has(product._id) ? 'ring-2 ring-rose-500' : ''}`}>
                      {isBulkDeleteMode && (
                        <div className="absolute top-2 left-2 z-10">
                          <button
                            onClick={() => toggleProductSelection(product._id)}
                            className="p-1 rounded-full bg-white shadow-md hover:bg-rose-50 transition-colors"
                          >
                            {selectedProducts.has(product._id) ? (
                              <CheckSquare className="h-5 w-5 text-rose-600" />
                            ) : (
                              <Square className="h-5 w-5 text-gray-400" />
                            )}
                          </button>
                        </div>
                      )}
                      <CardContent className="p-4">
                      <div className="aspect-square w-full bg-gradient-to-br from-rose-100 to-pink-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                        {product.images && product.images.length > 0 && product.images[0]?.url ? (
                          <img
                            src={getImageUrl(product.images[0].url)}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div className="w-full h-full flex items-center justify-center" style={{ display: product.images?.[0]?.url ? 'none' : 'flex' }}>
                          <ImageIcon className="h-12 w-12 text-rose-300" />
                        </div>
                      </div>
                      <h3 className="font-semibold text-lg mb-2 text-gray-800">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xl font-bold text-rose-600">{formatPriceDisplay(product.price || 0)}</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          product.status === 'active' ? 'bg-green-100 text-green-700' :
                          product.status === 'out-of-stock' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {product.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-4">Stock: {product.stock_qty || 0}</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(product)}
                          className="flex-1 border-rose-300 text-rose-600 hover:bg-rose-50"
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(product._id)}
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

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen || isEditDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateDialogOpen(false);
          setIsEditDialogOpen(false);
          setSelectedProduct(null);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedProduct ? 'Edit Product' : 'Create New Product'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Product Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={submitting}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                rows={3}
                disabled={submitting}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
                  disabled={submitting}
                >
                  <option value="">Select a category</option>
                  <option value="cakes">Cakes</option>
                  <option value="cupcakes">Cupcakes</option>
                  <option value="pastries">Pastries</option>
                  <option value="macarons">Macarons</option>
                  <option value="beverages">Beverages</option>
                  <option value="desserts">Desserts</option>
                  <option value="cookies">Cookies</option>
                  <option value="brownies">Brownies</option>
                  <option value="cheesecakes">Cheesecakes</option>
                  <option value="truffles">Truffles</option>
                  <option value="fusion cakes">Fusion Cakes</option>
                  <option value="indian desserts">Indian Desserts</option>
                  <option value="customised cakes">Customised Cakes</option>
                  <option value="mini indulgences">Mini Indulgences</option>
                  <option value="chocolate cakes">Chocolate Cakes</option>
                  <option value="fruit-inspired">Fruit-Inspired</option>
                  <option value="classic favourites">Classic Favourites</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Select from list or enter custom category in text field below</p>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="Or enter custom category name"
                  disabled={submitting}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  disabled={submitting}
                >
                  <option value="active">Active</option>
                  <option value="out-of-stock">Out of Stock</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Price</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  disabled={submitting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Compare At Price</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.compare_at_price}
                  onChange={(e) => setFormData({ ...formData, compare_at_price: e.target.value })}
                  disabled={submitting}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Stock Quantity</label>
                <Input
                  type="number"
                  value={formData.stock_qty}
                  onChange={(e) => setFormData({ ...formData, stock_qty: e.target.value })}
                  disabled={submitting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
                <Input
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="tag1, tag2, tag3"
                  disabled={submitting}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Product Images</label>
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setImageFiles(Array.from(e.target.files))}
                disabled={submitting}
              />
              {imageFiles.length > 0 && (
                <p className="text-sm text-gray-600 mt-1">{imageFiles.length} file(s) selected</p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsCreateDialogOpen(false);
                  setIsEditDialogOpen(false);
                  setSelectedProduct(null);
                }}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  selectedProduct ? 'Update Product' : 'Create Product'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminProducts;

