import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, MapPin, Award, LogOut, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useIssues } from '../context/IssueContext';
import Toast from './Toast';

const CitizenLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { getCitizenData } = useIssues();
  const citizenData = getCitizenData(user?.id, user?.email);

  // Get display name from user
  const displayName = user?.name || user?.username || 'User';

  const navItems = [
    { path: '/citizen/home', icon: Home, label: 'Home' },
    { path: '/citizen/report', icon: MapPin, label: 'Report' },
    { path: '/citizen/badges', icon: Award, label: 'Badges' },
  ];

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
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <motion.button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-semibold ${
                      isActive
                        ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </motion.button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <div className="glass-card px-4 py-2 rounded-xl flex items-center gap-3">
                <div className="hidden sm:block">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Welcome</p>
                  <p className="font-bold text-primary">{displayName}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
              </div>

              <div className="glass-card px-4 py-2 rounded-xl hidden sm:block">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-primary text-xl">{citizenData?.points || 0}</span>
                  <span className="text-xs text-gray-500">pts</span>
                </div>
              </div>
              
              <button onClick={toggleTheme} className="p-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:scale-110 transition-transform">
                {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5" />}
              </button>

              <button onClick={() => { logout(); navigate('/'); }} className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 hover:scale-110 transition-transform">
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
