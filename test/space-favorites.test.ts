import { describe, expect, test } from "vitest";
import { partitionFavorites, toggleFavorite } from "../src/definition/defaults/mods/spaces/favorites.js";

const spaces = [
  { id: "parent-a", name: "repo", machine: "a" },
  { id: "child-a", name: "feature", machine: "a" },
  { id: "same-name-b", name: "repo", machine: "b" },
];
const ids = (items: { id: string }[]) => items.map((space) => space.id);

describe("space favorites", () => {
  test("toggles only the selected space and keeps descendants in ordinary spaces", () => {
    const favorites = toggleFavorite([], "parent-a");
    const partition = partitionFavorites(spaces, favorites);

    expect(ids(partition.favorites)).toEqual(["parent-a"]);
    expect(ids(partition.ordinary)).toEqual(["child-a", "same-name-b"]);
    expect(toggleFavorite(favorites, "parent-a")).toEqual([]);
  });

  test("same-named spaces on different machines remain independent", () => {
    const partition = partitionFavorites(spaces, toggleFavorite([], "same-name-b"));

    expect(ids(partition.favorites)).toEqual(["same-name-b"]);
    expect(ids(partition.ordinary)).toEqual(["parent-a", "child-a"]);
  });

  test("has no favorites when no favorite IDs exist", () => {
    expect(partitionFavorites(spaces, [])).toEqual({ favorites: [], ordinary: spaces });
  });
});
