import { create } from 'zustand';
import axios from '../lib/axios';
import toast from 'react-hot-toast';

const useWatchlistStore = create((set, get) => ({
  watchlist: [],
  isLoading: false,
  error: null,

  fetchWatchlist: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get('/watchlist');
      set({ watchlist: response.data.watchlist || response.data || [], isLoading: false });
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message, isLoading: false });
      return [];
    }
  },

  addToWatchlist: async (contentId) => {
    try {
      const response = await axios.post('/watchlist/add', { contentId });
      set({ watchlist: response.data.watchlist });
      toast.success('Added to watchlist!');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add');
      return { success: false };
    }
  },

  removeFromWatchlist: async (contentId) => {
    try {
      const response = await axios.delete(`/watchlist/remove/${contentId}`);
      set({ watchlist: response.data.watchlist });
      toast.success('Removed from watchlist!');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove');
      return { success: false };
    }
  },

  isInWatchlist: (contentId) => {
    const { watchlist } = get();
    return watchlist.some(item => item._id === contentId || item.content?._id === contentId);
  },

  clearError: () => set({ error: null }),
}));

export default useWatchlistStore;