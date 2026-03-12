import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, MapPin, Sparkles, Users, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_CREDENTIALS } from '../data/mockData';

const CitizenLogin = () => {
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

    // Simulate API call delay
    setTimeout(() => {
      const result = login(formData.username, formData.password, 'citizen');
      
      if (result.success) {
        navigate('/citizen/home');
      } else {
        setError('Invalid username or password');
      }
      setIsLoading(false);
    }, 800);
  };

  const handleDemoLogin = () => {
    setFormData(DEMO_CREDENTIALS.citizen);
    setTimeout(() => {
      const result = login(DEMO_CREDENTIALS.citizen.username, DEMO_CREDENTIALS.citizen.password, 'citizen');
      if (result.success) {
        navigate('/citizen/home');
      }
    }, 500);
  };

  const features = [
    { icon: MapPin, title: 'Easy Reporting', desc: 'Report issues in 3 simple steps' },
    { icon: Sparkles, title: 'Earn Rewards', desc: 'Get points and unlock badges' },
    { icon: TrendingUp, title: 'Track Progress', desc: 'Monitor issue resolution in real-time' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full lg:w-1/2 flex items-center justify-center p-8 relative overflow-hidden"
      >
        {/* Animated background elements */}
        <div className="absolute inset-0 pattern-dots opacity-10"></div>
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-r from-primary/20 to-accent/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"
        />

        <div className="w-full max-w-md relative z-10">
          {/* Logo */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-3xl mb-4 shadow-2xl">
              <MapPin className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gradient mb-2">NAGAR-SEVA</h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">Citizen Portal</p>
          </motion.div>

          {/* Welcome Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold mb-2">Welcome Back!</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Sign in to report issues and make your city better
            </p>
          </motion.div>

          {/* Login Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 dark:bg-red-900/20 border-2 border-red-500 text-red-700 dark:text-red-400 px-6 py-4 rounded-2xl text-center font-semibold"
              >
                {error}
              </motion.div>
            )}

            {/* Username Field */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                Username or Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="input-field pl-12"
                  placeholder="Enter username or registered email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field pl-12 pr-12"
                  placeholder="Enter your password"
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
              className="btn-primary w-full shimmer-button disabled:opacity-50 disabled:cursor-not-allowed text-xl"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-6 h-6 border-3 border-white border-t-transparent rounded-full"
                  />
                  <span>Signing In...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </motion.button>

            {/* Demo Login Button */}
            <motion.button
              type="button"
              onClick={handleDemoLogin}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-outline w-full text-lg"
            >
              <Sparkles className="w-5 h-5 inline mr-2" />
              Try Demo Account
            </motion.button>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-gray-200 dark:border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gray-50 dark:bg-gray-900 text-gray-500 font-semibold">
                  Demo Credentials
                </span>
              </div>
            </div>

            {/* Demo Credentials */}
            <div className="glass-card p-4 rounded-2xl text-sm">
              <p className="text-gray-600 dark:text-gray-400 mb-2 font-semibold">
                <Users className="w-4 h-4 inline mr-1" />
                Demo Credentials:
              </p>
              <div className="space-y-1 font-mono text-xs">
                <p><strong>Username:</strong> demo</p>
                <p><strong>Password:</strong> demo</p>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-300 dark:border-gray-600">
                <p className="text-gray-600 dark:text-gray-400 text-xs font-semibold">
                  💡 Registered users can login with their email!
                </p>
              </div>
            </div>

            {/* Registration Link */}
            <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-gray-600 dark:text-gray-400">
                New to NAGAR-SEVA?{' '}
                <Link
                  to="/citizen-register"
                  className="text-primary dark:text-accent font-bold hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </div>

            {/* Admin Link */}
            <div className="text-center pt-4">
              <p className="text-gray-600 dark:text-gray-400">
                Municipal Staff?{' '}
                <Link
                  to="/admin-login"
                  className="text-primary dark:text-accent font-bold hover:underline"
                >
                  Admin Login
                </Link>
              </p>
            </div>
          </motion.form>
        </div>
      </motion.div>

      {/* Right Panel - Feature Showcase */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-blue-600 to-accent p-12 items-center justify-center relative overflow-hidden"
      >
        {/* Animated background */}
        <div className="absolute inset-0 pattern-grid opacity-10"></div>
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 right-20 w-32 h-32 bg-white/10 rounded-full blur-2xl"
        />
        <motion.div
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 left-20 w-40 h-40 bg-white/10 rounded-full blur-2xl"
        />

        <div className="relative z-10 text-white max-w-md">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-5xl font-bold mb-6"
          >
            Make Your City Better
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-xl text-blue-100 mb-12"
          >
            Report civic issues, earn rewards, and contribute to a cleaner, safer community.
          </motion.p>

          {/* Features */}
          <div className="space-y-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="flex items-start gap-4 bg-white/10 backdrop-blur-sm p-6 rounded-2xl hover:bg-white/20 transition-all duration-300"
              >
                <div className="p-3 bg-white/20 rounded-xl">
                  <feature.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">{feature.title}</h3>
                  <p className="text-blue-100">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="mt-12 grid grid-cols-3 gap-6"
          >
            <div className="text-center">
              <div className="text-4xl font-bold mb-1">10K+</div>
              <div className="text-blue-200 text-sm">Issues Resolved</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-1">5K+</div>
              <div className="text-blue-200 text-sm">Active Citizens</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-1">98%</div>
              <div className="text-blue-200 text-sm">Satisfaction</div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default CitizenLogin;
