import { create } from "zustand";
import axios from "axios";
import api, { API_BASE_URL } from "../lib/axiosInstance.js";
import { getApiErrorMessage } from "../lib/errorHandler.js";

export const useAuthStore = create((set, get) => ({
  user: null,
  business: null,
  isLoggedIn: false,
  isLoading: true,
  error: null,

  fetchBusiness: async () => {
    try {
      const res = await api.get("/business/get-info");
      const businessData = res.data?.data?.business || null;
      set({ business: businessData });
      return businessData;
    } catch {
      set({ business: null });
      return null;
    }
  },

  checkAuth: async () => {
    set({ isLoading: true, error: null });
    try {
      const userRes = await api.get("/auth/current-user");
      const userData = userRes.data?.data?.data || userRes.data?.data || null;

      if (!userData) {
        set({ user: null, business: null, isLoggedIn: false, isLoading: false });
        return;
      }

      set({ user: userData, isLoggedIn: true });
      await get().fetchBusiness();
      set({ isLoading: false });
    } catch {
      set({ user: null, business: null, isLoggedIn: false, isLoading: false });
    }
  },

login: async (email, password) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/login`,
        { email, password },
        { withCredentials: true }
      );

      const userData = response.data?.data?.user || response.data?.data || null;
      await get().fetchBusiness();

      set({ user: userData, isLoggedIn: true, isLoading: false, error: null });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, "Invalid email or password."),
      };
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      set({ user: null, business: null, isLoggedIn: false, isLoading: false, error: null });
    }
  },

  forceLogout: () => {
    set({ user: null, business: null, isLoggedIn: false, isLoading: false });
  },

  updateBusinessInStore: (newBusinessData) => {
    set((state) => ({
      business: {
        ...(state.business || {}),
        ...newBusinessData,
      },
    }));
  },
}));