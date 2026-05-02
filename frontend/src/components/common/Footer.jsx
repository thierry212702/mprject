import { Link } from 'react-router-dom';
import { Film, Github, Twitter, Instagram, Youtube } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t-2 border-neon-cyan/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <Film className="w-8 h-8 text-neon-cyan" />
              <span className="text-2xl font-bold text-gradient-white">StreamFlix</span>
            </Link>
            <p className="text-white/50 text-sm">
              Premium streaming platform for movies and TV shows.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Navigation</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-white/50 hover:text-neon-cyan transition-colors">Home</Link></li>
              <li><Link to="/movies" className="text-white/50 hover:text-neon-cyan transition-colors">Movies</Link></li>
              <li><Link to="/tv-shows" className="text-white/50 hover:text-neon-cyan transition-colors">TV Shows</Link></li>
              <li><Link to="/watchlist" className="text-white/50 hover:text-neon-cyan transition-colors">My List</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2">
              <li><Link to="/help" className="text-white/50 hover:text-neon-cyan transition-colors">Help Center</Link></li>
              <li><Link to="/contact" className="text-white/50 hover:text-neon-cyan transition-colors">Contact Us</Link></li>
              <li><Link to="/privacy" className="text-white/50 hover:text-neon-cyan transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-white/50 hover:text-neon-cyan transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Follow Us</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-white/50 hover:text-neon-cyan transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/50 hover:text-neon-cyan transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/50 hover:text-neon-cyan transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/50 hover:text-neon-cyan transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-white/10 mt-8 pt-8 text-center">
          <p className="text-white/40 text-sm">
            © 2024 StreamFlix. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;