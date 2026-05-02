import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SignupForm from '../components/auth/SignupForm';
import AuthLayout from '../components/auth/AuthLayout';
import useAuthStore from '../store/authStore';

const SignupPage = () => {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <AuthLayout
      title="Join StreamFlix"
      subtitle="Start your entertainment journey today"
    >
      <SignupForm />
    </AuthLayout>
  );
};

export default SignupPage;