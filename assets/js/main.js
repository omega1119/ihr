(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const menuToggle = document.querySelector('.nav__toggle');
  const nav = document.querySelector('.nav__links');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ── Cookie Consent Injector ──────────────────────────────
  // Usage: <body data-cookie-consent>
  function initCookieConsent() {
    if (!document.body || !document.body.hasAttribute('data-cookie-consent')) return;

    // Avoid double-injecting if the script runs more than once.
    if (document.querySelector('.cookie-consent')) return;

    // Resolve a root-relative privacy link so it works from any page depth.
    const privacyHref = '/privacy.html';

    const banner = document.createElement('div');
    banner.className = 'cookie-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML =
      '<div class="cookie-consent__content">' +
        '<div class="cookie-consent__text">' +
          'We use cookies to analyse site traffic. ' +
          'Click "Accept" to allow them. ' +
          '<a href="' + privacyHref + '">Privacy policy</a>' +
        '</div>' +
        '<div class="cookie-consent__buttons">' +
          '<button type="button" class="cookie-consent__btn cookie-consent__btn--accept">Accept</button>' +
          '<button type="button" class="cookie-consent__btn cookie-consent__btn--deny">Deny</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(banner);

    const acceptBtn = banner.querySelector('.cookie-consent__btn--accept');
    const denyBtn = banner.querySelector('.cookie-consent__btn--deny');
    const consent = (function () {
      try { return localStorage.getItem('cookieConsent'); } catch (_) { return null; }
    })();

    if (!consent) {
      banner.classList.add('show');
    } else if (consent === 'accepted') {
      enableAnalytics();
    }

    acceptBtn.addEventListener('click', function () {
      try { localStorage.setItem('cookieConsent', 'accepted'); } catch (_) { /* ignore */ }
      banner.classList.remove('show');
      enableAnalytics();
    });

    denyBtn.addEventListener('click', function () {
      try { localStorage.setItem('cookieConsent', 'denied'); } catch (_) { /* ignore */ }
      banner.classList.remove('show');
      disableAnalytics();
    });
  }

  function enableAnalytics() {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
    }
  }

  function disableAnalytics() {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
  }

  initCookieConsent();

  // ── Reveals ──────────────────────────────────────────────
  // .reveal fades up; .reveal-lines slides each child <span> up in turn.
  function initReveals() {
    document.querySelectorAll('.reveal-lines > span').forEach(function (span) {
      const inner = document.createElement('i');
      while (span.firstChild) inner.appendChild(span.firstChild);
      span.appendChild(inner);
    });
    document.querySelectorAll('.reveal-lines').forEach(function (el) {
      el.querySelectorAll(':scope > span > i').forEach(function (inner, n) {
        inner.style.transitionDelay = n * 90 + 'ms';
      });
    });

    const nodes = Array.prototype.slice.call(document.querySelectorAll('.reveal, .reveal-lines'));
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) {
      nodes.forEach(function (el) { el.classList.add('in'); });
      return;
    }

    document.documentElement.classList.add('io');
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    nodes.forEach(function (el) { observer.observe(el); });

    // Safety net for anything already scrolled past (deep links, fast flings).
    function sweep() {
      const h = window.innerHeight;
      nodes.forEach(function (el) {
        if (el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < h) el.classList.add('in');
      });
    }
    let pending = 0;
    window.addEventListener('scroll', function () {
      if (!pending) pending = setTimeout(function () { pending = 0; sweep(); }, 150);
    }, { passive: true });
    window.addEventListener('load', function () { setTimeout(sweep, 600); });
  }

  // ── Click-to-load players ────────────────────────────────
  // Nothing is requested from YouTube or Bandcamp until the visitor presses play.
  function initPlayers() {
    document.querySelectorAll('[data-yt]').forEach(function (box) {
      box.addEventListener('click', function () {
        if (box.querySelector('iframe')) return;
        const frame = document.createElement('iframe');
        frame.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1&rel=0&modestbranding=1';
        frame.title = box.dataset.ytTitle || 'YouTube video';
        frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        box.appendChild(frame);
        const play = box.querySelector('.yt__play');
        if (play) play.remove();
      });
    });

    document.querySelectorAll('[data-bc-album]').forEach(function (section) {
      const player = section.querySelector('.player');
      const buttons = section.querySelectorAll('[data-bc-track]');
      if (!player) return;
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
          const frame = document.createElement('iframe');
          frame.src = 'https://bandcamp.com/EmbeddedPlayer/album=' + section.dataset.bcAlbum +
            '/size=large/bgcol=0c0c0c/linkcol=d31919/tracklist=false/artwork=small/track=' +
            btn.dataset.bcTrack + '/transparent=true/';
          frame.title = 'Bandcamp player: ' + btn.dataset.bcTitle;
          frame.setAttribute('seamless', '');
          player.innerHTML = '';
          player.appendChild(frame);
          player.classList.add('is-loaded');
        });
      });
    });
  }

  // ── Scroll engine ────────────────────────────────────────
  // Pinned sections ([data-pin]) get their scroll progress (0..1) as --p.
  // The horizontal track, LP scrub captions, parallax ([data-speed]) and
  // drifting strips ([data-drift]) are all driven from the same rAF tick.
  function initScroll() {
    const header = document.getElementById('nav');
    const hasHero = !!document.querySelector('.hero');
    if (header && !hasHero) header.classList.add('is-solid');

    const pins = Array.prototype.slice.call(document.querySelectorAll('[data-pin]'));
    const hscroll = document.querySelector('.hscroll');
    const track = hscroll && hscroll.querySelector('.hscroll__track');
    const scrub = document.querySelector('.scrub');
    const caps = scrub ? Array.prototype.slice.call(scrub.querySelectorAll('.cap')) : [];
    const parallax = Array.prototype.slice.call(document.querySelectorAll('[data-speed]'));
    const drifts = Array.prototype.slice.call(document.querySelectorAll('[data-drift]'));
    const noParallax = window.matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)');
    const PARALLAX_MAX = 48;

    if (!header && !pins.length && !parallax.length && !drifts.length) return;

    function progress(el) {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / (total || 1)));
    }

    let ticking = false;

    function frame() {
      ticking = false;
      const vh = window.innerHeight;
      if (header && hasHero) header.classList.toggle('is-solid', window.scrollY > vh * 0.8);
      if (reduceMotion) return;

      pins.forEach(function (el) {
        el.style.setProperty('--p', progress(el).toFixed(4));
      });

      if (hscroll && track) {
        const dist = Math.max(0, track.scrollWidth - window.innerWidth);
        track.style.setProperty('--x', (progress(hscroll) * dist).toFixed(1));
      }

      if (scrub && caps.length) {
        const sp = progress(scrub);
        caps.forEach(function (cap, i) {
          cap.classList.toggle('on', sp >= (i / caps.length) * 0.9 + 0.02);
        });
      }

      if (!noParallax.matches) {
        parallax.forEach(function (el) {
          const own = el._py || 0;
          const r = el.getBoundingClientRect();
          const top = r.top - own;
          if (r.bottom - own < -200 || top > vh + 200) return;
          const centre = top + r.height / 2 - vh / 2;
          const py = Math.max(-PARALLAX_MAX, Math.min(PARALLAX_MAX, centre * parseFloat(el.dataset.speed)));
          el._py = el.classList.contains('g') ? py : 0;
          el.style.setProperty('--py', py.toFixed(1) + 'px');
        });
      }

      drifts.forEach(function (row) {
        const section = row.parentElement;
        const r = section.getBoundingClientRect();
        if (r.top > vh || r.bottom < 0) return;
        const max = Math.max(0, row.scrollWidth - window.innerWidth);
        const t = Math.min(1, Math.max(0, 1 - r.bottom / (vh + r.height)));
        row.style.setProperty('--cx', (-max * t).toFixed(1));
      });
    }

    function request() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(frame);
      }
    }

    function resetParallax() {
      if (!noParallax.matches) return;
      parallax.forEach(function (el) {
        el._py = 0;
        el.style.removeProperty('--py');
      });
    }

    if (noParallax.addEventListener) noParallax.addEventListener('change', resetParallax);
    resetParallax();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    frame();
  }

  initReveals();
  initPlayers();
  initScroll();

  const feedContainer = document.getElementById('instagram-feed');
  if (!feedContainer) {
    return;
  }

  const BEHOLD_FEED_URL = 'https://feeds.behold.so/gyBRr7hGsNpXajj6h7E4';
  const MAX_POSTS = 9;

  function formatDate(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function pickThumbnail(post) {
    const sizes = post.sizes || {};
    const medium = sizes.medium && sizes.medium.mediaUrl;
    const small = sizes.small && sizes.small.mediaUrl;
    const large = sizes.large && sizes.large.mediaUrl;
    if (medium) return medium;
    if (small) return small;
    if (large) return large;
    if (post.mediaType === 'VIDEO' && post.thumbnailUrl) return post.thumbnailUrl;
    return post.mediaUrl || '';
  }

  function renderPosts(posts) {
    feedContainer.innerHTML = '';

    if (!posts.length) {
      renderEmpty();
      return;
    }

    posts.forEach(function (post) {
      const a = document.createElement('a');
      a.className = 'feed-tile';
      a.href = post.permalink || 'https://www.instagram.com/vosforisofficial/';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      const thumb = pickThumbnail(post);
      if (thumb) {
        const img = document.createElement('img');
        img.className = 'feed-tile__image';
        img.src = thumb;
        img.alt = (post.prunedCaption || '').slice(0, 120);
        img.loading = 'lazy';
        a.appendChild(img);
      }

      if (post.mediaType === 'VIDEO' || post.isReel) {
        const badge = document.createElement('span');
        badge.className = 'feed-tile__badge';
        badge.textContent = post.isReel ? 'Reel' : 'Video';
        a.appendChild(badge);
      } else if (post.mediaType === 'CAROUSEL_ALBUM') {
        const badge = document.createElement('span');
        badge.className = 'feed-tile__badge';
        badge.textContent = 'Album';
        a.appendChild(badge);
      }

      const overlay = document.createElement('div');
      overlay.className = 'feed-tile__overlay';

      if (post.timestamp) {
        const time = document.createElement('time');
        time.className = 'feed-tile__date';
        time.dateTime = post.timestamp;
        time.textContent = formatDate(post.timestamp);
        overlay.appendChild(time);
      }

      const caption = post.prunedCaption || post.caption || '';
      if (caption) {
        const p = document.createElement('p');
        p.className = 'feed-tile__caption';
        p.textContent = caption.length > 110 ? caption.slice(0, 107) + '...' : caption;
        overlay.appendChild(p);
      }

      a.appendChild(overlay);
      feedContainer.appendChild(a);
    });
  }

  function renderEmpty() {
    feedContainer.innerHTML = '';
    const a = document.createElement('a');
    a.className = 'feed-tile feed-tile--empty';
    a.href = 'https://www.instagram.com/vosforisofficial/';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.innerHTML =
      '<div class="feed-tile__overlay"><p class="feed-tile__caption">Open Instagram profile</p></div>';
    feedContainer.appendChild(a);
  }

  function renderLoading() {
    feedContainer.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const div = document.createElement('div');
      div.className = 'feed-tile feed-tile--skeleton';
      feedContainer.appendChild(div);
    }
  }

  async function loadInstagramFeed() {
    renderLoading();

    const controller = new AbortController();
    const timeout = setTimeout(function () {
      controller.abort();
    }, 8000);

    try {
      const response = await fetch(BEHOLD_FEED_URL, { signal: controller.signal });
      if (!response.ok) {
        throw new Error('Feed request failed: ' + response.status);
      }

      const data = await response.json();
      const posts = Array.isArray(data.posts) ? data.posts.slice(0, MAX_POSTS) : [];
      renderPosts(posts);
    } catch (_error) {
      renderEmpty();
    } finally {
      clearTimeout(timeout);
    }
  }

  loadInstagramFeed();
})();
