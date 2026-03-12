import React, { createContext, useContext, useState, useEffect } from 'react';

// Import citizen storage utilities
const getCitizensFromStorage = () => {
  try {
    const stored = localStorage.getItem('nagar_seva_citizens');
    if (stored) {
      const data = JSON.parse(stored);
      return data.citizens || [];
    }
  } catch (error) {
    console.error('Error reading citizens from storage:', error);
  }
  return [];
};

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Mock users database
const USERS = {
  citizen: [
    { id: 'c1', username: 'rahul', password: 'citizen123', name: 'Rahul Verma', role: 'citizen' },
    { id: 'c2', username: 'sneha', password: 'citizen123', name: 'Sneha Kapoor', role: 'citizen' },
    { id: 'c3', username: 'demo', password: 'demo', name: 'Demo User', role: 'citizen' },
  ],
  admin: [
    { id: 'a1', username: 'admin', password: 'admin123', name: 'Municipal Admin', role: 'admin' },
    { id: 'a2', username: 'supervisor', password: 'super123', name: 'Supervisor', role: 'admin' },
  ],
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for saved session
    const savedUser = localStorage.getItem('nagar_seva_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem('nagar_seva_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (username, password, role) => {
    // If citizen login, check both hardcoded users and registered citizens
    if (role === 'citizen') {
      // First check hardcoded demo users
      const demoUserList = USERS[role] || [];
      const demoUser = demoUserList.find(
        (u) => u.username === username && u.password === password
      );

      if (demoUser) {
        const userData = {
          id: demoUser.id,
          name: demoUser.name,
          username: demoUser.username,
          role: demoUser.role,
        };
        
        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem('nagar_seva_user', JSON.stringify(userData));
        return { success: true, user: userData };
      }

      // Then check registered citizens (try email as login)
      const registeredCitizens = getCitizensFromStorage();
      const registeredUser = registeredCitizens.find(
        (c) => c.email === username && c.password === password
      );

      if (registeredUser) {
        const userData = {
          id: 'registered_' + registeredUser.email.split('@')[0],
          name: registeredUser.fullname,
          email: registeredUser.email,
          role: 'citizen',
        };
        
        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem('nagar_seva_user', JSON.stringify(userData));
        return { success: true, user: userData };
      }

      return { success: false, message: 'Invalid credentials' };
    }

    // For admin login, only check hardcoded users
    const userList = USERS[role] || [];
    const foundUser = userList.find(
      (u) => u.username === username && u.password === password
    );

    if (foundUser) {
      const userData = {
        id: foundUser.id,
        name: foundUser.name,
        username: foundUser.username,
        role: foundUser.role,
      };
      
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('nagar_seva_user', JSON.stringify(userData));
      return { success: true, user: userData };
    }

    return { success: false, message: 'Invalid credentials' };
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('nagar_seva_user');
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    isCitizen: user?.role === 'citizen',
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
