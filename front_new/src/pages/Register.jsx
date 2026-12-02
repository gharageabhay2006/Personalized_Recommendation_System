import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { User, Mail, Lock, MapPin, Phone, ChefHat, Loader2, Home, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { registerUser } from '../services/authService';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    pass: '',
    address: '',
    mob: '',
    gender: '',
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

  const handleGenderChange = (value) => {
    setFormData(prev => ({
      ...prev,
      gender: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate all required fields - check for empty strings or undefined
    const requiredFields = ['name', 'email', 'pass', 'address', 'mob', 'gender'];
    const missingFields = requiredFields.filter(field => {
      const value = formData[field];
      return !value || (typeof value === 'string' && value.trim() === '');
    });

    if (missingFields.length > 0) {
      setError(`Please fill in all fields. Missing: ${missingFields.join(', ')}`);
      setLoading(false);
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    // Basic password validation (at least 6 characters)
    if (formData.pass.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      // Call register API
      const userData = await registerUser({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        pass: formData.pass,
        address: formData.address.trim(),
        mob: formData.mob.trim(),
        gender: formData.gender.toLowerCase(),
      });

      // Registration successful - automatically login user
      login(userData);

      // Navigate to dashboard
      navigate('/dashboard');
    } catch (err) {
      // Handle error
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Back to Home Button */}
      <Button
        variant="ghost"
        className="absolute top-4 left-4 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-all duration-300 z-20"
        onClick={() => navigate('/dashboard')}
        disabled={loading}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        <Home className="mr-1 h-4 w-4" />
        Back to Home
      </Button>
      
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="text-9xl absolute top-10 left-10 animate-pulse">🎂</div>
        <div className="text-9xl absolute bottom-10 right-10 animate-pulse delay-300">🧁</div>
        <div className="text-9xl absolute top-1/2 right-1/4 animate-pulse delay-700">🍰</div>
      </div>
      
      <Card className="w-full max-w-md backdrop-blur-sm bg-white/90 shadow-2xl border-0 relative z-10">
        <CardHeader className="text-center space-y-2">
          <div className="text-5xl mx-auto">👑</div>
          <CardTitle className="text-3xl font-serif text-rose-600">Join Cake Stalk</CardTitle>
          <CardDescription className="text-base">Create your account for sweet delights</CardDescription>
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
                name="name"
                placeholder="Full Name"
                className="pl-10 border-rose-200 focus:border-rose-400"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-rose-400" />
              <Input
                type="email"
                name="email"
                placeholder="Email Address"
                className="pl-10 border-rose-200 focus:border-rose-400"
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
                className="pl-10 border-rose-200 focus:border-rose-400"
                value={formData.pass}
                onChange={handleChange}
                required
                disabled={loading}
                minLength={6}
              />
            </div>
            
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-5 w-5 text-rose-400" />
              <Input
                type="text"
                name="address"
                placeholder="Delivery Address"
                className="pl-10 border-rose-200 focus:border-rose-400"
                value={formData.address}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-5 w-5 text-rose-400" />
              <Input
                type="tel"
                name="mob"
                placeholder="Mobile Number"
                className="pl-10 border-rose-200 focus:border-rose-400"
                value={formData.mob}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Gender *</label>
              <div className="flex gap-3">
                {['male', 'female', 'other'].map((genderOption) => (
                  <button
                    key={genderOption}
                    type="button"
                    onClick={() => handleGenderChange(genderOption)}
                    disabled={loading}
                    className={`flex-1 py-2.5 px-4 rounded-md border-2 text-sm font-medium transition-all ${
                      formData.gender === genderOption
                        ? 'border-rose-500 bg-rose-50 text-rose-600'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-rose-300 hover:bg-rose-50/50'
                    } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {genderOption.charAt(0).toUpperCase() + genderOption.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500 text-white font-semibold py-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <ChefHat className="mr-2 h-5 w-5" />
                  Create Account
                </>
              )}
            </Button>
            
            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-rose-600 font-semibold hover:underline"
                disabled={loading}
              >
                Sign In
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
