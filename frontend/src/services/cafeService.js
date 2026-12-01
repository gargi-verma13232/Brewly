import api from "./api";
import { normalizeCafe, normalizeCafeList } from "../utils/placeNormalizer";

export const cafeService = {
  async searchCafes(query, userCoords = null) {
    const response = await api.get("/cafes/search", {
      params: { query },
    });
    const rawCafes = response.data?.cafes || [];
    return {
      count: response.data?.count ?? rawCafes.length,
      cafes: normalizeCafeList(rawCafes, userCoords),
    };
  },

  async getNearbyCafes({ latitude, longitude, radius = 5000 }, userCoords = null) {
    const response = await api.get("/cafes/nearby", {
      params: { latitude, longitude, radius },
    });
    const rawCafes = response.data?.cafes || [];
    const origin = userCoords || {
      latitude: Number(latitude),
      longitude: Number(longitude),
    };
    return {
      count: response.data?.count ?? rawCafes.length,
      cafes: normalizeCafeList(rawCafes, origin),
    };
  },

  async getCafeDetails(placeId, userCoords = null) {
    const response = await api.get(`/cafes/${encodeURIComponent(placeId)}`);
    return normalizeCafe(response.data?.cafe, userCoords);
  },
};

export default cafeService;
