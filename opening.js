const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const openingName = document.body.dataset.opening;
const openingMarkup = {
  story: `
    <div class="opening-envelope">
      <div class="opening-note"><span>❧</span>আমাদের গল্প</div>
      <div class="opening-pocket"></div>
      <div class="opening-flap"></div>
      <span class="opening-seal">❋</span>
    </div>`,
  keepsake: `
    <div class="opening-folio">
      <div class="opening-certificate"><span>❧</span><i>Sakib &amp; Ema</i><b>❋</b></div>
      <div class="opening-cover opening-cover-left"><span>❧</span></div>
      <div class="opening-cover opening-cover-right"><span>❧</span></div>
      <div class="opening-ribbon"><span></span><span></span><i></i></div>
    </div>`,
  album: `
    <div class="opening-photo-intro">
      <div class="opening-photo-stack">
        <div class="opening-photo opening-photo-first"><img src="assets/first-meet-1.jpg" alt=""></div>
        <div class="opening-photo opening-photo-second"><img src="assets/garden-wedding-portrait.webp" alt=""></div>
        <div class="opening-photo opening-photo-third"><img src="assets/together-waterbike.jpg" alt=""></div>
      </div>
      <span class="opening-photo-title">ছবিতে ফিরে দেখা</span>
    </div>`,
};
let activeOpening;

function playOpening() {
  if (activeOpening || reducedMotion.matches) return;

  const scene = document.createElement('div');
  scene.className = `opening-scene opening-${openingName}`;
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = openingMarkup[openingName];
  gradeStaticPhotos(scene);
  activeOpening = scene;
  document.body.append(scene);

  function finishOpening() {
    window.clearTimeout(cleanup);
    scene.remove();
    activeOpening = null;
  }

  const cleanup = window.setTimeout(finishOpening, 2150);
  scene.addEventListener('animationend', event => {
    if (event.target === scene) finishOpening();
  });
}

playOpening();
document.querySelectorAll('[data-replay-opening]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (link.hasAttribute('aria-current')) event.preventDefault();
    playOpening();
  });
});
