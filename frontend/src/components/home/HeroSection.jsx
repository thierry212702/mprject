import { motion } from 'framer-motion';
import { Play, Info, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg"
          alt="Hero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-deep-blue via-deep-blue/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-blue via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-4">
              <span className="text-gradient-white">Beyond</span>
              <br />
              <span className="text-white">The Horizon</span>
            </h1>

            <p className="text-xl text-white/70 mb-6">
              Experience the next generation of entertainment. 
              Stream unlimited content in stunning 4K quality.
            </p>

            <div className="flex items-center space-x-4 mb-8">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="text-white font-semibold">4.9</span>
              </div>
              <span className="text-white/50">IMDb 8.7</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/watch/1">
                <button className="glass-button flex items-center space-x-2">
                  <Play className="w-5 h-5 fill-current" />
                  <span>Watch Now</span>
                </button>
              </Link>
              <button className="glass-button flex items-center space-x-2">
                <Info className="w-5 h-5" />
                <span>More Info</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;