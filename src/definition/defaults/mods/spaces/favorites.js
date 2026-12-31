export function toggleFavorite(favorites, id) {
  return favorites.includes(id) ? favorites.filter((favorite) => favorite !== id) : [...favorites, id];
}

export function partitionFavorites(spaces, favorites) {
  const favoriteIds = new Set(favorites);
  return {
    favorites: spaces.filter((space) => favoriteIds.has(space.id)),
    ordinary: spaces.filter((space) => !favoriteIds.has(space.id)),
  };
}
