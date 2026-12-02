import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Home, Menu, X } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const NavigationBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, loadCart } = useCart();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false); // Close mobile menu after navigation
  };

  const handleLogout = () => {
    logout();
    loadCart(); // Clear cart on logout
    navigate('/dashboard');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-md border-b border-rose-100">
      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Main nav bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-3xl">🎂</span>
            <span className="text-2xl font-serif font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
              Cake Stalk
            </span>
          </div>

          {/* Desktop Navigation - Hidden on mobile */}
          <div className="hidden md:flex items-center space-x-6">
            {user && (
              <>
                <button
                  onClick={() => handleNavigation('/dashboard')}
                  className={`transition-colors font-medium ${location.pathname === '/dashboard' ? 'text-rose-600' : 'text-gray-700 hover:text-rose-600'
                    }`}
                >
                  <Home className="inline mr-1 h-4 w-4" />
                  Home
                </button>
                <button
                  onClick={() => handleNavigation('/products')}
                  className={`transition-colors font-medium ${location.pathname === '/products' ? 'text-rose-600' : 'text-gray-700 hover:text-rose-600'
                    }`}
                >
                  Products
                </button>
                <button
                  onClick={() => handleNavigation('/orders')}
                  className={`transition-colors font-medium ${location.pathname === '/orders' ? 'text-rose-600' : 'text-gray-700 hover:text-rose-600'
                    }`}
                >
                  Orders
                </button>
              </>
            )}

          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <button onClick={() => handleNavigation('/cart')} className="relative">
                  <ShoppingCart className="h-6 w-6 text-rose-600 hover:scale-110 transition-transform" />
                  {cartItems.length > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-pink-500 hover:bg-pink-500 animate-bounce">
                      {cartItems.length}
                    </Badge>
                  )}
                </button>

                {/* Desktop user menu - Hidden on mobile */}
                <div className="hidden md:flex items-center gap-3">
                  <div
                    onClick={() => handleNavigation('/profile')}
                    className="h-8 w-8 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-semibold cursor-pointer hover:scale-110 transition-transform"
                    title={`${user?.name || 'User'} - Click to view profile`}
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="text-sm border-rose-300 text-rose-600 hover:bg-rose-50"
                  >
                    Logout
                  </Button>
                </div>

                {/* Mobile menu button - Only show when user is logged in */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  aria-label="Toggle menu"
                >
                  {mobileMenuOpen ? (
                    <X className="h-6 w-6" />
                  ) : (
                    <Menu className="h-6 w-6" />
                  )}
                </button>
              </>
            ) : (
              <>
                {/* Desktop login/register buttons */}
                <div className="hidden md:flex items-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => handleNavigation('/login')}
                    className="border-rose-300 text-rose-600 hover:bg-rose-50"
                  >
                    Login
                  </Button>
                  <Button
                    onClick={() => handleNavigation('/register')}
                    className="bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500"
                  >
                    Register
                  </Button>
                </div>

                {/* Mobile menu button - For non-logged-in users */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  aria-label="Toggle menu"
                >
                  {mobileMenuOpen ? (
                    <X className="h-6 w-6" />
                  ) : (
                    <Menu className="h-6 w-6" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu - Slide down animation */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-rose-100 animate-in slide-in-from-top duration-200">
            {user ? (
              <>
                {/* Mobile navigation links */}
                <div className="flex flex-col space-y-3 mt-4">
                  <button
                    onClick={() => handleNavigation('/dashboard')}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors text-left ${location.pathname === '/dashboard'
                      ? 'bg-rose-100 text-rose-600 font-medium'
                      : 'text-gray-700 hover:bg-rose-50'
                      }`}
                  >
                    <Home className="h-5 w-5" />
                    Home
                  </button>
                  <button
                    onClick={() => handleNavigation('/products')}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors text-left ${location.pathname === '/products'
                      ? 'bg-rose-100 text-rose-600 font-medium'
                      : 'text-gray-700 hover:bg-rose-50'
                      }`}
                  >
                    Products
                  </button>
                  <button
                    onClick={() => handleNavigation('/orders')}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors text-left ${location.pathname === '/orders'
                      ? 'bg-rose-100 text-rose-600 font-medium'
                      : 'text-gray-700 hover:bg-rose-50'
                      }`}
                  >
                    Orders
                  </button>

                </div>

                {/* Mobile user info and logout */}
                <div className="mt-4 pt-4 border-t border-rose-100">
                  <div
                    onClick={() => handleNavigation('/profile')}
                    className="flex items-center gap-3 px-4 py-2 mb-3 cursor-pointer hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-semibold">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{user?.name || 'User'}</p>
                      <p className="text-sm text-gray-500">{user?.email || ''}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full border-rose-300 text-rose-600 hover:bg-rose-50"
                  >
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <>

                {/* Mobile login/register buttons */}
                <div className="flex flex-col space-y-2 mt-4">
                  <Button
                    variant="outline"
                    onClick={() => handleNavigation('/login')}
                    className="w-full border-rose-300 text-rose-600 hover:bg-rose-50"
                  >
                    Login
                  </Button>
                  <Button
                    onClick={() => handleNavigation('/register')}
                    className="w-full bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500"
                  >
                    Register
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavigationBar;

