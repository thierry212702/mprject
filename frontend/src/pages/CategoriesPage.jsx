import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Film, Tv, Play, Star,
  Sparkles, Rocket, Skull, Heart, Music, 
  Globe, Gamepad2, Users, Baby, Ghost,
  Drama, Laugh, Swords, Shield, Car, Filter
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ParallaxBackground from '../components/common/ParallaxBackground';
import useContentStore from '../store/contentStore';

const CategoriesPage = () => {
  const { contents, isLoading, fetchContents } = useContentStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [contentType, setContentType] = useState('all'); // 'all', 'movie', 'tv'
  const [allGenres, setAllGenres] = useState([]);

  useEffect(() => {
    fetchContents({ limit: 100 });
  }, []);

  useEffect(() => {
    if (contents.length > 0) {
      const genres = new Set();
      contents.forEach(item => {
        if (item.genre) {
          item.genre.forEach(g => genres.add(g));
        }
      });
      setAllGenres(['All', ...Array.from(genres).sort()]);
    }
  }, [contents]);

  const categoryIcons = {
    'Action': Swords,
    'Adventure': Globe,
    'Animation': Sparkles,
    'Comedy': Laugh,
    'Crime': Skull,
    'Documentary': Users,
    'Drama': Drama,
    'Family': Baby,
    'Fantasy': Sparkles,
    'History': Globe,
    'Horror': Ghost,
    'Music': Music,
    'Mystery': Skull,
    'Romance': Heart,
    'Science Fiction': Rocket,
    'Sci-Fi': Rocket,
    'Thriller': Skull,
    'War': Shield,
    'Western': Car,
    'Kids': Baby,
    'Reality': Users,
    'Game': Gamepad2,
  };

  const getCategoryIcon = (category) => {
    return categoryIcons[category] || Film;
  };

  // Filter by category AND content type
  const filteredContent = contents.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.genre?.includes(selectedCategory);
    const matchesType = contentType === 'all' || 
                       (contentType === 'movie' && item.type === 'movie') ||
                       (contentType === 'tv' && (item.type === 'series' || item.type === 'tv'));
    return matchesCategory && matchesType;
  });

  const movies = filteredContent.filter(c => c.type === 'movie');
  const tvShows = filteredContent.filter(c => c.type === 'series' || c.type === 'tv');

  return (
    <div className="min-h-screen bg-deep-blue">
      <ParallaxBackground />
      <Navbar />
      
      <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold text-gradient-white mb-4">Categories</h1>
            <p className="text-white/60 text-lg">Browse movies and TV shows by genre</p>
          </motion.div>

          {/* Content Type Filter */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => setContentType('all')}
              className={`glass-button px-6 py-2 flex items-center space-x-2 ${
                contentType === 'all' ? 'bg-neon-cyan/20 border-neon-cyan' : ''
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>All</span>
            </button>
            <button
              onClick={() => setContentType('movie')}
              className={`glass-button px-6 py-2 flex items-center space-x-2 ${
                contentType === 'movie' ? 'bg-neon-cyan/20 border-neon-cyan' : ''
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Movies Only</span>
            </button>
            <button
              onClick={() => setContentType('tv')}
              className={`glass-button px-6 py-2 flex items-center space-x-2 ${
                contentType === 'tv' ? 'bg-neon-cyan/20 border-neon-cyan' : ''
              }`}
            >
              <Tv className="w-4 h-4" />
              <span>TV Shows Only</span>
            </button>
          </div>

          {/* Category Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-10">
            {allGenres.map((genre) => {
              const Icon = getCategoryIcon(genre);
              const count = contents.filter(c => {
                const matchesGenre = genre === 'All' ? true : c.genre?.includes(genre);
                const matchesType = contentType === 'all' || 
                                   (contentType === 'movie' && c.type === 'movie') ||
                                   (contentType === 'tv' && (c.type === 'series' || c.type === 'tv'));
                return matchesGenre && matchesType;
              }).length;
              
              return (
                <motion.button
                  key={genre}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedCategory(genre)}
                  className={`glass-card p-4 rounded-xl transition-all ${
                    selectedCategory === genre 
                      ? 'border-neon-cyan bg-neon-cyan/10' 
                      : 'border-white/20 hover:border-neon-cyan/50'
                  }`}
                >
                  <Icon className={`w-6 h-6 mb-2 ${
                    selectedCategory === genre ? 'text-neon-cyan' : 'text-white/60'
                  }`} />
                  <h3 className={`font-medium ${
                    selectedCategory === genre ? 'text-white' : 'text-white/80'
                  }`}>
                    {genre}
                  </h3>
                  <p className="text-xs text-white/40 mt-1">{count} titles</p>
                </motion.button>
              );
            })}
          </div>

          {/* Selected Category Display */}
          {selectedCategory !== 'All' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                  {selectedCategory} {contentType === 'movie' ? 'Movies' : contentType === 'tv' ? 'TV Shows' : 'Content'}
                </h2>
                <Link 
                  to={contentType === 'movie' ? '/movies' : contentType === 'tv' ? '/tv-shows' : '/movies'}
                  className="text-neon-cyan hover:text-white"
                >
                  Browse All →
                </Link>
              </div>

              {filteredContent.length === 0 ? (
                <div className="glass-card-sharp p-8 text-center">
                  <Film className="w-12 h-12 text-white/30 mx-auto mb-3" />
                  <p className="text-white/60">No {selectedCategory} {contentType !== 'all' ? contentType : ''} content found</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filteredContent.slice(0, 10).map((item, index) => (
                    <ContentCard key={item._id} item={item} index={index} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All Categories Overview */}
          {selectedCategory === 'All' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card-sharp p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Film className="w-6 h-6 text-neon-cyan" />
                  <h2 className="text-xl font-bold text-white">Popular Movies</h2>
                </div>
                <div className="space-y-3">
                  {contents.filter(c => c.type === 'movie').slice(0, 5).map(item => (
                    <Link key={item._id} to={`/watch/${item._id}`} className="flex items-center space-x-3 p-2 hover:bg-white/5 rounded-lg">
                      <img src={item.posterUrl || 'https://via.placeholder.com/48x64'} alt={item.title} className="w-12 h-16 object-cover rounded" />
                      <div className="flex-1">
                        <p className="text-white font-medium">{item.title}</p>
                        <p className="text-white/50 text-sm">{item.releaseYear} • ★ {item.rating || 'N/A'}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
              
              <div className="glass-card-sharp p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Tv className="w-6 h-6 text-neon-cyan" />
                  <h2 className="text-xl font-bold text-white">Popular TV Shows</h2>
                </div>
                <div className="space-y-3">
                  {contents.filter(c => c.type === 'series' || c.type === 'tv').slice(0, 5).map(item => (
                    <Link key={item._id} to={`/watch/${item._id}`} className="flex items-center space-x-3 p-2 hover:bg-white/5 rounded-lg">
                      <img src={item.posterUrl || 'https://via.placeholder.com/48x64'} alt={item.title} className="w-12 h-16 object-cover rounded" />
                      <div className="flex-1">
                        <p className="text-white font-medium">{item.title}</p>
                        <p className="text-white/50 text-sm">{item.releaseYear} • ★ {item.rating || 'N/A'}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <Footer />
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
          <img src={item.posterUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-glass-blue to-deep-blue flex items-center justify-center">
            {item.type === 'movie' ? <Film className="w-12 h-12 text-white/20" /> : <Tv className="w-12 h-12 text-white/20" />}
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
        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs">
          {item.type === 'movie' ? <Film className="w-3 h-3" /> : <Tv className="w-3 h-3" />}
        </div>
      </div>
      <h3 className="text-white font-medium mt-2 group-hover:text-neon-cyan transition-colors line-clamp-1">
        {item.title}
      </h3>
      <p className="text-white/50 text-sm">{item.releaseYear}</p>
    </Link>
  </motion.div>
);

export default CategoriesPage;