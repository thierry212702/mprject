import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Film, Tv, Users, LogOut, Eye, TrendingUp, Star, Plus, X,
  Upload, Image, Video, Save, CheckCircle, Edit, Trash, Download
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import axios from '../lib/axios';
import Navbar from '../components/common/Navbar';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const posterInputRef = useRef(null);
  
  const [activeTab, setActiveTab] = useState('contents');
  const [contents, setContents] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dataFetched, setDataFetched] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [previewPoster, setPreviewPoster] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'movie',
    genre: '',
    releaseYear: '',
    duration: '',
    director: '',
    cast: '',
    rating: '',
    maturityRating: 'PG-13',
    posterUrl: '',
    trailerUrl: '',
    videoUrl: '',
    isPublished: true,
    isFeatured: false,
    isTrending: false,
    downloadable: false,
    downloadUrl: '',
  });

  const categories = [
    'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary',
    'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music', 'Mystery',
    'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western'
  ];

  const maturityRatings = ['G', 'PG', 'PG-13', 'R', 'NC-17'];

  const fetchDashboardData = useCallback(async () => {
    if (dataFetched) return;
    setIsLoading(true);
    try {
      const [statsRes, contentsRes, usersRes] = await Promise.all([
        axios.get('/admin/dashboard'),
        axios.get('/admin/contents'),
        axios.get('/admin/users')
      ]);
      setStats(statsRes.data);
      setContents(contentsRes.data.contents || []);
      setUsers(usersRes.data.users || []);
      setDataFetched(true);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  }, [dataFetched]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'admin') {
      toast.error('Admin access required');
      navigate('/dashboard');
      return;
    }
    fetchDashboardData();
  }, [isAuthenticated, user, navigate, fetchDashboardData]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setPreviewPoster(previewUrl);
    setFormData({ ...formData, posterFile: file });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        type: formData.type === 'series' ? 'tv-show' : formData.type,
        genre: formData.genre ? formData.genre.split(',').map(g => g.trim()).filter(g => g) : [],
        releaseYear: parseInt(formData.releaseYear) || new Date().getFullYear(),
        duration: formData.duration ? parseInt(formData.duration) : undefined,
        directors: formData.director ? [formData.director.trim()] : [],
        cast: formData.cast ? formData.cast.split(',').map(c => c.trim()).filter(c => c) : [],
        maturityRating: formData.maturityRating || 'PG-13',
        poster: formData.posterUrl || '',
        trailerUrl: formData.trailerUrl || '',
        videoUrl: formData.videoUrl || '',
        featured: formData.isFeatured || false,
        trending: formData.isTrending || false,
        isActive: formData.isPublished !== false,
        imdbRating: parseFloat(formData.rating) || 0,
        downloadable: formData.downloadable || false,
        downloadUrl: formData.downloadUrl || '',
      };

      console.log('📤 Sending payload:', payload);

      if (editingContent) {
        await axios.patch(`/admin/contents/${editingContent._id}`, payload);
        toast.success('Content updated!');
      } else {
        await axios.post('/admin/contents', payload);
        toast.success('Content added!');
      }
      
      setShowUploadModal(false);
      resetForm();
      setDataFetched(false);
      fetchDashboardData();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingContent(null);
    setPreviewPoster(null);
    setFormData({
      title: '', description: '', type: 'movie', genre: '', releaseYear: '',
      duration: '', director: '', cast: '', rating: '', maturityRating: 'PG-13',
      posterUrl: '', trailerUrl: '', videoUrl: '',
      isPublished: true, isFeatured: false, isTrending: false,
      downloadable: false, downloadUrl: '',
    });
  };

  const handleEdit = (content) => {
    setEditingContent(content);
    setFormData({
      title: content.title || '',
      description: content.description || '',
      type: content.type === 'tv-show' ? 'series' : content.type || 'movie',
      genre: content.genre?.join(', ') || '',
      releaseYear: content.releaseYear || '',
      duration: content.duration || '',
      director: content.directors?.[0] || '',
      cast: content.cast?.join(', ') || '',
      rating: content.imdbRating || '',
      maturityRating: content.maturityRating || 'PG-13',
      posterUrl: content.poster || '',
      trailerUrl: content.trailerUrl || '',
      videoUrl: content.videoUrl || '',
      isPublished: content.isActive !== false,
      isFeatured: content.featured || false,
      isTrending: content.trending || false,
      downloadable: content.downloadable || false,
      downloadUrl: content.downloadUrl || '',
    });
    setPreviewPoster(content.poster || null);
    setShowUploadModal(true);
  };

  const handleToggleStatus = async (id) => {
    try {
      await axios.put(`/admin/contents/${id}/toggle-status`);
      setDataFetched(false);
      fetchDashboardData();
      toast.success('Status updated');
    } catch (error) {
      toast.error('Failed to toggle status');
    }
  };

  const handleToggleFeatured = async (id) => {
    try {
      await axios.put(`/admin/contents/${id}/toggle-featured`);
      setDataFetched(false);
      fetchDashboardData();
      toast.success('Featured updated');
    } catch (error) {
      toast.error('Failed to toggle featured');
    }
  };

  const handleDeleteContent = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await axios.delete(`/admin/contents/${id}`);
      toast.success('Content deleted');
      setDataFetched(false);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!confirm(`Delete user "${name}"?`)) return;
    try {
      await axios.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      setDataFetched(false);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return <div className="min-h-screen bg-deep-blue flex items-center justify-center"><div className="text-white text-xl">Loading...</div></div>;
  }

  return (
    <div className="min-h-screen bg-deep-blue">
      <Navbar />
      
      <div className="pt-20 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gradient-white">Admin Dashboard</h1>
              <p className="text-white/60">Welcome, {user?.fullName} (Admin)</p>
            </div>
            <div className="flex space-x-3">
              <button onClick={() => { resetForm(); setShowUploadModal(true); }} className="glass-button flex items-center space-x-2 bg-neon-cyan/20 border-neon-cyan">
                <Plus className="w-4 h-4" /><span>Upload Content</span>
              </button>
              <button onClick={() => { logout(); navigate('/'); }} className="glass-button flex items-center space-x-2 bg-red-500/20 border-red-500">
                <LogOut className="w-4 h-4" /><span>Logout</span>
              </button>
            </div>
          </div>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="glass-card-sharp p-6"><Users className="w-8 h-8 text-neon-cyan mb-4" /><h3 className="text-2xl font-bold text-white">{stats.totalUsers || 0}</h3><p className="text-white/60">Total Users</p></div>
              <div className="glass-card-sharp p-6"><Film className="w-8 h-8 text-neon-cyan mb-4" /><h3 className="text-2xl font-bold text-white">{stats.totalContent || 0}</h3><p className="text-white/60">Total Content</p></div>
              <div className="glass-card-sharp p-6"><Eye className="w-8 h-8 text-neon-cyan mb-4" /><h3 className="text-2xl font-bold text-white">{stats.totalViews || 0}</h3><p className="text-white/60">Total Views</p></div>
              <div className="glass-card-sharp p-6"><TrendingUp className="w-8 h-8 text-neon-cyan mb-4" /><h3 className="text-2xl font-bold text-white">{stats.premiumUsers || 0}</h3><p className="text-white/60">Premium Users</p></div>
            </div>
          )}

          {/* Quick Upload */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div onClick={() => { resetForm(); setFormData({...formData, type: 'movie'}); setShowUploadModal(true); }} className="glass-card p-6 text-center cursor-pointer hover:border-neon-cyan">
              <Film className="w-12 h-12 text-neon-cyan mx-auto mb-3" /><h3 className="text-lg font-bold text-white">Upload Movie</h3><p className="text-white/50 text-sm">Add a new movie</p>
            </div>
            <div onClick={() => { resetForm(); setFormData({...formData, type: 'series'}); setShowUploadModal(true); }} className="glass-card p-6 text-center cursor-pointer hover:border-neon-cyan">
              <Tv className="w-12 h-12 text-neon-cyan mx-auto mb-3" /><h3 className="text-lg font-bold text-white">Upload TV Show</h3><p className="text-white/50 text-sm">Add a new TV series</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-4 mb-6 border-b border-white/10">
            <button onClick={() => setActiveTab('contents')} className={`px-4 py-2 ${activeTab === 'contents' ? 'text-neon-cyan border-b-2 border-neon-cyan' : 'text-white/60'}`}><Film className="inline w-4 h-4 mr-2" />Contents ({contents.length})</button>
            <button onClick={() => setActiveTab('users')} className={`px-4 py-2 ${activeTab === 'users' ? 'text-neon-cyan border-b-2 border-neon-cyan' : 'text-white/60'}`}><Users className="inline w-4 h-4 mr-2" />Users ({users.length})</button>
          </div>

          {/* Contents Tab */}
          {activeTab === 'contents' && (
            <div className="glass-card-sharp p-6">
              {isLoading ? <div className="text-white/60 text-center py-8">Loading...</div> : contents.length === 0 ? (
                <div className="text-center py-8"><Film className="w-12 h-12 text-white/30 mx-auto mb-3" /><p className="text-white/60">No content yet.</p></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead><tr className="border-b border-white/10"><th className="px-4 py-2 text-left text-white/60">Title</th><th className="px-4 py-2 text-left text-white/60">Type</th><th className="px-4 py-2 text-left text-white/60">Video</th><th className="px-4 py-2 text-left text-white/60">Status</th><th className="px-4 py-2 text-left text-white/60">Featured</th><th className="px-4 py-2 text-right text-white/60">Actions</th></tr></thead>
                    <tbody>
                      {contents.map(content => (
                        <tr key={content._id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="px-4 py-2 text-white">{content.title}</td>
                          <td className="px-4 py-2 text-white/60 capitalize">{content.type}</td>
                          <td className="px-4 py-2 text-white/60">{content.videoUrl ? '✅' : '❌'}</td>
                          <td className="px-4 py-2"><button onClick={() => handleToggleStatus(content._id)} className={`px-2 py-1 rounded text-xs ${content.isActive ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{content.isActive ? 'Published' : 'Draft'}</button></td>
                          <td className="px-4 py-2"><button onClick={() => handleToggleFeatured(content._id)} className={`px-2 py-1 rounded text-xs ${content.featured ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-500/20 text-gray-400'}`}><Star className={`w-3 h-3 ${content.featured ? 'fill-current' : ''}`} /></button></td>
                          <td className="px-4 py-2 text-right">
                            <button onClick={() => handleEdit(content)} className="text-neon-cyan hover:text-white mr-3"><Edit className="w-4 h-4" /></button>
                            <button onClick={() => handleDeleteContent(content._id, content.title)} className="text-red-400 hover:text-red-300"><Trash className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="glass-card-sharp p-6">
              {isLoading ? <div className="text-white/60 text-center py-8">Loading...</div> : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead><tr className="border-b border-white/10"><th className="px-4 py-2 text-left text-white/60">Name</th><th className="px-4 py-2 text-left text-white/60">Email</th><th className="px-4 py-2 text-left text-white/60">Role</th><th className="px-4 py-2 text-right text-white/60">Actions</th></tr></thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u._id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="px-4 py-2 text-white">{u.fullName}</td>
                          <td className="px-4 py-2 text-white/60">{u.email}</td>
                          <td className="px-4 py-2"><span className={`px-2 py-1 rounded text-xs ${u.role === 'admin' ? 'bg-red-500/20 text-red-300' : 'bg-blue-500/20 text-blue-300'}`}>{u.role}</span></td>
                          <td className="px-4 py-2 text-right"><button onClick={() => handleDeleteUser(u._id, u.fullName)} className="text-red-400 hover:text-red-300"><Trash className="w-4 h-4" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal - ORIGINAL LAYOUT RESTORED */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-card-sharp w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-deep-blue/90 backdrop-blur-sm p-6 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gradient-white">
                {editingContent ? 'Edit Content' : `Upload New ${formData.type === 'movie' ? 'Movie' : 'TV Show'}`}
              </h2>
              <button onClick={() => { setShowUploadModal(false); resetForm(); }} className="p-1 hover:bg-white/10 rounded"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Content Type Selector */}
              <div className="flex gap-4 pb-4 border-b border-white/10">
                <button type="button" onClick={() => setFormData({...formData, type: 'movie'})} className={`flex-1 py-3 rounded-lg border-2 ${formData.type === 'movie' ? 'border-neon-cyan bg-neon-cyan/10 text-white' : 'border-white/20 text-white/50'}`}><Film className="w-5 h-5 inline mr-2" />Movie</button>
                <button type="button" onClick={() => setFormData({...formData, type: 'series'})} className={`flex-1 py-3 rounded-lg border-2 ${formData.type === 'series' ? 'border-neon-cyan bg-neon-cyan/10 text-white' : 'border-white/20 text-white/50'}`}><Tv className="w-5 h-5 inline mr-2" />TV Show</button>
              </div>

              {/* ORIGINAL LAYOUT: Poster on Left, Fields on Right */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Poster Upload */}
                <div className="space-y-4">
                  <label className="block text-sm text-white/60">Poster Image *</label>
                  <div 
                    className="relative aspect-[2/3] rounded-lg border-2 border-dashed border-white/30 hover:border-neon-cyan transition-all cursor-pointer overflow-hidden"
                    onClick={() => posterInputRef.current?.click()}
                  >
                    {previewPoster ? (
                      <img src={previewPoster} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <Image className="w-12 h-12 text-white/40 mb-2" />
                        <p className="text-white/60 text-sm text-center px-4">Click to upload poster</p>
                        <p className="text-white/30 text-xs mt-1">JPG, PNG, WebP (Max 5MB)</p>
                      </div>
                    )}
                  </div>
                  <input ref={posterInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
                  <input 
                    type="text" 
                    placeholder="Or enter poster URL" 
                    value={formData.posterUrl} 
                    onChange={(e) => { setFormData({...formData, posterUrl: e.target.value}); setPreviewPoster(e.target.value); }} 
                    className="glass-input text-sm" 
                  />
                  <p className="text-white/40 text-xs">Use an image URL (e.g., from TMDB)</p>
                </div>

                {/* Right Column - Form Fields */}
                <div className="lg:col-span-2 space-y-4">
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Title *</label>
                    <input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="glass-input" required />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Description *</label>
                    <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="glass-input" rows="3" required />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-white/60 mb-1">Category</label>
                      <select value={formData.genre?.split(',')[0]?.trim() || ''} onChange={(e) => setFormData({...formData, genre: e.target.value})} className="glass-input">
                        <option value="">Select</option>
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-white/60 mb-1">Release Year *</label>
                      <input type="number" value={formData.releaseYear} onChange={(e) => setFormData({...formData, releaseYear: e.target.value})} className="glass-input" required />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-white/60 mb-1">Duration (min)</label>
                      <input type="number" value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} className="glass-input" />
                    </div>
                    <div>
                      <label className="block text-sm text-white/60 mb-1">Rating (0-10)</label>
                      <input type="number" step="0.1" min="0" max="10" value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} className="glass-input" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Director</label>
                    <input type="text" value={formData.director} onChange={(e) => setFormData({...formData, director: e.target.value})} className="glass-input" />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Cast (comma separated)</label>
                    <input type="text" value={formData.cast} onChange={(e) => setFormData({...formData, cast: e.target.value})} className="glass-input" placeholder="Actor 1, Actor 2, Actor 3" />
                  </div>
                </div>
              </div>

              {/* Media URLs Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div>
                  <label className="block text-sm text-white/60 mb-2">
                    <Video className="w-4 h-4 inline mr-1" /> Trailer URL
                  </label>
                  <input 
                    type="text" 
                    value={formData.trailerUrl} 
                    onChange={(e) => setFormData({...formData, trailerUrl: e.target.value})} 
                    className="glass-input" 
                    placeholder="https://www.youtube.com/watch?v=..." 
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-white/60 mb-2">
                    <Video className="w-4 h-4 inline mr-1" /> Video URL *
                  </label>
                  <input 
                    type="text" 
                    value={formData.videoUrl} 
                    onChange={(e) => setFormData({...formData, videoUrl: e.target.value})} 
                    className="glass-input" 
                    placeholder="https://www.w3schools.com/html/mov_bbb.mp4" 
                    required 
                  />
                </div>
              </div>

              {/* Download Option */}
              <div className="pt-4 border-t border-white/10">
                <label className="flex items-center space-x-2 cursor-pointer mb-3">
                  <input type="checkbox" checked={formData.downloadable} onChange={(e) => setFormData({...formData, downloadable: e.target.checked})} className="rounded" />
                  <span className="text-white flex items-center"><Download className="w-4 h-4 mr-1" /> Allow Download</span>
                </label>
                {formData.downloadable && (
                  <input 
                    type="text" 
                    value={formData.downloadUrl} 
                    onChange={(e) => setFormData({...formData, downloadUrl: e.target.value})} 
                    className="glass-input" 
                    placeholder="Download URL" 
                  />
                )}
              </div>

              {/* Publishing Options */}
              <div className="flex flex-wrap gap-6 pt-4 border-t border-white/10">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" checked={formData.isPublished} onChange={(e) => setFormData({...formData, isPublished: e.target.checked})} className="rounded" />
                  <span className="text-white flex items-center"><CheckCircle className="w-4 h-4 mr-1 text-green-400" /> Publish</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" checked={formData.isFeatured} onChange={(e) => setFormData({...formData, isFeatured: e.target.checked})} className="rounded" />
                  <span className="text-white flex items-center"><Star className="w-4 h-4 mr-1 text-yellow-400" /> Featured</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" checked={formData.isTrending} onChange={(e) => setFormData({...formData, isTrending: e.target.checked})} className="rounded" />
                  <span className="text-white flex items-center"><TrendingUp className="w-4 h-4 mr-1 text-orange-400" /> Trending</span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => { setShowUploadModal(false); resetForm(); }} className="px-6 py-2 text-white/60 hover:text-white">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="glass-button px-6 py-2 flex items-center space-x-2">
                  {isSubmitting ? 'Saving...' : (<><Save className="w-4 h-4" /><span>{editingContent ? 'Update' : 'Upload'}</span></>)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;