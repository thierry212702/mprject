import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from '../lib/axios';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      signup: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await axios.post('/auth/signup', userData);
          const { token, ...user } = response.data;
          
          console.log('✅ Signup - User role:', user.role);
          
          localStorage.setItem('token', token);
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
          
          toast.success('Account created successfully!');
          return { success: true, data: response.data };
        } catch (error) {
          const message = error.response?.data?.message || 'Signup failed';
          set({ error: message, isLoading: false });
          toast.error(message);
          return { success: false, error: message };
        }
      },

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await axios.post('/auth/login', credentials);
          console.log('📦 Login response:', response.data);
          
          // Handle different response structures
          let token, user;
          if (response.data.token && response.data.user) {
            token = response.data.token;
            user = response.data.user;
          } else if (response.data.token) {
            token = response.data.token;
            user = response.data;
            delete user.token;
          } else {
            token = response.data.token || response.data.accessToken;
            user = response.data;
          }
          
          console.log('✅ Login - User role:', user.role, 'Email:', user.email);
          
          localStorage.setItem('token', token);
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
          
          toast.success('Welcome back!');
          return { success: true, data: response.data };
        } catch (error) {
          const message = error.response?.data?.message || 'Invalid credentials';
          set({ error: message, isLoading: false });
          toast.error(message);
          return { success: false, error: message };
        }
      },

      logout: async () => {
        try {
          await axios.post('/auth/logout');
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          localStorage.removeItem('token');
          set({ user: null, token: null, isAuthenticated: false });
          toast.success('Logged out successfully');
        }
      },

      checkAuth: async () => {
        const token = localStorage.getItem('token');
        console.log('🔍 checkAuth - Token exists:', !!token);
        
        if (!token) {
          set({ user: null, isAuthenticated: false });
          return false;
        }

        try {
          const response = await axios.get('/auth/check');
          console.log('📦 Auth check response:', response.data);
          
          // Handle different response structures
          let userData;
          if (response.data.user) {
            userData = response.data.user;
          } else if (response.data.email) {
            userData = response.data;
          } else {
            console.error('❌ Unexpected response structure:', response.data);
            throw new Error('Invalid response structure');
          }
          
          console.log('✅ Auth Check - Role:', userData.role, 'Email:', userData.email);
          
          set({ 
            user: userData, 
            token,
            isAuthenticated: true 
          });
          
          return true;
        } catch (error) {
          console.error('❌ Auth check failed:', error.response?.data || error.message);
          localStorage.removeItem('token');
          set({ user: null, token: null, isAuthenticated: false });
          return false;
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);

export default useAuthStore;