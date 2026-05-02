import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Crown, Clock, Heart, Settings, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ParallaxBackground from '../components/common/ParallaxBackground';

const DashboardPage = () => {
  const { user, isAuthenticated, checkAuth } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAuth = async () => {
      const isAuth = await checkAuth();
      if (!isAuth) {
        navigate('/login');
      }
    };
    verifyAuth();
  }, [checkAuth, navigate]);

  if (!isAuthenticated) return null;

  return (
    <div className="relative min-h-screen">
      <ParallaxBackground />
      <Navbar />
      
      <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-sharp rounded-3xl p-8 mb-8"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-r from-neon-cyan to-electric-blue p-0.5">
                  <div className="w-full h-full rounded-full bg-deep-blue flex items-center justify-center overflow-hidden">
                    {user?.profilePic ? (
                      <img src={user.profilePic} alt={user.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-white" />
                    )}
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gradient-white mb-2">
                    Welcome back, {user?.fullName}!
                  </h1>
                  <p className="text-white/60">{user?.email}</p>
                </div>
              </div>
              
              {/* Admin Quick Access Button */}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="glass-button flex items-center space-x-2 bg-neon-cyan/20 border-neon-cyan"
                >
                  <Shield className="w-5 h-5" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </div>
          </motion.div>

          {/* Rest of dashboard content... */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card-sharp rounded-2xl p-6"
            >
              <Crown className="w-8 h-8 text-yellow-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Subscription</h3>
              <p className="text-3xl font-bold text-white capitalize">
                {user?.subscription?.plan || 'free'}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card-sharp rounded-2xl p-6"
            >
              <Clock className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Member Since</h3>
              <p className="text-xl font-bold text-white">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card-sharp rounded-2xl p-6"
            >
              <Heart className="w-8 h-8 text-red-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Role</h3>
              <p className="text-xl font-bold text-white capitalize">
                {user?.role || 'user'}
              </p>
            </motion.div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default DashboardPage;