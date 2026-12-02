import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminProtectedRoute from '../components/admin/AdminProtectedRoute';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminProducts from '../pages/admin/AdminProducts';
import AdminOrders from '../pages/admin/AdminOrders';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminPayments from '../pages/admin/AdminPayments';
import AdminMessages from '../pages/admin/AdminMessages';
import AdminProductAnalytics from '../pages/admin/AdminProductAnalytics';
import AdminCustomerAnalytics from '../pages/admin/AdminCustomerAnalytics';
import AdminFinancialReports from '../pages/admin/AdminFinancialReports';
import AdminHelp from '../pages/admin/AdminHelp';
import AdminUserActivity from '../pages/admin/AdminUserActivity';

const AdminRoutes = () => {
  return (
    <Routes>
      <Route
        path="dashboard"
        element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="products"
        element={
          <AdminProtectedRoute>
            <AdminProducts />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="orders"
        element={
          <AdminProtectedRoute>
            <AdminOrders />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="users"
        element={
          <AdminProtectedRoute>
            <AdminUsers />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="payments"
        element={
          <AdminProtectedRoute>
            <AdminPayments />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="messages"
        element={
          <AdminProtectedRoute>
            <AdminMessages />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="product-analytics"
        element={
          <AdminProtectedRoute>
            <AdminProductAnalytics />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="customer-analytics"
        element={
          <AdminProtectedRoute>
            <AdminCustomerAnalytics />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="financial-reports"
        element={
          <AdminProtectedRoute>
            <AdminFinancialReports />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="help"
        element={
          <AdminProtectedRoute>
            <AdminHelp />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="user-activity"
        element={
          <AdminProtectedRoute>
            <AdminUserActivity />
          </AdminProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
};

export default AdminRoutes;

