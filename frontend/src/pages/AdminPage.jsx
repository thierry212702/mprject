import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film, Users, Plus, Edit, Trash, LogOut } from 'lucide-react';
import useAuthStore from '../store/authStore';
import axios from '../lib/axios';
import Navbar from '../components/common/Navbar';
import toast from 'react-hot-toast';

const AdminPage = () => {
  const { user, isAuthenticated, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('content');
  const [contents, setContents] = useState([]);
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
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
    posterUrl: '',
    trailerUrl: '',
    videoUrl: '',
    maturityRating: 'PG-13',
    isPremium: false
  });

  useEffect(() => {
    const verifyAuth = async () => {
      const isAuth = await checkAuth();
      if (!isAuth) {
        navigate('/login');
      } else if (user?.role !== 'admin') {
        navigate('/dashboard');
        toast.error('Admin access required');
      }
    };
    verifyAuth();
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchContents();
      if (activeTab === 'users') fetchUsers();
    }
  }, [activeTab, user]);

  const fetchContents = async () => {
    try {
      const res = await axios.get('/content');
      setContents(res.data.contents || []);
    } catch (error) {
      toast.error('Failed to fetch content');
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/admin/users');
      setUsers(res.data.users || []);
    } catch (error) {
      toast.error('Failed to fetch users');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      genre: formData.genre.split(',').map(g => g.trim()),
      cast: formData.cast.split(',').map(c => c.trim()),
      releaseYear: parseInt(formData.releaseYear),
      duration: parseInt(formData.duration),
      rating: parseFloat(formData.rating),
    };

    try {
      if (editingContent) {
        await axios.patch(`/admin/content/${editingContent._id}`, payload);
        toast.success('Content updated!');
      } else {
        await axios.post('/admin/content', payload);
        toast.success('Content added!');
      }
      setShowForm(false);
      setEditingContent(null);
      setFormData({
        title: '', description: '', type: 'movie', genre: '', releaseYear: '',
        duration: '', director: '', cast: '', rating: '', posterUrl: '',
        trailerUrl: '', videoUrl: '', maturityRating: 'PG-13', isPremium: false
      });
      fetchContents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return;
    try {
      await axios.delete(`/admin/content/${id}`);
      toast.success('Content deleted!');
      fetchContents();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const handleEdit = (content) => {
    setEditingContent(content);
    setFormData({
      title: content.title || '',
      description: content.description || '',
      type: content.type || 'movie',
      genre: content.genre?.join(', ') || '',
      releaseYear: content.releaseYear || '',
      duration: content.duration || '',
      director: content.director || '',
      cast: content.cast?.join(', ') || '',
      rating: content.rating || '',
      posterUrl: content.posterUrl || '',
      trailerUrl: content.trailerUrl || '',
      videoUrl: content.videoUrl || '',
      maturityRating: content.maturityRating || 'PG-13',
      isPremium: content.isPremium || false
    });
    setShowForm(true);
  };

  if (!isAuthenticated || user?.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-deep-blue">
      <Navbar />
      
      <div className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-8">Admin Dashboard</h1>
          
          {/* Tabs */}
          <div className="flex space-x-4 mb-8 border-b border-white/10">
            <button
              onClick={() => setActiveTab('content')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'content' 
                  ? 'text-neon-cyan border-b-2 border-neon-cyan' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Film className="inline w-4 h-4 mr-2" />
              Content Management
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'users' 
                  ? 'text-neon-cyan border-b-2 border-neon-cyan' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Users className="inline w-4 h-4 mr-2" />
              User Management
            </button>
          </div>

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-white">
                  {contents.length} Contents
                </h2>
                <button
                  onClick={() => {
                    setEditingContent(null);
                    setFormData({
                      title: '', description: '', type: 'movie', genre: '', releaseYear: '',
                      duration: '', director: '', cast: '', rating: '', posterUrl: '',
                      trailerUrl: '', videoUrl: '', maturityRating: 'PG-13', isPremium: false
                    });
                    setShowForm(true);
                  }}
                  className="glass-button flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Content</span>
                </button>
              </div>

              {/* Content List */}
              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-glass-blue/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Title</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Year</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Rating</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-white/60 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {contents.map((content) => (
                      <tr key={content._id} className="hover:bg-white/5">
                        <td className="px-6 py-4 text-white">{content.title}</td>
                        <td className="px-6 py-4 text-white/60 capitalize">{content.type}</td>
                        <td className="px-6 py-4 text-white/60">{content.releaseYear}</td>
                        <td className="px-6 py-4 text-white/60">{content.rating}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleEdit(content)}
                            className="text-neon-cyan hover:text-electric-blue mr-3"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(content._id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-glass-blue/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase">Plan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-white/5">
                      <td className="px-6 py-4 text-white">{u.fullName}</td>
                      <td className="px-6 py-4 text-white/60">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          u.role === 'admin' ? 'bg-red-500/20 text-red-300' : 'bg-blue-500/20 text-blue-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-white/60 capitalize">{u.subscription?.plan || 'free'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-white mb-4">
              {editingContent ? 'Edit Content' : 'Add New Content'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="glass-input col-span-2"
                  required
                />
                <textarea
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="glass-input col-span-2"
                  rows="3"
                  required
                />
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="glass-input"
                >
                  <option value="movie">Movie</option>
                  <option value="series">TV Series</option>
                </select>
                <input
                  type="text"
                  placeholder="Genre (comma separated)"
                  value={formData.genre}
                  onChange={(e) => setFormData({...formData, genre: e.target.value})}
                  className="glass-input"
                  required
                />
                <input
                  type="number"
                  placeholder="Release Year"
                  value={formData.releaseYear}
                  onChange={(e) => setFormData({...formData, releaseYear: e.target.value})}
                  className="glass-input"
                  required
                />
                <input
                  type="number"
                  placeholder="Duration (minutes)"
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  className="glass-input"
                />
                <input
                  type="text"
                  placeholder="Director"
                  value={formData.director}
                  onChange={(e) => setFormData({...formData, director: e.target.value})}
                  className="glass-input"
                />
                <input
                  type="text"
                  placeholder="Cast (comma separated)"
                  value={formData.cast}
                  onChange={(e) => setFormData({...formData, cast: e.target.value})}
                  className="glass-input"
                />
                <input
                  type="number"
                  step="0.1"
                  placeholder="Rating (0-10)"
                  value={formData.rating}
                  onChange={(e) => setFormData({...formData, rating: e.target.value})}
                  className="glass-input"
                />
                <input
                  type="text"
                  placeholder="Poster URL"
                  value={formData.posterUrl}
                  onChange={(e) => setFormData({...formData, posterUrl: e.target.value})}
                  className="glass-input col-span-2"
                />
                <input
                  type="text"
                  placeholder="Trailer URL"
                  value={formData.trailerUrl}
                  onChange={(e) => setFormData({...formData, trailerUrl: e.target.value})}
                  className="glass-input col-span-2"
                />
                <input
                  type="text"
                  placeholder="Video URL"
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                  className="glass-input col-span-2"
                />
                <select
                  value={formData.maturityRating}
                  onChange={(e) => setFormData({...formData, maturityRating: e.target.value})}
                  className="glass-input"
                >
                  <option value="G">G</option>
                  <option value="PG">PG</option>
                  <option value="PG-13">PG-13</option>
                  <option value="R">R</option>
                  <option value="NC-17">NC-17</option>
                </select>
                <label className="flex items-center space-x-2 text-white">
                  <input
                    type="checkbox"
                    checked={formData.isPremium}
                    onChange={(e) => setFormData({...formData, isPremium: e.target.checked})}
                    className="rounded"
                  />
                  <span>Premium Content</span>
                </label>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingContent(null);
                  }}
                  className="px-4 py-2 text-white/60 hover:text-white"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-button">
                  {editingContent ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;