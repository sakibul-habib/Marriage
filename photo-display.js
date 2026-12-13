function applyPhoto(image, photo, source = photo.src) {
  gradePhoto(image, photo.src, photo.driveId);
  image.src = source;
  image.alt = photo.alt;
  image.style.setProperty('--crop', photo.crop ?? 'center');
  image.hidden = false;
}
