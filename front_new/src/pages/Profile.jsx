import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavigationBar from '../components/NavigationBar';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Loader2, User, Mail, MapPin, Phone, Save, Edit2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { updateProfile } from '../services/authService';

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    pass: '',
    address: '',
    mob: '',
    gender: '',
  });

  useEffect(() => {
    if (!user || !user._id) {
      navigate('/login');
      return;
    }

    // Initialize form with user data
    setFormData({
      name: user.name || '',
      email: user.email || '',
      pass: '',
      address: user.address || '',
      mob: user.mob || '',
      gender: user.gender || '',
    });
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user || !user._id) {
      showError('User not found. Please login again.');
      navigate('/login');
      return;
    }

    // Build update payload - only include fields that have values
    const updatePayload = {
      user_id: user._id,
    };

    // Only include fields that are being updated (not empty)
    if (formData.name.trim()) updatePayload.name = formData.name.trim();
    if (formData.email.trim()) updatePayload.email = formData.email.trim();
    if (formData.pass.trim()) updatePayload.pass = formData.pass.trim();
    if (formData.address.trim()) updatePayload.address = formData.address.trim();
    if (formData.mob.trim()) updatePayload.mob = formData.mob.trim();
    if (formData.gender.trim()) updatePayload.gender = formData.gender.trim();

    // Check if any fields are being updated
    const fieldsToUpdate = Object.keys(updatePayload).filter(key => key !== 'user_id');
    if (fieldsToUpdate.length === 0) {
      showError('Please provide at least one field to update');
      return;
    }

    try {
      setLoading(true);
      const updatedUser = await updateProfile(updatePayload);
      
      // Update user in context
      updateUser(updatedUser);
      
      // Reset password field
      setFormData(prev => ({ ...prev, pass: '' }));
      
      setIsEditing(false);
      showSuccess('Profile updated successfully! ✨');
    } catch (err) {
      console.error('Error updating profile:', err);
      showError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form to original user data
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      pass: '',
      address: user?.address || '',
      mob: user?.mob || '',
      gender: user?.gender || '',
    });
    setIsEditing(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <NavigationBar />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header Card */}
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg mb-8">
          <CardContent className="p-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white text-3xl font-semibold shadow-lg">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h1 className="text-4xl font-serif text-rose-700 mb-2">
                    {user?.name || 'User Profile'}
                  </h1>
                  <p className="text-rose-600">Manage your account information</p>
                </div>
              </div>
              {!isEditing && (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500 flex items-center gap-2"
                >
                  <Edit2 className="h-4 w-4" />
                  Edit Profile
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Profile Details Card */}
        <Card className="bg-white border-0 shadow-xl overflow-hidden">
          <CardContent className="p-8">
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-serif text-gray-800">Edit Profile</h2>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleCancel}
                    className="text-gray-600 hover:text-rose-600"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <User className="h-4 w-4 text-rose-600" />
                      Full Name
                    </label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="border-rose-200 focus:ring-rose-500"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Mail className="h-4 w-4 text-rose-600" />
                      Email Address
                    </label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      className="border-rose-200 focus:ring-rose-500"
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <label htmlFor="pass" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <User className="h-4 w-4 text-rose-600" />
                      New Password
                    </label>
                    <Input
                      id="pass"
                      name="pass"
                      type="password"
                      value={formData.pass}
                      onChange={handleChange}
                      placeholder="Leave empty to keep current password"
                      className="border-rose-200 focus:ring-rose-500"
                    />
                    <p className="text-xs text-gray-500">Leave empty if you don't want to change password</p>
                  </div>

                  {/* Mobile */}
                  <div className="space-y-2">
                    <label htmlFor="mob" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Phone className="h-4 w-4 text-rose-600" />
                      Mobile Number
                    </label>
                    <Input
                      id="mob"
                      name="mob"
                      type="tel"
                      value={formData.mob}
                      onChange={handleChange}
                      placeholder="Enter your mobile number"
                      className="border-rose-200 focus:ring-rose-500"
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-2 md:col-span-2">
                    <label htmlFor="address" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <MapPin className="h-4 w-4 text-rose-600" />
                      Delivery Address
                    </label>
                    <Input
                      id="address"
                      name="address"
                      type="text"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter your delivery address"
                      className="border-rose-200 focus:ring-rose-500"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-2 md:col-span-2">
                    <label htmlFor="gender" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <User className="h-4 w-4 text-rose-600" />
                      Gender
                    </label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-rose-200 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    className="border-rose-300 text-rose-600 hover:bg-rose-50"
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-amber-400 to-pink-400 hover:from-amber-500 hover:to-pink-500 flex items-center gap-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <h2 className="text-2xl font-serif text-gray-800 mb-6">Profile Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                      <User className="h-4 w-4 text-rose-600" />
                      Full Name
                    </div>
                    <p className="text-lg text-gray-800 font-medium">{user?.name || 'Not provided'}</p>
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                      <Mail className="h-4 w-4 text-rose-600" />
                      Email Address
                    </div>
                    <p className="text-lg text-gray-800 font-medium">{user?.email || 'Not provided'}</p>
                  </div>

                  {/* Mobile */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                      <Phone className="h-4 w-4 text-rose-600" />
                      Mobile Number
                    </div>
                    <p className="text-lg text-gray-800 font-medium">{user?.mob || 'Not provided'}</p>
                  </div>

                  {/* Gender */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                      <User className="h-4 w-4 text-rose-600" />
                      Gender
                    </div>
                    <p className="text-lg text-gray-800 font-medium capitalize">
                      {user?.gender || 'Not provided'}
                    </p>
                  </div>

                  {/* Address */}
                  <div className="space-y-2 md:col-span-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                      <MapPin className="h-4 w-4 text-rose-600" />
                      Delivery Address
                    </div>
                    <p className="text-lg text-gray-800 font-medium">{user?.address || 'Not provided'}</p>
                  </div>
                </div>

                {/* Account Metadata */}
                <div className="pt-6 mt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Account Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Account Created</span>
                      <p className="text-gray-800 font-medium mt-1">{formatDate(user?.created_at)}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Last Updated</span>
                      <p className="text-gray-800 font-medium mt-1">{formatDate(user?.updated_at)}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;

