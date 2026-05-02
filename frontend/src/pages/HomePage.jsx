import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Star, TrendingUp, Film, Tv } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ParallaxBackground from '../components/common/ParallaxBackground';
import useContentStore from '../store/contentStore';

const HomePage = () => {
  const { contents, isLoading, fetchContents } = useContentStore();
  const [trendingMixed, setTrendingMixed] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [popularShows, setPopularShows] = useState([]);

  useEffect(() => {
    fetchContents({ limit: 50 });
  }, []);

  useEffect(() => {
    if (contents.length > 0) {
      // Sort by rating and get mixed trending (movies + TV shows)
      const sorted = [...contents].sort((a, b) => (b.rating || 0) - (a.rating || 0));
      setTrendingMixed(sorted.slice(0, 8));
      
      // Get popular movies
      const movies = contents.filter(c => c.type === 'movie');
      setPopularMovies(movies.slice(0, 10));
      
      // Get popular TV shows
      const shows = contents.filter(c => c.type === 'series' || c.type === 'tv');
      setPopularShows(shows.slice(0, 10));
    }
  }, [contents]);

  const HeroSection = () => {
    const featured = trendingMixed[0] || {
      title: 'Welcome to StreamFlix',
      description: 'Discover thousands of movies and TV shows. Start streaming today!',
      posterUrl: null,
      rating: '4.9',
      releaseYear: '2024',
    };

    return (
      <div className="relative w-full h-[85vh] overflow-hidden">
        <div className="absolute inset-0">
          {featured.posterUrl ? (
            <img
              src={featured.posterUrl}
              alt={featured.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-deep-blue via-dark-slate to-ocean-blue" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-deep-blue via-deep-blue/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-deep-blue via-transparent to-transparent" />
        </div>

        <div className="relative z-10 h-full flex items-center">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-3xl"
            >
              <div className="inline-flex items-center space-x-2 glass px-4 py-2 rounded-lg mb-6">
                <TrendingUp className="w-4 h-4 text-neon-cyan" />
                <span className="text-sm">#1 Trending Today</span>
              </div>

              <h1 className="text-5xl md:text-7xl font-bold mb-4">
                <span className="text-gradient-white">{featured.title}</span>
              </h1>

              <p className="text-lg text-white/70 mb-6 max-w-2xl">
                {featured.description}
              </p>

              <div className="flex items-center space-x-6 mb-8">
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="text-white font-semibold">{featured.rating || '4.9'}</span>
                </div>
                <span className="text-white/50">{featured.releaseYear}</span>
                <span className="text-white/50 capitalize">{featured.type}</span>
              </div>

              <div className="flex space-x-4">
                <Link to={featured._id ? `/watch/${featured._id}` : '/movies'}>
                  <button className="glass-button flex items-center space-x-2 px-8 py-4">
                    <Play className="w-5 h-5 fill-current" />
                    <span>Watch Now</span>
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  };

  const ContentCard = ({ item, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -5 }}
    >
      <Link to={`/watch/${item._id}`} className="group block">
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden glass-card">
          {item.posterUrl ? (
            <img
              src={item.posterUrl}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-glass-blue to-deep-blue flex items-center justify-center">
              {item.type === 'movie' ? (
                <Film className="w-12 h-12 text-white/20" />
              ) : (
                <Tv className="w-12 h-12 text-white/20" />
              )}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="glass-button p-3 rounded-full">
              <Play className="w-5 h-5 fill-current" />
            </div>
          </div>
          {item.rating && (
            <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-yellow-400">
              ★ {item.rating}
            </div>
          )}
          <div className="absolute top-2 left-2">
            {item.type === 'movie' ? (
              <Film className="w-4 h-4 text-white/60" />
            ) : (
              <Tv className="w-4 h-4 text-white/60" />
            )}
          </div>
        </div>
        <h3 className="text-white font-medium mt-2 group-hover:text-neon-cyan transition-colors line-clamp-1">
          {item.title}
        </h3>
        <p className="text-white/50 text-sm">{item.releaseYear}</p>
      </Link>
    </motion.div>
  );

  return (
    <div className="relative min-h-screen">
      <ParallaxBackground />
      <Navbar />
      
      <main className="relative z-10">
        <HeroSection />

        <div className="px-4 sm:px-6 lg:px-8 pb-12">
          <div className="max-w-7xl mx-auto">
            {/* Trending Now - Mixed Movies & TV Shows */}
            {trendingMixed.length > 0 && (
              <section className="py-8">
                <div className="flex items-center space-x-3 mb-6">
                  <TrendingUp className="w-7 h-7 text-neon-cyan" />
                  <h2 className="text-2xl md:text-3xl font-bold text-gradient-white">Trending Now</h2>
                </div>
                
                {isLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="aspect-[2/3] rounded-lg bg-glass-blue/30" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {trendingMixed.map((item, index) => (
                      <ContentCard key={item._id} item={item} index={index} />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Popular Movies */}
            {popularMovies.length > 0 && (
              <section className="py-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <Film className="w-7 h-7 text-neon-cyan" />
                    <h2 className="text-2xl md:text-3xl font-bold text-gradient-white">Popular Movies</h2>
                  </div>
                  <Link to="/movies" className="text-neon-cyan hover:text-white transition-colors">
                    View All →
                  </Link>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {popularMovies.slice(0, 5).map((item, index) => (
                    <ContentCard key={item._id} item={item} index={index} />
                  ))}
                </div>
              </section>
            )}

            {/* Popular TV Shows */}
            {popularShows.length > 0 && (
              <section className="py-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <Tv className="w-7 h-7 text-neon-cyan" />
                    <h2 className="text-2xl md:text-3xl font-bold text-gradient-white">Popular TV Shows</h2>
                  </div>
                  <Link to="/tv-shows" className="text-neon-cyan hover:text-white transition-colors">
                    View All →
                  </Link>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {popularShows.slice(0, 5).map((item, index) => (
                    <ContentCard key={item._id} item={item} index={index} />
                  ))}
                </div>
              </section>
            )}

            {/* Empty State */}
            {!isLoading && contents.length === 0 && (
              <div className="glass-card rounded-xl p-12 text-center">
                <Film className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">No content yet</h2>
                <p className="text-white/60 mb-6">Add movies and TV shows through the admin panel</p>
                <Link to="/admin" className="glass-button inline-flex items-center space-x-2">
                  <Play className="w-4 h-4" />
                  <span>Go to Admin Panel</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default HomePage;