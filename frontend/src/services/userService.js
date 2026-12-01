import api from "./api";

export const userService = {
  async getProfile() {
    const response = await api.get("/users/profile");
    return response.data?.user;
  },

  async updateProfile({ name, preferences }) {
    const payload = {};
    if (name !== undefined) payload.name = name;
    if (preferences !== undefined) payload.preferences = preferences;
    const response = await api.put("/users/profile", payload);
    return response.data;
  },

  async updatePreferences(preferences) {
    const response = await api.put("/users/preferences", { preferences });
    return response.data;
  },
};

export default userService;
