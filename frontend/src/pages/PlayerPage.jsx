import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Star, Bookmark, Share2, Film, Tv, ExternalLink } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import useContentStore from '../store/contentStore';
import useWatchlistStore from '../store/watchlistStore';
import useAuthStore from '../store/authStore';
import Loader from '../components/common/Loader';
import axios from '../lib/axios';
import toast from 'react-hot-toast';

const PlayerPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  
  const { isAuthenticated } = useAuthStore();
  const { currentContent, fetchContentById, isLoading } = useContentStore();
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlistStore();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);
  const [isYouTube, setIsYouTube] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (id) {
      fetchContentById(id);
    }
  }, [id]);

  useEffect(() => {
    if (currentContent) {
      const url = currentContent.videoUrl || currentContent.trailerUrl;
      console.log('🎬 Video URL:', url);
      setVideoUrl(url);
      setIsYouTube(url?.includes('youtube.com') || url?.includes('youtu.be'));
      setVideoError(false);
      setIsPlaying(false);
      
      axios.post(`/content/${id}/view`).catch(console.error);
    }
  }, [currentContent, id]);

  const handlePlayClick = () => {
    console.log('▶️ Play clicked, URL:', videoUrl);
    setVideoError(false);
    setErrorMessage('');
    
    if (isYouTube) {
      setIsPlaying(true);
      return;
    }
    
    setIsPlaying(true);
  };

  const handleVideoError = (e) => {
    const video = e.target;
    const error = video.error;
    
    console.error('Video error details:', {
      code: error?.code,
      message: error?.message,
      networkState: video.networkState,
      readyState: video.readyState
    });
    
    let message = '';
    if (error) {
      switch (error.code) {
        case 1: message = 'Video loading was aborted.'; break;
        case 2: message = 'Network error occurred while loading video.'; break;
        case 3: message = 'Video decoding failed or format not supported.'; break;
        case 4: message = 'Video file not found or cannot be accessed.'; break;
        default: message = 'Unknown error occurred.';
      }
    } else {
      message = 'Browser blocked the video. Try opening in a new tab.';
    }
    
    setErrorMessage(message);
    setVideoError(true);
  };

  const handleWatchlist = () => {
    if (!isAuthenticated) {
      navigate('/login');
      toast.error('Please login');
      return;
    }
    isInWatchlist(id) ? removeFromWatchlist(id) : addToWatchlist(id);
  };

  const getYouTubeEmbed = (url) => {
    if (!url) return '';
    if (url.includes('youtu.be/')) {
      return url.split('youtu.be/')[1]?.split('?')[0];
    }
    if (url.includes('youtube.com/watch')) {
      return new URLSearchParams(url.split('?')[1]).get('v');
    }
    if (url.includes('youtube.com/embed/')) {
      return url.split('embed/')[1]?.split('?')[0];
    }
    return '';
  };

  if (isLoading) return <Loader />;
  if (!currentContent) return null;

  const inWatchlist = isInWatchlist(id);
  const posterImage = currentContent.poster && !currentContent.poster.startsWith('blob:') 
    ? currentContent.poster 
    : null;
  const youtubeId = getYouTubeEmbed(videoUrl);

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <div className="pt-16">
        {/* Video Player Section */}
        <div className="relative bg-black aspect-video">
          {!isPlaying ? (
            <div className="relative w-full h-full cursor-pointer" onClick={handlePlayClick}>
              {posterImage ? (
                <img 
                  src={posterImage} 
                  alt={currentContent.title} 
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                  {currentContent.type === 'movie' ? (
                    <Film className="w-20 h-20 text-white/20" />
                  ) : (
                    <Tv className="w-20 h-20 text-white/20" />
                  )}
                </div>
              )}
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="p-6 rounded-full bg-neon-cyan/30 backdrop-blur-sm hover:scale-110 transition-transform">
                  <Play className="w-16 h-16 text-white fill-current" />
                </div>
              </div>
            </div>
          ) : isYouTube ? (
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={currentContent.title}
            />
          ) : (
            <video
              ref={videoRef}
              className="w-full h-full"
              controls
              autoPlay
              playsInline
              crossOrigin="anonymous"
              onError={handleVideoError}
              onLoadedData={(e) => {
                console.log('✅ Video loaded successfully');
                e.target.play().catch(err => {
                  console.error('Autoplay blocked:', err);
                  setErrorMessage('Click the play button on the video controls');
                });
              }}
            >
              <source src={videoUrl} type="video/mp4" />
              <source src={videoUrl} type="video/webm" />
              <source src={videoUrl} type="video/ogg" />
            </video>
          )}
          
          {/* Error Overlay */}
          {videoError && !isYouTube && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/95 z-10">
              <div className="text-center max-w-md p-6">
                <div className="text-red-400 text-5xl mb-4">⚠️</div>
                <p className="text-red-400 text-lg mb-2">Video Cannot Be Played</p>
                <p className="text-white/60 text-sm mb-4">{errorMessage}</p>
                <p className="text-white/40 text-xs mb-6 break-all">URL: {videoUrl}</p>
                
                <div className="flex flex-col gap-3">
                  <a 
                    href={videoUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="glass-button px-4 py-2 flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" /> Open Video in New Tab
                  </a>
                  <button 
                    onClick={() => {
                      setVideoError(false);
                      setIsPlaying(false);
                    }} 
                    className="text-white/60 hover:text-white py-2"
                  >
                    Go Back
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="max-w-5xl mx-auto px-4 py-6 text-white">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-white/60 hover:text-white mb-4"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{currentContent.title}</h1>
          
          <div className="flex flex-wrap items-center gap-4 mb-4 text-white/60">
            <span>{currentContent.releaseYear}</span>
            {currentContent.duration && <span>{currentContent.duration} min</span>}
            <span className="px-2 py-1 bg-white/10 rounded text-sm">{currentContent.maturityRating}</span>
          </div>
          
          <div className="flex gap-3 mb-6">
            <button onClick={handleWatchlist} className="glass-button px-4 py-2 flex items-center gap-2">
              <Bookmark className={`w-4 h-4 ${inWatchlist ? 'fill-current text-neon-cyan' : ''}`} />
              {inWatchlist ? 'Saved' : 'Watchlist'}
            </button>
            <button 
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                toast.success('Link copied!');
              }} 
              className="glass-button px-4 py-2 flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
          
          <p className="text-white/70 leading-relaxed">{currentContent.description}</p>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default PlayerPage;