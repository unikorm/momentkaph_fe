/**
 * Home page side of the tile <-> gallery hero morph.
 *
 * The gallery hero always carries `view-transition-name: gallery-hero` (gallery.css).
 * Here only the one tile being opened, or returned from, gets the same name, so the
 * browser pairs those two photos and leaves the other tiles in the plain cross-fade.
 *
 * Browsers without the API never fire these events and navigate as usual.
 */
const HERO_NAME = 'gallery-hero';

const tiles = () => [...document.querySelectorAll('.photo_grid a.image_container')];

/** Matched on ?type= alone: both babies subtypes belong to the one babies tile. */
function nameTileFor(address) {
  const url = address ? new URL(address) : null;
  const type = url?.pathname === '/gallery.html' ? url.searchParams.get('type') : null;

  for (const tile of tiles()) {
    const isMatch = type !== null && new URL(tile.href).searchParams.get('type') === type;
    // Also clears the name a page restored from the back/forward cache still carries.
    tile.querySelector('img').style.viewTransitionName = isMatch ? HERO_NAME : '';
  }
}

window.addEventListener('pageswap', (event) => {
  if (event.viewTransition) nameTileFor(event.activation?.entry?.url);
});

window.addEventListener('pagereveal', (event) => {
  if (event.viewTransition) nameTileFor(window.navigation?.activation?.from?.url);
});
