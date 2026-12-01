import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextInstance";
import { TOKEN_KEY } from "../services/api";
import authService from "../services/authService";
import favouriteService from "../services/favouriteService";

function normalizeUser(rawUser) {
  if (!rawUser) return null;
  const id = rawUser.id || rawUser._id || null;
  return {
    ...rawUser,
    id,
    _id: rawUser._id || id,
  };
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const [favouriteIds, setFavouriteIds] = useState(() => new Set());

  const setUser = useCallback((nextUser) => {
    setUserState(normalizeUser(nextUser));
  }, []);

  const refreshFavourites = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setFavouriteIds(new Set());
      return [];
    }

    try {
      const favourites = await favouriteService.getFavourites();
      setFavouriteIds(new Set(favourites.map((item) => item.placeId)));
      return favourites;
    } catch {
      return [];
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUserState(null);
    setFavouriteIds(new Set());
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setUserState(null);
      setFavouriteIds(new Set());
      setLoading(false);
      return null;
    }

    try {
      const currentUser = await authService.getCurrentUser();
      const normalized = normalizeUser(currentUser);
      setUserState(normalized);
      await refreshFavourites();
      return normalized;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout, refreshFavourites]);

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser();
        if (!active) return;
        setUserState(normalizeUser(currentUser));
        await refreshFavourites();
      } catch {
        if (!active) return;
        logout();
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    hydrateSession();

    return () => {
      active = false;
    };
  }, [logout, refreshFavourites]);

  useEffect(() => {
    function handleUnauthorized() {
      logout();
    }

    window.addEventListener("brewly:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("brewly:unauthorized", handleUnauthorized);
    };
  }, [logout]);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUserState(normalizeUser(data.user));
      await refreshFavourites();
      return data;
    },
    [refreshFavourites]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authService.register(payload);
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUserState(normalizeUser(data.user));
      setFavouriteIds(new Set());
      return data;
    },
    []
  );

  const isFavourite = useCallback(
    (placeId) => Boolean(placeId && favouriteIds.has(placeId)),
    [favouriteIds]
  );

  const toggleFavourite = useCallback(
    async (placeId) => {
      if (!placeId || !token) {
        return { requiresAuth: true };
      }

      const currentlySaved = favouriteIds.has(placeId);

      if (currentlySaved) {
        await favouriteService.removeFavourite(placeId);
        setFavouriteIds((prev) => {
          const next = new Set(prev);
          next.delete(placeId);
          return next;
        });
        return { saved: false };
      }

      await favouriteService.addFavourite(placeId);
      setFavouriteIds((prev) => {
        const next = new Set(prev);
        next.add(placeId);
        return next;
      });
      return { saved: true };
    },
    [favouriteIds, token]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      favouriteIds,
      login,
      register,
      logout,
      refreshUser,
      setUser,
      isFavourite,
      toggleFavourite,
      refreshFavourites,
    }),
    [
      user,
      token,
      loading,
      favouriteIds,
      login,
      register,
      logout,
      refreshUser,
      setUser,
      isFavourite,
      toggleFavourite,
      refreshFavourites,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
