import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Mail, Lock, Loader2, Home, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { loginUser } from '../services/authService';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    pass: '',
  });
  const [rememberMe, setRememberMe] = useState(false);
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
    if (!formData.email || !formData.pass) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      // Call login API
      const userData = await loginUser({
        email: formData.email.trim().toLowerCase(),
        pass: formData.pass,
      });

      // Login successful - save user to context and localStorage
      login(userData);

      // Navigate to dashboard
      navigate('/dashboard');
    } catch (err) {
      // Handle error
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-100 flex items-center justify-center p-4">
      {/* Back to Home Button */}
      <Button
        variant="ghost"
        className="absolute top-4 left-4 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-all duration-300"
        onClick={() => navigate('/dashboard')}
        disabled={loading}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        <Home className="mr-1 h-4 w-4" />
        Back to Home
      </Button>
      
      <div className="w-full max-w-6xl flex flex-col md:flex-row gap-8 items-center">
        <Card className="flex-1 backdrop-blur-sm bg-white/90 shadow-2xl border-0">
          <CardHeader className="text-center">
            <div className="text-5xl mx-auto mb-4">🎂</div>
            <CardTitle className="text-3xl font-serif text-rose-600">Welcome Back</CardTitle>
            <CardDescription>Sign in to your sweet account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-rose-400" />
                <Input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  className="pl-10 border-rose-200"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-rose-400" />
                <Input
                  type="password"
                  name="pass"
                  placeholder="Password"
                  className="pl-10 border-rose-200"
                  value={formData.pass}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-rose-300"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-sm text-rose-600 hover:underline"
                  disabled={loading}
                >
                  Forgot password?
                </button>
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
                  'Sign In'
                )}
              </Button>
              
              <p className="text-center text-sm text-gray-600">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="text-rose-600 font-semibold hover:underline"
                  disabled={loading}
                >
                  Create Account
                </button>
              </p>
            </form>
          </CardContent>
        </Card>
        
        <div className="flex-1 hidden md:block">
          <Card className="backdrop-blur-sm bg-white/80 border-0 shadow-xl">
            <CardContent className="p-8 space-y-6">
              <div className="text-center">
                <div className="text-8xl mb-4">🍰</div>
                <h3 className="text-2xl font-serif text-rose-600 mb-2">Featured Today</h3>
                <p className="text-gray-600">Strawberry Dream Cake</p>
                <p className="text-3xl font-bold text-rose-600 mt-2">₹45.99</p>
                <Button className="mt-4 bg-rose-500 hover:bg-rose-600">Order Now</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
