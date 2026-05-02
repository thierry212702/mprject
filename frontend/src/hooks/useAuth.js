import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

export const useAuth = (requireAuth = true) => {
  const { isAuthenticated, checkAuth, isLoading } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAuth = async () => {
      const isAuth = await checkAuth();
      
      if (requireAuth && !isAuth) {
        navigate('/login');
      } else if (!requireAuth && isAuth) {
        navigate('/dashboard');
      }
    };
    
    verifyAuth();
  }, [requireAuth, navigate, checkAuth]);

  return { isAuthenticated, isLoading };
};

export const useRequireAuth = () => useAuth(true);
export const useRequireGuest = () => useAuth(false);