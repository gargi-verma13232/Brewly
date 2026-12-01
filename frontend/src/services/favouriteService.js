import api from "./api";

export const favouriteService = {
  async getFavourites() {
    const response = await api.get("/favourites");
    return response.data?.favourites || [];
  },

  async addFavourite(placeId) {
    const response = await api.post("/favourites", { placeId });
    return response.data;
  },

  async removeFavourite(placeId) {
    const response = await api.delete(`/favourites/${encodeURIComponent(placeId)}`);
    return response.data;
  },
};

export default favouriteService;
