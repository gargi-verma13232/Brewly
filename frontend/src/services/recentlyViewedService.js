import api from "./api";

export const recentlyViewedService = {
  async getRecentlyViewed() {
    const response = await api.get("/recently-viewed");
    return response.data?.recentlyViewed || [];
  },

  async addRecentlyViewed(placeId) {
    const response = await api.post("/recently-viewed", { placeId });
    return response.data;
  },

  async clearRecentlyViewed() {
    const response = await api.delete("/recently-viewed");
    return response.data;
  },
};

export default recentlyViewedService;
