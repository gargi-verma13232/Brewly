import api from "./api";

export const reviewService = {
  async getReviews(placeId) {
    const response = await api.get(`/reviews/${encodeURIComponent(placeId)}`);
    return response.data?.reviews || [];
  },

  async addReview({ placeId, rating, comment }) {
    const response = await api.post("/reviews", { placeId, rating, comment });
    return response.data;
  },

  async updateReview(reviewId, { rating, comment }) {
    const response = await api.put(`/reviews/${encodeURIComponent(reviewId)}`, {
      rating,
      comment,
    });
    return response.data;
  },

  async deleteReview(reviewId) {
    const response = await api.delete(`/reviews/${encodeURIComponent(reviewId)}`);
    return response.data;
  },
};

export default reviewService;
