import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ParallaxBackground from '../components/common/ParallaxBackground';
import ContentCard from '../components/home/ContentCard';
import useWatchlistStore from '../store/watchlistStore';
import useAuthStore from '../store/authStore';

const WatchlistPage = () => {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const { watchlist, isLoading, fetchWatchlist } = useWatchlistStore();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAuth = async () => {
      const isAuth = await checkAuth();
      if (!isAuth) {
        navigate('/login');
      } else {
        fetchWatchlist();
      }
    };
    verifyAuth();
  }, []);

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
            className="mb-8"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Bookmark className="w-8 h-8 text-neon-cyan" />
              <h1 className="text-4xl md:text-5xl font-bold text-gradient-white">My Watchlist</h1>
            </div>
            <p className="text-white/60 text-lg">
              {watchlist.length} {watchlist.length === 1 ? 'title' : 'titles'} saved for later
            </p>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[2/3] rounded-2xl bg-glass-blue/30" />
                </div>
              ))}
            </div>
          ) : watchlist.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-3xl p-12 text-center"
            >
              <Bookmark className="w-16 h-16 text-white/30 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Your watchlist is empty</h2>
              <p className="text-white/60 mb-6">Start adding movies and shows to watch later!</p>
              <button 
                onClick={() => navigate('/movies')}
                className="glass-button px-8 py-3 inline-flex"
              >
                Browse Movies
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {watchlist.map((item, index) => (
                <ContentCard 
                  key={item._id} 
                  content={item.content || item} 
                  index={index} 
                />
              ))}
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default WatchlistPage;