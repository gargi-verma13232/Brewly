# Curated Cafe Outlet Photographs

Store manually curated, verified cafe outlet photographs in this directory.

## Rules

1. **Match strictly by Google Places `placeId`** in `frontend/src/config/cafeImageMap.js`.
2. **Never invent filenames or reuse photographs from another branch/outlet.**
3. **Recommended naming convention:** `<cafe-slug>-<locality-slug>-<n>.jpg` (or `.webp` / `.png`), e.g.:
   - `/cafe-images/cafe-de-flora-aipl-joy-central-1.jpg`
   - `/cafe-images/cafe-de-flora-aipl-joy-central-2.jpg`
4. Reference each saved image in `frontend/src/config/cafeImageMap.js` using paths starting with `/cafe-images/...`.
