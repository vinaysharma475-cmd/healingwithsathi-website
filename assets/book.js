/* Booking panel (opened from consent.js, which also tracks the booking steps): Calendly opens over the page instead of a cold new page load.
   The calendar is loaded in the background (after the page settles, or as soon as a
   visitor reaches for a booking link), so it is usually ready when they click.
   Without JavaScript the links still go straight to Calendly. */
(function () {
  var BASE = 'https://calendly.com/healingwithsathi/distance-reiki';
  var isBook = function (a) { return a && a.href && a.href.indexOf(BASE) === 0; };
  var box, frame, note, src = '', ready = false, lastFocus;

  function embedUrl(href) {
    var u = new URL(href || BASE + '?utm_source=website');
    u.searchParams.set('embed_domain', location.hostname);
    u.searchParams.set('embed_type', 'PopupText');
    return u.toString();
  }

  function build() {
    if (box) return;
    var css = document.createElement('style');
    css.textContent =
      '.hws-book{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(14,16,40,.72);opacity:0;pointer-events:none;transition:opacity .2s;overscroll-behavior:contain}' +
      '.hws-book.open{opacity:1;pointer-events:auto}' +
      '.hws-book .hws-in{position:relative;width:min(1000px,100%);height:min(720px,100%);background:#fafafa;border-radius:14px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
      '.hws-book iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent}' +
      '.hws-book .hws-note{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:inherit;font-size:16px;font-weight:500;line-height:1.4;color:#2b2f6b;text-align:center;padding:24px;background:#fafafa;transition:opacity .25s}' +
      '.hws-book.ready .hws-note{opacity:0;pointer-events:none}' +
      '.hws-book .hws-dot{width:28px;height:28px;border-radius:50%;border:3px solid #e3c27a;border-top-color:#2b2f6b;animation:hwsspin 1s linear infinite}' +
      '.hws-book .hws-note a{color:#2b2f6b;font-size:14px}' +
      '.hws-book .hws-x{position:absolute;top:10px;right:10px;z-index:2;width:40px;height:40px;border-radius:50%;border:0;background:#2b2f6b;color:#fff;font-size:22px;line-height:40px;cursor:pointer}' +
      '@media (max-width:640px){.hws-book .hws-in{width:100%;height:100%;border-radius:0}}' +
      '@keyframes hwsspin{to{transform:rotate(360deg)}}' +
      '@media (prefers-reduced-motion:reduce){.hws-book .hws-dot{animation:none}}';
    document.head.appendChild(css);
    box = document.createElement('div');
    box.className = 'hws-book';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Book a session with Sathi');
    box.innerHTML = '<div class="hws-in"><div class="hws-note"><span class="hws-dot" aria-hidden="true"></span>' +
      '<span>Opening Sathi\u2019s calendar\u2026</span><a class="hws-direct" href="' + BASE + '" target="_blank" rel="noopener">Taking long? Open it in a new tab</a></div>' +
      '<button class="hws-x" type="button" aria-label="Close">\u00d7</button></div>';
    note = box.querySelector('.hws-note');
    box.querySelector('.hws-x').addEventListener('click', close);
    // The fallback link must open normally, not be caught by the booking click handler.
    box.querySelector('.hws-direct').addEventListener('click', function (e) { e.stopPropagation(); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
    box.inert = true;
    box.setAttribute('aria-hidden', 'true');
    document.body.appendChild(box);
  }

  function load(href) {
    build();
    var want = embedUrl(href);
    if (want === src) return;
    src = want; ready = false;
    box.classList.remove('ready');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.title = 'Choose a time with Sathi';
      frame.setAttribute('loading', 'eager');
      box.querySelector('.hws-in').insertBefore(frame, note);
    }
    frame.src = want;
  }

  function open(href) {
    lastFocus = document.activeElement;
    load(href);
    box.querySelector('.hws-direct').href = href;
    box.classList.toggle('ready', ready);
    box.inert = false;
    box.removeAttribute('aria-hidden');
    box.classList.add('open');
    if (window.hwsBookShown) window.hwsBookShown();
    box.querySelector('.hws-x').focus();
  }

  function close() {
    box.classList.remove('open');
    box.inert = true;
    box.setAttribute('aria-hidden', 'true');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // Calendly tells the page when the calendar is showing and when a booking is made.
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
    var ev = e.data.event;
    if (ev === 'calendly.event_type_viewed' || ev === 'calendly.page_height' || ev === 'calendly.date_and_time_selected') {
      ready = true; if (box) box.classList.add('ready');
    }
  });

  // consent.js calls this on a plain click of a booking link (it also records the lead).
  // Only the main booking page is handled here; other Calendly links use its popup.
  window.hwsBookOpen = function () { return !!box && box.classList.contains('open'); };
  window.hwsBook = function (href) {
    if (href.indexOf(BASE) !== 0) return false;
    open(href);
    return true;
  };

  // Start loading as soon as someone reaches for a booking link...
  function intent(e) { var a = e.target.closest && e.target.closest('a[href]'); if (isBook(a)) load(a.href); }
  document.addEventListener('pointerover', intent, { passive: true });
  document.addEventListener('touchstart', intent, { passive: true });
  document.addEventListener('focusin', intent);

  // ...and otherwise a few seconds after the page has settled, unless data saver is on.
  var c = navigator.connection;
  if (!(c && (c.saveData || /2g/.test(c.effectiveType || '')))) {
    var later = function () { setTimeout(function () {
      var a = [].filter.call(document.querySelectorAll('a[href]'), isBook)[0];
      (window.requestIdleCallback || setTimeout)(function () { load(a ? a.href : null); });
    }, 4000); };
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
  }
})();
