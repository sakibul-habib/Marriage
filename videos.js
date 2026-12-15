function localFilm(title, file, { poster = `assets/films/${file}.jpg`, posterPortrait = false, portrait = false, anchor } = {}) {
  return { title, file, src: `assets/films/${file}.mp4`, poster, posterPortrait, portrait, anchor };
}

const documentaries = [
  localFilm('কক্সবাজারে দুই পরিবার', 'cox-bazar-family-documentary'),
  localFilm('ছোট ভাইদের সাথে পরন্ত এক টুকরো বিকেল', 'afternoon-with-brothers-v2', { poster: 'assets/films/afternoon-with-brothers.jpg', portrait: true, anchor: 'afternoon-with-brothers' }),
  localFilm('চাঁদপুরের লঞ্চ ভ্রমণ · ইলিশ ও তিন নদীর মোহনা', 'chandpur-river-journey', { anchor: 'chandpur-river-journey' }),
  localFilm('মাটির টানে এক দিন · শেরপুর ও সাদুল্লাপুর', 'village-day', { anchor: 'village-day-film' }),
];
const weddingFilms = [
  {
    title: 'আমাদের বিয়ের দিন · ৮:৫১',
    poster: 'assets/wedding-stage-family.webp',
    stream: 'assets/films/full-wedding-day/index.m3u8',
    anchor: 'full-wedding-day',
  },
  localFilm('সাকিব ও ইমা · Wedding Reel', 'sakib-ema-wedding-reel', { portrait: true, anchor: 'wedding-reel' }),
  localFilm('আমাদের বিয়ের গল্প · সম্পূর্ণ ওভারভিউ', 'wedding-complete-overview', { poster: 'assets/wedding-stage-family.webp' }),
  localFilm('আংটি ও কাবিন', 'rings-and-promises'),
  localFilm('বরযাত্রা ও বিয়ে', 'the-wedding-day', { poster: 'assets/wedding-stage-couple.webp', posterPortrait: true }),
  localFilm('বিদায়, বরণ ও বউভাত', 'farewell-and-homecoming'),
];

const albumVideos = [
  {"title":"আংটি পরানোর মুহূর্ত","id":"1vryHcCYDuorclKNlGrpriBvdikbs8axc","poster":"assets/video-engagement-ring.jpg"},
  {"title":"মসজিদে বিয়ে পড়ানো","id":"1vb80GrGJiPeaDUTnMbTqLDY5y9pRJshu","poster":"assets/video-mosque-nikah.jpg","portrait":true},
  {"title":"কাবিননামায় সই","id":"1vzBRQFFmg_eqB-OzG0U5pQgioCqBz7zA","poster":"assets/video-kabin-signing.jpg","portrait":true},
  {"title":"সাজানো বিয়ের গাড়ি","id":"1vKWmwZsnqQY1-r8yIckAKvaU8ikXFmrP","poster":"assets/video-wedding-car.jpg"},
  {"title":"বিয়ের মঞ্চে বরের আগমন","id":"1lmLD2Ea5BDF4GJmL2loadH88pHGjm9aM","poster":"assets/video-wedding-stage.jpg"},
  {"title":"বউ বিদায়","id":"1AjoMQJGCiEry4P_c7JPGC3aDdH6z3qaI","poster":"assets/video-farewell.jpg"},
  {"title":"বউ বরণ","id":"1XGXA2FJwAm_mn3wfikNdjwmVzZVxWCje","poster":"assets/video-welcome.jpg"},
  {"title":"ইমার জন্মদিনে কেক কাটা","id":"1YPbnnglXnHdES_lgr7hfvFJ7i4meRq6M","poster":"assets/video-birthday.jpg"},
  {"title":"সাকিবের বাড়ির বউভাত","id":"1UIwH7tOsqy_Yd39Lm5Xgu1iLymMg9NKx","poster":"assets/video-boubhat.jpg"},
];

if (videoMode) {
  const list = document.querySelector('#video-list');
  const filmList = document.querySelector('#film-list');
  const player = document.querySelector('#video-player');
  const preview = document.querySelector('#video-preview');
  const title = document.querySelector('#video-player-title');
  const original = document.querySelector('#video-original');
  const fullscreen = document.querySelector('#video-fullscreen');
  const error = document.querySelector('#video-load-error');
  const downloadError = error.textContent;
  let streamPlayer;
  let streamLibrary;

  function loadStreamLibrary() {
    streamLibrary ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/vendor/hls.light.min.js';
      script.onload = () => resolve(window.Hls);
      script.onerror = () => {
        streamLibrary = undefined;
        script.remove();
        reject(new Error('Could not load the video player'));
      };
      document.head.append(script);
    });
    return streamLibrary;
  }

  async function playStream(video, source) {
    try {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = source;
      } else {
        const Hls = await loadStreamLibrary();
        if (!preview.contains(video) || !player.open) return;
        if (!Hls?.isSupported()) throw new Error('Streaming is unavailable');
        streamPlayer = new Hls({ maxBufferLength: 24, maxMaxBufferLength: 48 });
        streamPlayer.on(Hls.Events.ERROR, (_, event) => {
          if (event.fatal && preview.contains(video)) error.hidden = false;
        });
        streamPlayer.loadSource(source);
        streamPlayer.attachMedia(video);
      }
      video.play().catch(() => {});
    } catch {
      if (preview.contains(video)) error.hidden = false;
    }
  }

  function openVideo(clip) {
    title.textContent = clip.title;
    error.hidden = true;
    original.hidden = Boolean(clip.stream);
    fullscreen.hidden = true;
    player.classList.toggle('video-portrait', Boolean(clip.portrait));
    if (clip.src || clip.stream) {
      const video = document.createElement('video');
      video.poster = clip.poster;
      video.controls = true;
      video.playsInline = true;
      video.setAttribute('aria-label', clip.title);
      video.addEventListener('error', () => { error.hidden = false; });
      preview.replaceChildren(video);
      player.showModal();
      if (clip.stream) {
        error.textContent = 'ভিডিওটি চালু হয়নি। পাতা রিফ্রেশ করে আবার চেষ্টা করুন।';
        playStream(video, clip.stream);
      } else {
        error.textContent = downloadError;
        original.href = clip.src;
        original.download = `${clip.file}.mp4`;
        original.textContent = 'MP4 ডাউনলোড করুন';
        video.src = clip.src;
        video.play().catch(() => {});
      }
    } else {
      const source = `https://drive.google.com/file/d/${encodeURIComponent(clip.id)}`;
      const frame = document.createElement('iframe');
      frame.src = `${source}/preview`;
      frame.title = clip.title;
      frame.allow = 'autoplay; fullscreen; picture-in-picture';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'no-referrer';
      original.href = `${source}/view`;
      original.removeAttribute('download');
      original.textContent = 'ভিডিওটি Google Drive-এ খুলুন';
      preview.replaceChildren(frame);
      fullscreen.hidden = !document.fullscreenEnabled || !frame.requestFullscreen;
      player.showModal();
    }
  }

  function videoCard(clip) {
    const button = document.createElement('button');
    button.className = 'video-card';
    if (clip.portrait || clip.posterPortrait) button.classList.add('video-card-portrait');
    button.type = 'button';
    if (clip.anchor) button.id = clip.anchor;
    const poster = document.createElement('span');
    poster.className = 'video-poster';
    const image = document.createElement('img');
    image.src = clip.poster;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const play = document.createElement('span');
    play.className = 'video-play-icon';
    play.textContent = '▶';
    play.setAttribute('aria-hidden', 'true');
    poster.append(image, play);
    const label = document.createElement('span');
    label.className = 'video-card-label';
    label.textContent = clip.title;
    button.append(poster, label);
    button.addEventListener('click', () => openVideo(clip));
    return button;
  }

  document.querySelector('#documentary-list').append(...documentaries.map(videoCard));
  filmList.append(...weddingFilms.map(videoCard));
  list.append(...albumVideos.map(videoCard));
  // Album mode is revealed by JavaScript, so scroll after its content exists.
  const target = window.location.hash.slice(1);
  if (['documentaries', 'wedding-films', 'full-wedding-day', 'wedding-reel', 'afternoon-with-brothers', 'chandpur-river-journey', 'village-day-film'].includes(target)) {
    document.getElementById(target).scrollIntoView();
  }

  fullscreen.addEventListener('click', () => {
    const frame = preview.querySelector('iframe');
    frame?.requestFullscreen().catch(() => { fullscreen.hidden = true; });
  });

  player.addEventListener('close', () => {
    preview.querySelector('video')?.pause();
    streamPlayer?.destroy();
    streamPlayer = undefined;
    preview.replaceChildren();
  });
  player.addEventListener('click', event => {
    if (event.target === player) player.close();
  });
}
