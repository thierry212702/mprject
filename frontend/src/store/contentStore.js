import { create } from 'zustand';
import axios from '../lib/axios';
import toast from 'react-hot-toast';

const useContentStore = create((set, get) => ({
  contents: [],
  featuredContent: [],
  trendingContent: [],
  recommendedContent: [],
  currentContent: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    totalPages: 1,
    totalContents: 0,
  },

  fetchContents: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/content${queryString ? `?${queryString}` : ''}`);
      
      set({ 
        contents: response.data.contents || response.data || [],
        pagination: {
          page: response.data.currentPage || 1,
          totalPages: response.data.totalPages || 1,
          totalContents: response.data.totalContents || 0,
        },
        isLoading: false 
      });
      return response.data;
    } catch (error) {
      console.error('Fetch contents error:', error);
      set({ error: error.response?.data?.message, isLoading: false });
      return null;
    }
  },

  fetchContentById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get(`/content/${id}`);
      set({ currentContent: response.data, isLoading: false });
      return response.data;
    } catch (error) {
      console.error('Fetch content by id error:', error);
      set({ error: error.response?.data?.message, isLoading: false });
      return null;
    }
  },

  fetchFeatured: async () => {
    try {
      const response = await axios.get('/content/featured');
      set({ featuredContent: response.data });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch featured:', error);
      return null;
    }
  },

  fetchTrending: async () => {
    try {
      const response = await axios.get('/content/trending');
      set({ trendingContent: response.data });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch trending:', error);
      return null;
    }
  },

  fetchRecommended: async () => {
    try {
      const response = await axios.get('/content/recommended/for-me');
      set({ recommendedContent: response.data });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch recommended:', error);
      return null;
    }
  },

  searchContent: async (query) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get(`/content?search=${encodeURIComponent(query)}`);
      set({ 
        contents: response.data.contents || response.data || [],
        isLoading: false 
      });
      return response.data;
    } catch (error) {
      console.error('Search content error:', error);
      set({ error: error.response?.data?.message, isLoading: false });
      return null;
    }
  },

  addReview: async (id, reviewData) => {
    try {
      const response = await axios.post(`/content/${id}/reviews`, reviewData);
      toast.success('Review added successfully!');
      
      // Refresh current content if it's the same
      const { currentContent } = get();
      if (currentContent?._id === id) {
        const updated = await get().fetchContentById(id);
        set({ currentContent: updated });
      }
      
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add review');
      return null;
    }
  },

  getStreamUrl: async (id, season, episode) => {
    try {
      const params = {};
      if (season) params.season = season;
      if (episode) params.episode = episode;
      
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/content/${id}/stream${queryString ? `?${queryString}` : ''}`);
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to get stream');
      return null;
    }
  },

  incrementView: async (id) => {
    try {
      await axios.post(`/content/${id}/view`);
    } catch (error) {
      console.error('Failed to increment view:', error);
    }
  },

  clearCurrentContent: () => set({ currentContent: null }),
  clearError: () => set({ error: null }),
}));

export default useContentStore;