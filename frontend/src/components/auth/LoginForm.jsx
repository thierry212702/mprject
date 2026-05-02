import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Loader } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    const result = await login(data);
    console.log('📤 Login result:', result);
    
    if (result.success) {
      // Force a small delay to ensure state is updated
      setTimeout(() => {
        const { user } = useAuthStore.getState();
        console.log('👤 User after login:', user);
        
        if (user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }, 100);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-white/80 mb-2">
          Email Address
        </label>
        <input
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address'
            }
          })}
          type="email"
          className="w-full backdrop-blur-md bg-glass-blue/10 border border-cyan-500/30 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/30 rounded-xl px-4 py-3 outline-none transition-all duration-300 text-white placeholder-white/40"
          placeholder="you@example.com"
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-white/80 mb-2">
          Password
        </label>
        <div className="relative">
          <input
            {...register('password', { 
              required: 'Password is required' 
            })}
            type={showPassword ? 'text' : 'password'}
            className="w-full backdrop-blur-md bg-glass-blue/10 border border-cyan-500/30 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/30 rounded-xl px-4 py-3 pr-10 outline-none transition-all duration-300 text-white placeholder-white/40"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
        )}
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center">
          <input type="checkbox" className="rounded border-cyan-500/30 bg-glass-blue/10" />
          <span className="ml-2 text-sm text-white/60">Remember me</span>
        </label>
        <Link to="/forgot-password" className="text-sm text-neon-cyan hover:text-electric-blue">
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full relative overflow-hidden backdrop-blur-2xl bg-gradient-to-br from-glass-blue/30 via-glass-blue/10 to-transparent border border-cyan-400/30 shadow-2xl py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <Loader className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <LogIn className="w-5 h-5" />
            <span>Sign In</span>
          </>
        )}
      </button>

      <p className="text-center text-white/60 text-sm">
        Don't have an account?{' '}
        <Link to="/signup" className="text-neon-cyan hover:text-electric-blue">
          Sign up
        </Link>
      </p>
    </form>
  );
};

export default LoginForm;