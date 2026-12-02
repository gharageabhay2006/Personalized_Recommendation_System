import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, Users, Package, MessageSquare, CreditCard, BarChart3, LogOut, Menu, X, TrendingUp, FileText, Coins, HelpCircle, Activity } from 'lucide-react';
import { Button } from '../ui/button';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

const AdminNavigationBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, logout } = useAdminAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false); // Close mobile menu after navigation
  };

  const handleLogout = () => {
    logout();
    navigate('/admin-log');
    setMobileMenuOpen(false);
  };

  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: Home },
    { path: '/admin/products', label: 'Products', icon: Package },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/payments', label: 'Payments', icon: CreditCard },
    { path: '/admin/messages', label: 'Messages', icon: MessageSquare },
  ];

  const analyticsItems = [
    { path: '/admin/product-analytics', label: 'Product Analytics', icon: TrendingUp },
    { path: '/admin/customer-analytics', label: 'Customer Analytics', icon: Users },
    { path: '/admin/financial-reports', label: 'Financial Reports', icon: Coins },
    { path: '/admin/user-activity', label: 'User Activity', icon: Activity },
  ];

  const helpItem = {
    path: '/admin/help',
    label: 'Help & Guide',
    icon: HelpCircle,
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-md border-b border-rose-100">
      <div className="w-full px-2 sm:px-4 py-3">
        {/* Main nav bar */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          {/* Logo/Brand - Fixed width */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            <span className="text-2xl sm:text-3xl">🛡️</span>
            <span className="text-lg sm:text-xl md:text-2xl font-serif font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent whitespace-nowrap">
              Admin Panel
            </span>
          </div>
          
          {/* Desktop Navigation - Scrollable container */}
          <div className="hidden md:flex items-center flex-1 min-w-0 justify-center gap-1 lg:gap-2 overflow-x-auto scrollbar-hide px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className={`flex items-center gap-1 transition-colors font-medium px-1.5 py-1 rounded-md flex-shrink-0 ${
                    isActive ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600 hover:bg-rose-50/50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  <span className="text-xs whitespace-nowrap hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
            <div className="h-5 w-px bg-gray-300 mx-0.5 flex-shrink-0"></div>
            {analyticsItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className={`flex items-center gap-1 transition-colors font-medium text-xs px-1.5 py-1 rounded-md flex-shrink-0 ${
                    isActive ? 'text-emerald-600 bg-emerald-50' : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50/50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
            <div className="h-5 w-px bg-gray-300 mx-0.5 flex-shrink-0"></div>
            <button
              onClick={() => handleNavigation('/admin/help')}
              className={`flex items-center gap-1 transition-colors font-medium text-xs px-1.5 py-1 rounded-md flex-shrink-0 ${
                location.pathname === '/admin/help' ? 'text-emerald-600 bg-emerald-50' : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50/50'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">Help</span>
            </button>
          </div>
          
          {/* Right side actions - Fixed width */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Desktop user menu - Hidden on mobile */}
            <div className="hidden md:flex items-center gap-2">
              <div className="h-7 w-7 lg:h-8 lg:w-8 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-semibold text-sm lg:text-base flex-shrink-0" title={admin?.user || admin?.username || 'Admin'}>
                {(admin?.user || admin?.username || 'A').charAt(0).toUpperCase()}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="text-xs lg:text-sm border-rose-300 text-rose-600 hover:bg-rose-50 px-2 lg:px-3 flex-shrink-0"
              >
                <LogOut className="h-3.5 w-3.5 lg:h-4 lg:w-4 lg:mr-2" />
                <span className="hidden lg:inline">Logout</span>
              </Button>
            </div>

            {/* Mobile menu button */}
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
          </div>
        </div>

        {/* Mobile Menu - Slide down animation */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-rose-100 animate-in slide-in-from-top duration-200">
            {/* Mobile navigation links */}
            <div className="flex flex-col space-y-2 mt-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.path)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      isActive
                        ? 'bg-rose-100 text-rose-600 font-medium'
                        : 'text-gray-700 hover:bg-rose-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </button>
                );
              })}
              <div className="h-px bg-gray-300 my-2"></div>
              <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Analytics</p>
              {analyticsItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.path)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      isActive
                        ? 'bg-emerald-100 text-emerald-600 font-medium'
                        : 'text-gray-700 hover:bg-emerald-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </button>
                );
              })}
              <div className="h-px bg-gray-300 my-2"></div>
              {(() => {
                const Icon = helpItem.icon;
                const isActive = location.pathname === helpItem.path;
                return (
                  <button
                    onClick={() => handleNavigation(helpItem.path)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      isActive
                        ? 'bg-emerald-100 text-emerald-600 font-medium'
                        : 'text-gray-700 hover:bg-emerald-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {helpItem.label}
                  </button>
                );
              })()}
            </div>

            {/* Mobile admin info and logout */}
            <div className="mt-4 pt-4 border-t border-rose-100">
              <div className="flex items-center gap-3 px-4 py-2 mb-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-semibold">
                  {(admin?.user || admin?.username || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{admin?.user || admin?.username || 'Admin'}</p>
                  <p className="text-sm text-gray-500">Administrator</p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="w-full border-rose-300 text-rose-600 hover:bg-rose-50 flex items-center justify-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default AdminNavigationBar;

