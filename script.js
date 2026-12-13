const photos = window.albumPhotos ?? [];
const storyLink = document.querySelector('#open-story');
const artwork = document.querySelector('.hero-art');
const largeStoryFeatures = new Set([
  'wedding-prep-prayer.jpg', 'wedding-stage-family.jpg',
  'farewell-embrace.jpg', 'boubhat-family-canopy.jpg',
]);

function showStoryPhoto(image, photo) {
  const file = photo.src.split('/').pop();
  const source = largeStoryFeatures.has(file) ? `assets/story/${file}` : photo.src;
  applyPhoto(image, photo, source);
}

if (window.location.hash === '#album') window.location.replace('album.html');

storyLink.addEventListener('click', () => artwork.classList.add('is-open'));

const cover = photos.find(photo => photo.cover);
if (cover) showStoryPhoto(document.querySelector('#cover'), cover);
document.querySelectorAll('[data-feature]').forEach(image => {
  const photo = photos.find(item => item.category === image.dataset.feature && item.feature);
  if (photo) showStoryPhoto(image, photo);
});
