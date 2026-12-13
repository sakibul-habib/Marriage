// Each row holds the shadow, midtone and white points, then saturation,
// red/green/blue balance, and the amount of edge sharpening.
const storyPhotoCorrections = {
  // Cover and first photographs
  'engagement-cover.jpg':         [.274, .533, .988, .96, 1.013, 1.004, .993, .037],
  'first-exchange-2.jpg':         [.264, .514, .992, .95, 1.000, 1.004, 1.024, .045],
  'first-exchange-7.jpg':         [.261, .542, .993, .94, 1.014, .981, 1.025, .073],
  'first-meet-1.jpg':             [.254, .514, .994, .97, 1.000, 1.000, 1.011, .041],

  // Engagement and kabin
  'engagement-ema-garden-backdrop.jpg': [.259, .518, .992, .95, 1.000, 1.004, 1.003, .029],
  'engagement-ema-profile.jpg':   [.270, .526, .995, .96, .996, 1.004, 1.009, .029],
  'engagement-ema-portrait.jpg':  [.259, .519, .993, .97, 1.000, 1.005, 1.010, .029],
  'engagement-ema-henna.jpg':     [.258, .515, .993, .97, 1.000, 1.004, 1.009, .029],
  'kabin-signing-close.jpg':      [.302, .545, .995, .97, .991, 1.004, 1.021, .036],
  'kabin-together-four.jpg':     [.265, .523, .994, .95, 1.012, 1.004, .992, .030],
  'kabin-together-three.jpg':    [.268, .524, .994, .95, 1.012, 1.004, .992, .030],
  'memory-1.jpg':                 [.293, .549, .991, .96, 1.025, 1.003, .976, .045],
  'engagement-ring.jpg':          [.280, .530, .990, .98, 1.013, 1.002, .983, .054],
  'engagement-accessories.jpg':   [.311, .547, .991, .90, 1.000, 1.017, 1.014, .041],
  'engagement-tray.jpg':          [.261, .519, .992, .94, 1.002, 1.012, 1.014, .055],
  'kabin-signing.jpg':            [.280, .531, .995, .97, 1.010, 1.003, .988, .043],
  'kabin-mosque-ceremony.jpg':    [.274, .528, .996, 1.00, 1.012, 1.010, .987, .039],
  'kabin-mosque-gathering.jpg':   [.276, .529, .996, 1.00, 1.018, 1.008, .992, .039],
  'kabin-bride.jpg':              [.282, .537, .993, .94, 1.001, 1.010, .993, .042],

  // Groom's procession and wedding stage
  'wedding-prep-groom-ready.jpg': [.277, .530, .992, .96, .985, 1.003, 1.049, .042],
  'wedding-prep-prayer.jpg':      [.324, .565, .998, .89, .971, 1.012, 1.071, .041],
  'wedding-prep-leaving-home.jpg':[.294, .548, .976, .96, 1.005, 1.008, 1.011, .047],
  'wedding-prep-bridal-car.jpg':  [.269, .521, .991, 1.02, 1.014, 1.004, .988, .047],
  'wedding-prep-inside-car.jpg':  [.315, .552, .969, .98, 1.007, 1.005, 1.014, .044],
  'wedding-stage-family.jpg':     [.286, .537, .989, .95, 1.002, 1.014, 1.008, .047],
  'wedding-stage-couple.jpg':     [.283, .533, .984, .96, 1.000, 1.012, 1.014, .047],
  'wedding-stage-guests.jpg':     [.298, .554, .994, .96, 1.003, 1.012, 1.008, .045],
  'wedding-stage-wide.jpg':       [.305, .549, .982, .98, 1.004, 1.010, 1.012, .046],

  // Farewell and welcome
  'farewell-embrace.jpg':         [.327, .563, .995, .96, .996, 1.007, 1.031, .040],
  'farewell-family.jpg':          [.321, .554, .995, .96, .994, 1.009, 1.024, .040],
  'farewell-stairs.jpg':          [.303, .541, .974, .92, .990, 1.005, 1.031, .054],
  'farewell-car.jpg':             [.293, .541, .979, .95, 1.002, 1.012, 1.010, .042],
  'welcome-entering.jpg':         [.311, .549, .989, .94, 1.008, 1.007, 1.005, .050],
  'welcome-arrival.jpg':          [.315, .549, .982, .93, 1.001, 1.013, 1.005, .051],
  'welcome-doorstep.jpg':         [.308, .543, .982, .95, 1.009, 1.008, 1.010, .052],
  'welcome-couple.jpg':           [.285, .536, .995, .97, 1.024, 1.005, .980, .041],

  // Birthday, reception, and travel
  'birthday-cutting.jpg':         [.302, .548, .997, .89, .962, 1.014, 1.072, .049],
  'birthday-cake.jpg':            [.275, .524, .995, .90, 1.006, .997, 1.020, .049],
  'birthday-sharing.jpg':         [.291, .537, .998, .89, .960, 1.014, 1.068, .051],
  'birthday-gift.jpg':            [.299, .543, .998, .87, .960, 1.015, 1.070, .052],
  'boubhat-family-canopy.jpg':    [.269, .528, .982, .90, .977, 1.039, 1.004, .046],
  'boubhat-bride.jpg':            [.286, .540, .990, .87, .957, 1.067, .993, .043],
  'boubhat-family.jpg':           [.285, .537, .991, .88, .950, 1.073, .993, .044],
  'boubhat-meal.jpg':             [.294, .542, .986, .88, .971, 1.048, .983, .045],
  'cox-bazar-41.jpg':             [.256, .509, .987, .99, 1.035, .997, .978, .038],
};

function applyStoryPhotoGrade(image, file) {
  const correction = storyPhotoCorrections[file];
  if (!correction) return false;

  const [shadow, mid, white, saturation, red, green, blue, sharpness] = correction;
  const id = `story-grade-${file.replace('.jpg', '')}`;
  if (!document.getElementById(id)) {
    const filter = makePhotoFilter('filter', {
      id,
      'color-interpolation-filters': 'sRGB',
    });
    const transfer = makePhotoFilter('feComponentTransfer', {});
    const highlights = .75 + (mid - .50) * .42;
    for (const [channel, balance] of Object.entries({ R: red, G: green, B: blue })) {
      const values = [0, shadow * balance, mid * balance, highlights * balance, white];
      transfer.append(makePhotoFilter(`feFunc${channel}`, {
        type: 'table', tableValues: values.map(value => value.toFixed(4)).join(' '),
      }));
    }
    filter.append(
      transfer,
      makePhotoFilter('feColorMatrix', { type: 'saturate', values: saturation }),
      makePhotoFilter('feConvolveMatrix', {
        order: 3,
        kernelMatrix: `0 ${-sharpness} 0 ${-sharpness} ${1 + 4 * sharpness} ${-sharpness} 0 ${-sharpness} 0`,
        edgeMode: 'duplicate',
        preserveAlpha: 'true',
      }),
    );
    photoFilterDefs.append(filter);
  }
  image.style.filter = `url("#${id}")`;
  return true;
}

function useOriginalStoryPhoto(image) {
  const source = image.getAttribute('src');
  if (source?.startsWith('assets/story/')) {
    image.src = source.replace('assets/story/', 'assets/');
  }
}

// Capture image errors because they do not bubble. Some eager images can
// finish before the deferred script starts, so check those once as well.
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) useOriginalStoryPhoto(event.target);
}, true);
document.querySelectorAll('img[src^="assets/story/"]').forEach(image => {
  if (image.complete && !image.naturalWidth) useOriginalStoryPhoto(image);
});
