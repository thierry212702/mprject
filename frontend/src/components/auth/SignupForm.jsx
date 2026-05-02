import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Loader } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const SignupForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { signup, isLoading } = useAuthStore();
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    const result = await signup(data);
    if (result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-white/80 mb-2">
          Full Name
        </label>
        <input
          {...register('fullName', { 
            required: 'Full name is required',
            minLength: {
              value: 2,
              message: 'Name must be at least 2 characters'
            }
          })}
          type="text"
          className="w-full backdrop-blur-md bg-glass-blue/10 border border-cyan-500/30 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/30 rounded-xl px-4 py-3 outline-none transition-all duration-300 text-white placeholder-white/40"
          placeholder="John Doe"
        />
        {errors.fullName && (
          <p className="mt-1 text-sm text-red-400">{errors.fullName.message}</p>
        )}
      </div>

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
              required: 'Password is required',
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters'
              }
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

      <button
        type="submit"
        disabled={isLoading}
        className="w-full relative overflow-hidden backdrop-blur-2xl bg-gradient-to-br from-glass-blue/30 via-glass-blue/10 to-transparent border border-cyan-400/30 shadow-2xl py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <Loader className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <UserPlus className="w-5 h-5" />
            <span>Create Account</span>
          </>
        )}
      </button>

      <p className="text-center text-white/60 text-sm">
        Already have an account?{' '}
        <Link to="/login" className="text-neon-cyan hover:text-electric-blue">
          Sign in
        </Link>
      </p>
    </form>
  );
};

export default SignupForm;