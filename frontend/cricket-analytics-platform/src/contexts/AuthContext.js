// contexts/AuthContext.js
import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_BASE_URL = 'http://localhost:8080/api/cricket';

  const login = async (username, password) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(`${API_BASE_URL}/login`, {
        username,
        password
      });

      const userData = response.data;
      setUser({
        id: userData.id,
        name: `${userData.firstName} ${userData.lastName}`,
        username: userData.username,
        email: userData.email,
        role: userData.role
      });

      // Store token if needed (assuming JWT is returned)
      if (userData.token) {
        localStorage.setItem('token', userData.token);
      }

      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(`${API_BASE_URL}/register`, userData);

      const newUser = response.data;
      setUser({
        id: newUser.id,
        name: `${newUser.firstName} ${newUser.lastName}`,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      });

      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Registration failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  const checkUsername = async (username) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/check-username`, {
        params: { username }
      });
      return response.data.exists;
    } catch (err) {
      return false;
    }
  };

  const checkEmail = async (email) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/check-email`, {
        params: { email }
      });
      return response.data.exists;
    } catch (err) {
      return false;
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    checkUsername,
    checkEmail,
    loading,
    error
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
