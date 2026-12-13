const shadowGamma = [1, 0.93, 0.84, 0.74];
const photoFilterNamespace = 'http://www.w3.org/2000/svg';

function makePhotoFilter(tag, attributes) {
  const node = document.createElementNS(photoFilterNamespace, tag);
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
  return node;
}

const photoFilters = makePhotoFilter('svg', {
  width: 0,
  height: 0,
  'aria-hidden': 'true',
  class: 'photo-filters',
});
const photoFilterDefs = makePhotoFilter('defs', {});
photoFilters.append(photoFilterDefs);
document.body.prepend(photoFilters);

function photoToneFilter(tone, detail) {
  const id = `photo-tone-${tone}-${detail}`;
  if (!document.getElementById(id)) {
    const filter = makePhotoFilter('filter', { id, 'color-interpolation-filters': 'sRGB' });
    if (tone) {
      const transfer = makePhotoFilter('feComponentTransfer', {});
      for (const channel of ['R', 'G', 'B']) {
        transfer.append(makePhotoFilter(`feFunc${channel}`, {
          type: 'gamma', amplitude: 1, exponent: shadowGamma[tone], offset: 0,
        }));
      }
      filter.append(transfer);
    }
    if (detail) {
      filter.append(makePhotoFilter('feConvolveMatrix', {
        order: 3,
        kernelMatrix: '0 -.10 0 -.10 1.40 -.10 0 -.10 0',
        edgeMode: 'duplicate',
        preserveAlpha: 'true',
      }));
    }
    photoFilterDefs.append(filter);
  }
  return `url("#${id}")`;
}

function gradePhoto(image, src, driveId, measuredDetail) {
  const file = src?.split('/').pop();
  if (window.applyStoryPhotoGrade?.(image, file)) return;
  const grade = window.photoGrades[file] ?? window.photoGrades[driveId];
  if (!grade) {
    image.style.removeProperty('filter');
    return;
  }

  const [tone, exposure, contrast, saturation, warmth, defaultDetail] = grade;
  const detail = measuredDetail ?? defaultDetail;
  const filters = [];
  if (tone || detail) filters.push(photoToneFilter(tone, detail));
  if (exposure !== 1) filters.push(`brightness(${exposure})`);
  if (contrast !== 1) filters.push(`contrast(${contrast})`);
  if (warmth) filters.push(`sepia(${warmth})`);
  if (saturation !== 1) filters.push(`saturate(${saturation})`);
  image.style.filter = filters.join(' ') || 'none';
}

function gradeStaticPhotos(container) {
  container.querySelectorAll('img[src]').forEach(image => gradePhoto(image, image.getAttribute('src')));
}

gradeStaticPhotos(document);
