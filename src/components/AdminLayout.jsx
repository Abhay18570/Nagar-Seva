import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, Shield, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Toast from './Toast';

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/view-contractors', label: 'View All Contractors', icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="glass-card border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="gradient-bg p-2 rounded-xl shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">NAGAR-SEVA</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Admin Command Center</p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-2">
              {navItems.map(item => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                        : 'bg-white/60 text-gray-700 hover:bg-gray-100 dark:bg-gray-800/70 dark:text-gray-300 dark:hover:bg-gray-800'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-4">
              <div className="glass-card px-4 py-2 rounded-xl hidden sm:block">
                <span className="text-sm font-semibold">Welcome, <span className="text-primary">{user?.name}</span></span>
              </div>
              
              <button onClick={toggleTheme} className="p-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:scale-110 transition-transform">
                {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5" />}
              </button>

              <button onClick={() => { logout(); navigate('/admin-login'); }} className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 hover:scale-110 transition-transform">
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
