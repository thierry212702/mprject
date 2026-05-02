import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Play, Film, Tv } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import useContentStore from '../store/contentStore';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(query);
  const { contents, isLoading, searchContent } = useContentStore();

  useEffect(() => {
    if (query) {
      searchContent(query);
    }
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput });
    }
  };

  return (
    <div className="min-h-screen bg-deep-blue">
      <Navbar />
      
      <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold text-gradient-white mb-4">Search</h1>
            
            <form onSubmit={handleSearch} className="max-w-2xl">
              <div className="relative">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search movies, TV shows..."
                  className="glass-input pl-12 pr-4 py-4 text-lg"
                  autoFocus
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neon-cyan" />
              </div>
            </form>
          </motion.div>

          {query && (
            <div>
              <p className="text-white/60 mb-6">
                {contents.length} results for "{query}"
              </p>

              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-[2/3] rounded-lg bg-glass-blue/30" />
                    </div>
                  ))}
                </div>
              ) : contents.length === 0 ? (
                <div className="glass-card rounded-xl p-12 text-center">
                  <Search className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-white mb-2">No results found</h2>
                  <p className="text-white/60">Try a different search term</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {contents.map((item, index) => (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link to={`/watch/${item._id}`} className="group block">
                        <div className="relative aspect-[2/3] rounded-lg overflow-hidden">
                          {item.posterUrl ? (
                            <img
                              src={item.posterUrl}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-glass-blue flex items-center justify-center">
                              {item.type === 'movie' ? (
                                <Film className="w-12 h-12 text-white/30" />
                              ) : (
                                <Tv className="w-12 h-12 text-white/30" />
                              )}
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="glass-button p-4 rounded-full">
                              <Play className="w-6 h-6 fill-current" />
                            </div>
                          </div>
                        </div>
                        <h3 className="text-white font-medium mt-2 group-hover:text-neon-cyan transition-colors line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="text-white/50 text-sm">
                          {item.releaseYear} • {item.type}
                        </p>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default SearchPage;