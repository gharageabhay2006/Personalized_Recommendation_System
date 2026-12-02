import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { User, Lock, Loader2, Shield } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { loginAdmin } from '../../services/adminService';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAdminAuth();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user types
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate fields
    if (!formData.username || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      // Call admin login API
      const adminData = await loginAdmin({
        username: formData.username.trim(),
        password: formData.password,
      });

      // Login successful - save admin to context and localStorage
      login(adminData);

      // Navigate to admin dashboard
      navigate('/admin/dashboard');
    } catch (err) {
      // Handle error
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="backdrop-blur-sm bg-white/90 shadow-2xl border-0">
          <CardHeader className="text-center">
            <div className="text-5xl mx-auto mb-4">🛡️</div>
            <CardTitle className="text-3xl font-serif text-rose-600">Admin Portal</CardTitle>
            <CardDescription>Sign in to manage your store</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-rose-400" />
                <Input
                  type="text"
                  name="username"
                  placeholder="Username"
                  className="pl-10 border-rose-200"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-rose-400" />
                <Input
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="pl-10 border-rose-200"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
              
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500 text-white font-semibold py-6"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 h-5 w-5" />
                    Sign In
                  </>
                )}
              </Button>
              
              <p className="text-center text-sm text-gray-600">
                Not an admin?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="text-rose-600 font-semibold hover:underline"
                  disabled={loading}
                >
                  Go to User Portal
                </button>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminLogin;

