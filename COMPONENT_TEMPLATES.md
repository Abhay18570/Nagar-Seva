# COMPONENT TEMPLATES

If you're missing any components, use these templates:

## CitizenLayout.jsx (src/components/CitizenLayout.jsx)

```jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, MapPin, Award, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useIssues } from '../context/IssueContext';
import Toast from './Toast';

const CitizenLayout = ({ children }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { getCitizenData } = useIssues();
  const citizenData = getCitizenData(user?.id);

  const navItems = [
    { path: '/citizen/home', icon: Home, label: 'Home' },
    { path: '/citizen/report', icon: MapPin, label: 'Report' },
    { path: '/citizen/badges', icon: Award, label: 'Badges' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen">
      <header className="glass-card border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="gradient-bg p-2 rounded-xl">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">NAGAR-SEVA</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Citizen Portal</p>
              </div>
            </div>

            <nav className="flex items-center gap-2">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <item.icon className="w-5 h-5" />
                  <span className="hidden sm:inline font-medium">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <div className="glass-card px-4 py-2 rounded-xl hidden sm:block">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-primary">{citizenData?.points || 0}</span>
                  <span className="text-xs text-gray-500">pts</span>
                </div>
              </div>
              
              <button
                onClick={toggleTheme}
                className="p-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5" />}
              </button>

              <button
                onClick={handleLogout}
                className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>{children}</main>
      <Toast />
    </div>
  );
};

export default CitizenLayout;
```

## AdminLayout.jsx (src/components/AdminLayout.jsx)

```jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Toast from './Toast';

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  return (
    <div className="min-h-screen">
      <header className="glass-card border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="gradient-bg p-2 rounded-xl">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">NAGAR-SEVA</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Admin Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold">Welcome, {user?.name}</span>
              
              <button
                onClick={toggleTheme}
                className="p-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5" />}
              </button>

              <button
                onClick={handleLogout}
                className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>{children}</main>
      <Toast />
    </div>
  );
};

export default AdminLayout;
```

## Toast.jsx (src/components/Toast.jsx)

```jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useIssues } from '../context/IssueContext';

const Toast = () => {
  const { notifications, removeNotification } = useIssues();

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'success':
        return 'border-green-500 bg-green-50 dark:bg-green-900/20';
      case 'error':
        return 'border-red-500 bg-red-50 dark:bg-red-900/20';
      default:
        return 'border-blue-500 bg-blue-50 dark:bg-blue-900/20';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            className={`flex items-center gap-3 px-6 py-4 rounded-2xl border-l-4 shadow-2xl backdrop-blur-sm ${getColor(notification.type)} min-w-[320px]`}
          >
            {getIcon(notification.type)}
            <p className="flex-1 font-semibold text-gray-800 dark:text-gray-200">
              {notification.message}
            </p>
            <button
              onClick={() => removeNotification(notification.id)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
```

## For other missing components:

Create placeholder files in the appropriate directory. Most page components can follow this pattern:

```jsx
import React from 'react';
import { motion } from 'framer-motion';

const ComponentName = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-gradient mb-4">
          Component Name
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          This component is under construction
        </p>
      </motion.div>
    </div>
  );
};

export default ComponentName;
```

Save this file with the correct component name in the correct directory based on the import path shown in errors.
