const driveCatalog = window.drivePhotoCatalog ?? { existing: {}, additional: [] };
const featuredPhotos = (window.albumPhotos ?? []).map(photo => ({
  ...photo,
  driveId: driveCatalog.existing[photo.src],
}));
const photos = [...featuredPhotos, ...driveCatalog.additional];
const gallery = document.querySelector('#gallery');
const filters = document.querySelector('.filters');
const sylhetChapter = document.querySelector('#sylhet-chapter');
const lightbox = document.querySelector('#lightbox');
const largePhoto = document.querySelector('#lightbox-photo');
const count = document.querySelector('#photo-count');
const albumCount = document.querySelector('#album-count');
const pagination = document.querySelector('.album-pagination');
const morePhotos = document.querySelector('#more-photos');
const originalPhoto = document.querySelector('#original-photo');
const photoError = document.querySelector('#photo-error');
const albumParams = new URLSearchParams(window.location.search);
const videoMode = albumParams.get('media') === 'video';
const number = new Intl.NumberFormat('bn-BD');
const batchSize = 36;
let visiblePhotos = photos;
let activePhoto = 0;
let renderedPhotos = 0;
let lightboxFallback;
const tileSize = window.innerWidth <= 640 && window.devicePixelRatio <= 1.5 ? 640 : 960;

function displayAlbumPhoto(image, photo, size, useDrive = false) {
  if (photo.src && !useDrive) {
    applyPhoto(image, photo);
    return;
  }
  image.referrerPolicy = 'no-referrer';
  applyPhoto(image, photo, `https://drive.google.com/thumbnail?id=${encodeURIComponent(photo.driveId)}&sz=w${size}`);
}

function showPhoto(index) {
  activePhoto = (index + visiblePhotos.length) % visiblePhotos.length;
  const photo = visiblePhotos[activePhoto];
  photoError.hidden = true;
  const hasLocalOrientationFix = /\/(?:cox-bazar-|drive-coast-|birthday-cake\.jpg$)/.test(photo.src ?? '');
  const useDrive = Boolean(photo.src && photo.driveId && !hasLocalOrientationFix);
  lightboxFallback = useDrive ? photo : undefined;
  displayAlbumPhoto(largePhoto, photo, 2560, useDrive);
  originalPhoto.hidden = !photo.driveId;
  if (photo.driveId) originalPhoto.href = `https://drive.google.com/file/d/${encodeURIComponent(photo.driveId)}/view`;
  count.textContent = `${number.format(activePhoto + 1)} / ${number.format(visiblePhotos.length)}`;
}

function showGallery(category) {
  const isSylhet = category === 'sylhet';
  sylhetChapter.hidden = !isSylhet;
  gallery.classList.toggle('gallery-sylhet', isSylhet);
  visiblePhotos = category === 'all' ? photos : photos.filter(photo => photo.category === category);
  renderedPhotos = 0;
  gallery.replaceChildren();
  showMorePhotos();
}

function showMorePhotos() {
  const nextBatch = visiblePhotos.slice(renderedPhotos, renderedPhotos + batchSize);
  gallery.append(...nextBatch.map((photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    if (photo.wide) button.classList.add('gallery-wide');
    if (!photo.src) button.classList.add('gallery-drive-photo');
    button.setAttribute('aria-label', `${photo.alt}। বড় করে দেখুন`);
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => {
      image.hidden = true;
      button.classList.add('gallery-unavailable');
      const label = document.createElement('span');
      label.textContent = 'ছবিটি খুলুন';
      label.setAttribute('aria-hidden', 'true');
      button.append(label);
    }, { once: true });
    displayAlbumPhoto(image, photo, tileSize);
    button.append(image);
    const photoIndex = renderedPhotos + index;
    button.addEventListener('click', () => {
      showPhoto(photoIndex);
      lightbox.showModal();
    });
    return button;
  }));
  renderedPhotos += nextBatch.length;
  pagination.hidden = visiblePhotos.length === 0;
  morePhotos.hidden = renderedPhotos >= visiblePhotos.length;
  albumCount.textContent = `${number.format(visiblePhotos.length)}টির মধ্যে ${number.format(renderedPhotos)}টি ছবি দেখানো হচ্ছে`;
}

morePhotos.addEventListener('click', showMorePhotos);
largePhoto.addEventListener('error', () => {
  if (lightboxFallback) {
    applyPhoto(largePhoto, lightboxFallback);
    lightboxFallback = undefined;
    return;
  }
  largePhoto.hidden = true;
  photoError.hidden = false;
});
largePhoto.addEventListener('load', () => {
  const photo = visiblePhotos[activePhoto];
  const detail = Number(Math.min(largePhoto.naturalWidth, largePhoto.naturalHeight) < 850);
  gradePhoto(largePhoto, photo.src, photo.driveId, detail);
});

if (videoMode) {
  document.querySelector('#photo-panel').hidden = true;
  document.querySelector('#video-panel').hidden = false;
  document.querySelector('#photo-mode').removeAttribute('aria-current');
  document.querySelector('#video-mode').setAttribute('aria-current', 'page');
}

if (!videoMode && photos.length > 0) {
  filters.hidden = false;
  filters.querySelectorAll('button').forEach(button => {
    button.hidden = button.dataset.filter !== 'all'
      && !photos.some(photo => photo.category === button.dataset.filter);
  });
  const requested = albumParams.get('chapter');
  const category = photos.some(photo => photo.category === requested) ? requested : 'all';
  selectAlbumFilter(category);
}

function selectAlbumFilter(category) {
  filters.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  });
  showGallery(category);
}

filters.addEventListener('click', event => {
  const selected = event.target.closest('[data-filter]');
  if (selected) selectAlbumFilter(selected.dataset.filter);
});

document.querySelector('#previous').addEventListener('click', () => showPhoto(activePhoto - 1));
document.querySelector('#next').addEventListener('click', () => showPhoto(activePhoto + 1));
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  showPhoto(activePhoto + (event.key === 'ArrowRight' ? 1 : -1));
});
