import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, Eye, EyeOff, User, BarChart3, Clock, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_CREDENTIALS } from '../data/mockData';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      const result = login(formData.username, formData.password, 'admin');
      
      if (result.success) {
        navigate('/admin/dashboard');
      } else {
        setError('Invalid credentials. Admin access only.');
      }
      setIsLoading(false);
    }, 800);
  };

  const handleDemoLogin = () => {
    setFormData(DEMO_CREDENTIALS.admin);
    setTimeout(() => {
      const result = login(DEMO_CREDENTIALS.admin.username, DEMO_CREDENTIALS.admin.password, 'admin');
      if (result.success) {
        navigate('/admin/dashboard');
      }
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden p-4">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-primary to-gray-900"></div>
      <div className="absolute inset-0 pattern-grid opacity-5"></div>
      
      {/* Floating orbs */}
      <motion.div
        animate={{
          x: [0, 100, 0],
          y: [0, -100, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-20 left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"
      />
      <motion.div
        animate={{
          x: [0, -100, 0],
          y: [0, 100, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
      />

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-6xl"
      >
        <div className="grid md:grid-cols-2 gap-0 glass-card rounded-3xl overflow-hidden shadow-2xl">
          {/* Left Side - Branding */}
          <div className="bg-gradient-to-br from-primary via-blue-700 to-accent p-12 text-white relative overflow-hidden">
            <div className="absolute inset-0 pattern-dots opacity-10"></div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="relative z-10"
            >
              {/* Logo */}
              <div className="flex items-center gap-3 mb-8">
                <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                  <Shield className="w-10 h-10" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">NAGAR-SEVA</h1>
                  <p className="text-blue-200">Command Center</p>
                </div>
              </div>

              <h2 className="text-4xl font-bold mb-4">
                Admin Dashboard
              </h2>
              <p className="text-xl text-blue-100 mb-12">
                Manage civic issues, assign workers, and monitor city infrastructure with powerful admin tools.
              </p>

              {/* Features */}
              <div className="space-y-4">
                {[
                  { icon: BarChart3, text: 'Real-time Analytics Dashboard' },
                  { icon: Clock, text: 'Efficient Issue Management' },
                  { icon: CheckCircle, text: 'Track Resolution Progress' },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center gap-3 bg-white/10 backdrop-blur-sm p-4 rounded-xl"
                  >
                    <item.icon className="w-6 h-6" />
                    <span className="text-lg">{item.text}</span>
                  </motion.div>
                ))}
              </div>

              {/* Security Badge */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-12 inline-flex items-center gap-2 bg-green-500/20 backdrop-blur-sm px-6 py-3 rounded-full border-2 border-green-400/50"
              >
                <Shield className="w-5 h-5 text-green-400" />
                <span className="text-green-100 font-semibold">Secure Admin Access</span>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Side - Login Form */}
          <div className="p-12 bg-white dark:bg-gray-800">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="text-3xl font-bold mb-2">Welcome Back</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Sign in to access the admin dashboard
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-red-50 dark:bg-red-900/20 border-2 border-red-500 text-red-700 dark:text-red-400 px-6 py-4 rounded-2xl text-center font-semibold flex items-center gap-2"
                  >
                    <Shield className="w-5 h-5" />
                    {error}
                  </motion.div>
                )}

                {/* Username */}
                <div>
                  <label className="block text-sm font-bold mb-3 text-gray-700 dark:text-gray-300">
                    Admin Username
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="input-field pl-12"
                      placeholder="Enter admin username"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-bold mb-3 text-gray-700 dark:text-gray-300">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="input-field pl-12 pr-12"
                      placeholder="Enter admin password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Login Button */}
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary w-full text-xl shimmer-button disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-3">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-6 h-6 border-3 border-white border-t-transparent rounded-full"
                      />
                      <span>Authenticating...</span>
                    </div>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Shield className="w-5 h-5" />
                      Secure Login
                    </span>
                  )}
                </motion.button>

                {/* Demo Button */}
                <motion.button
                  type="button"
                  onClick={handleDemoLogin}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-outline w-full text-lg"
                >
                  Use Demo Admin Account
                </motion.button>

                {/* Demo Credentials */}
                <div className="glass-card p-5 rounded-2xl border-2 border-primary/20">
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">
                    <Shield className="w-4 h-4 inline mr-1" />
                    Demo Admin Credentials:
                  </p>
                  <div className="space-y-2 font-mono text-sm bg-gray-100 dark:bg-gray-900 p-3 rounded-xl">
                    <p><strong>Username:</strong> admin</p>
                    <p><strong>Password:</strong> admin123</p>
                  </div>
                </div>

                {/* Citizen Link */}
                <div className="text-center pt-4 border-t-2 border-gray-200 dark:border-gray-700">
                  <p className="text-gray-600 dark:text-gray-400">
                    Not an admin?{' '}
                    <Link
                      to="/"
                      className="text-primary dark:text-accent font-bold hover:underline"
                    >
                      Citizen Login
                    </Link>
                  </p>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Security Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/80 text-sm flex items-center gap-2"
      >
        <Shield className="w-4 h-4" />
        <span>Secured with end-to-end encryption</span>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
