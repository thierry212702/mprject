import { motion } from 'framer-motion';
import { Play, Star, Bookmark, BookmarkCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import useWatchlistStore from '../../store/watchlistStore';
import useAuthStore from '../../store/authStore';

const ContentCard = ({ content, index }) => {
  const { isAuthenticated } = useAuthStore();
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlistStore();
  
  const inWatchlist = isInWatchlist(content._id);

  const handleWatchlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    
    if (inWatchlist) {
      removeFromWatchlist(content._id);
    } else {
      addToWatchlist(content._id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -10 }}
      className="group cursor-pointer"
    >
      <Link to={`/watch/${content._id}`}>
        <div className="relative aspect-[2/3] rounded-2xl overflow-hidden water-glass">
          <img
            src={content.posterUrl || `https://images.pexels.com/photos/${7991579 + index}/pexels-photo-${7991579 + index}.jpeg`}
            alt={content.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-deep-blue via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className="absolute inset-0 glass opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="glass-button p-4 rounded-full">
              <Play className="w-6 h-6 fill-current" />
            </div>
          </div>

          <button
            onClick={handleWatchlistToggle}
            className="absolute top-3 right-3 glass p-2 rounded-full hover:scale-110 transition-transform"
          >
            {inWatchlist ? (
              <BookmarkCheck className="w-4 h-4 text-neon-cyan fill-current" />
            ) : (
              <Bookmark className="w-4 h-4 text-white" />
            )}
          </button>

          <div className="absolute top-3 left-3 glass px-3 py-1.5 rounded-full flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm font-semibold">{content.rating || '4.5'}</span>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-white font-semibold text-lg group-hover:text-neon-cyan transition-colors line-clamp-1">
            {content.title}
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-white/60 text-sm">{content.releaseYear || '2024'}</span>
            <span className="text-white/30">•</span>
            <span className="text-white/60 text-sm capitalize">{content.type || 'Movie'}</span>
            {content.duration && (
              <>
                <span className="text-white/30">•</span>
                <span className="text-white/60 text-sm">{content.duration} min</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ContentCard;