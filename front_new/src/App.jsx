import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import { CartProvider } from './contexts/CartContext';
import { ToastProvider } from './contexts/ToastContext';
import { PopularProductsProvider } from './contexts/PopularProductsContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <AuthProvider>
      <AdminAuthProvider>
        <PopularProductsProvider>
          <CartProvider>
            <ToastProvider>
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </ToastProvider>
          </CartProvider>
        </PopularProductsProvider>
      </AdminAuthProvider>
    </AuthProvider>
  );
}

export default App;
