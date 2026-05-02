import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Play, Tv, Filter } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import useContentStore from '../store/contentStore';

const TVShowsPage = () => {
  const navigate = useNavigate();
  const { contents, isLoading, fetchContents } = useContentStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  useEffect(() => {
    fetchContents({ type: 'series', limit: 50 });
  }, []);

  const tvShows = contents.filter(c => c.type === 'series' || c.type === 'tv');
  const genres = ['All', ...new Set(tvShows.flatMap(s => s.genre || []))];
  
  const filteredShows = tvShows.filter(show => {
    const matchesSearch = show.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || show.genre?.includes(selectedGenre);
    return matchesSearch && matchesGenre;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-deep-blue">
      <Navbar />
      
      <div className="pt-20 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Tv className="w-8 h-8 text-neon-cyan" />
              <h1 className="text-4xl font-bold text-gradient-white">TV Shows</h1>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4">
              <form onSubmit={handleSearch} className="flex-1">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search TV shows..."
                    className="glass-input pl-10 pr-4 py-3 w-full"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                </div>
              </form>
              
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="glass-input w-full md:w-48"
              >
                {genres.map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[2/3] rounded-lg bg-glass-blue/30" />
                  <div className="mt-2 h-4 bg-glass-blue/30 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {filteredShows.map((show, index) => (
                <motion.div
                  key={show._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ y: -5 }}
                >
                  <Link to={`/watch/${show._id}`} className="group block">
                    <div className="relative aspect-[2/3] rounded-lg overflow-hidden glass-card">
                      {show.posterUrl ? (
                        <img
                          src={show.posterUrl}
                          alt={show.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-glass-blue to-deep-blue flex items-center justify-center">
                          <Tv className="w-12 h-12 text-white/20" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="glass-button p-3 rounded-full">
                          <Play className="w-5 h-5 fill-current" />
                        </div>
                      </div>
                      {show.rating && (
                        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-yellow-400">
                          ★ {show.rating}
                        </div>
                      )}
                    </div>
                    <h3 className="text-white font-medium mt-2 group-hover:text-neon-cyan transition-colors line-clamp-1">
                      {show.title}
                    </h3>
                    <p className="text-white/50 text-sm">{show.releaseYear}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default TVShowsPage;