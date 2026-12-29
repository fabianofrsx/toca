import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FavoriteEntityType, FavoriteItem } from '../types/domain';

const STORAGE_KEY = 'toca:favorites:v1';

interface FavoritesContextValue {
  favorites: FavoriteItem[];
  isFavorite: (entityType: FavoriteEntityType, entityId: string) => boolean;
  toggleFavorite: (entityType: FavoriteEntityType, entityId: string) => boolean;
  clearFavorites: () => void;
  countByType: (entityType: FavoriteEntityType) => number;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readInitialFavorites(): FavoriteItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(readInitialFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors on private browsing
    }
  }, [favorites]);

  const isFavorite = useCallback(
    (entityType: FavoriteEntityType, entityId: string) =>
      favorites.some((item) => item.entityType === entityType && item.entityId === entityId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (entityType: FavoriteEntityType, entityId: string) => {
      let added = false;
      setFavorites((prev) => {
        const exists = prev.some(
          (item) => item.entityType === entityType && item.entityId === entityId
        );
        if (exists) {
          added = false;
          return prev.filter(
            (item) => !(item.entityType === entityType && item.entityId === entityId)
          );
        }
        added = true;
        return [
          {
            id: `${entityType}:${entityId}`,
            entityType,
            entityId,
            savedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
      return added;
    },
    []
  );

  const clearFavorites = useCallback(() => setFavorites([]), []);

  const countByType = useCallback(
    (entityType: FavoriteEntityType) =>
      favorites.filter((item) => item.entityType === entityType).length,
    [favorites]
  );

  const value = useMemo(
    () => ({ favorites, isFavorite, toggleFavorite, clearFavorites, countByType }),
    [favorites, isFavorite, toggleFavorite, clearFavorites, countByType]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return ctx;
}
