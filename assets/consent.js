/* Analytics (GA4 + Microsoft Clarity) with a consent banner.
   Visitors in Europe (EEA, UK, Switzerland) are tracked only after they accept.
   Elsewhere tracking starts at once; anyone can change it via [data-consent-open]. */
(function () {
  // Team devices (opened once with ?team=1, undone with ?team=0), local previews and
  // the pages.dev address load no analytics; every tracking call below is then a no-op.
  var TEAM_KEY = 'hws_team';
  var team = false;
  try {
    var flag = new URLSearchParams(location.search).get('team');
    if (flag === '1') localStorage.setItem(TEAM_KEY, '1');
    else if (flag === '0') localStorage.removeItem(TEAM_KEY);
    team = localStorage.getItem(TEAM_KEY) === '1';
  } catch (e) {}
  var host = location.hostname;
  var devHost = host === 'localhost' || host === '127.0.0.1' || /\.pages\.dev$/.test(host);
  if (team || devHost) console.info('Team device: analytics off');
  var track = !team && !devHost && host === 'healingwithsathi.com';
  var GA_ID = 'G-448VS4KNVN';
  var CLARITY_ID = 'ztc6oip7xj';
  var KEY = 'hws-consent'; // 'granted' | 'denied'
  var EU = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var inEurope = /^Europe\//.test(tz) || tz === 'Atlantic/Reykjavik' || tz === 'Atlantic/Canary' || tz === 'Atlantic/Madeira';

  // Google Consent Mode v2: denied for Europe (by IP, decided by Google), granted elsewhere.
  window.dataLayer = window.dataLayer || [];
  function gtag() { if (track) dataLayer.push(arguments); }
  function clarity() { if (track && window.clarity) window.clarity.apply(null, arguments); }
  if (track) window.gtag = gtag;
  var DENIED = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  var GRANTED = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
  gtag('consent', 'default', Object.assign({}, DENIED, { region: EU, wait_for_update: 500 }));
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  if (stored) gtag('consent', 'update', stored === 'granted' ? GRANTED : DENIED);
  gtag('js', new Date());
  gtag('config', GA_ID);
  if (track) {
    var g = document.createElement('script');
    g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(g);

    // Microsoft Clarity. Without a consent signal it runs cookieless for European visitors.
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }
  function clarityConsent(ok) {
    clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: ok ? 'granted' : 'denied' });
  }
  if (stored) clarityConsent(stored === 'granted');
  else if (!inEurope) clarityConsent(true);

  function decide(ok) {
    try { localStorage.setItem(KEY, ok ? 'granted' : 'denied'); } catch (e) {}
    gtag('consent', 'update', ok ? GRANTED : DENIED);
    clarityConsent(ok);
    hide();
  }

  // Banner
  var bar;
  function hide() { if (bar) bar.hidden = true; }
  function show() {
    if (!bar) {
      var st = document.createElement('style');
      st.textContent = '.hws-cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:520px;margin:0 auto;background:#1C2240;color:#F5F1EA;border-radius:16px;padding:18px 20px;border:1px solid rgba(227,167,58,.45);font:15px/1.5 "Inter Tight",system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.35)}.hws-cc p{margin:0 0 14px}.hws-cc div{display:flex;gap:10px;flex-wrap:wrap}.hws-cc button{font:inherit;font-weight:600;border-radius:999px;padding:9px 18px;cursor:pointer;border:1px solid #E3A73A}.hws-cc .y{background:#E3A73A;color:#14182F}.hws-cc .n{background:transparent;color:#F5F1EA}.hws-cc[hidden]{display:none}';
      document.head.appendChild(st);
      bar = document.createElement('div');
      bar.className = 'hws-cc'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', 'Cookie choice');
      bar.innerHTML = '<p>May I use cookies to see how people find and use this site? It helps me improve it. Nothing is sold or used for ads.</p><div><button class="y" type="button">Accept</button><button class="n" type="button">Decline</button></div>';
      bar.querySelector('.y').onclick = function () { decide(true); };
      bar.querySelector('.n').onclick = function () { decide(false); };
      document.body.appendChild(bar);
    }
    bar.hidden = false;
  }

  // Calendly opens as a popup on the page, so the booking steps can be followed.
  // If its script is not ready in time (or fails), the link opens as before.
  var CAL_JS = 'https://assets.calendly.com/assets/external/widget.js';
  var CAL_CSS = 'https://assets.calendly.com/assets/external/widget.css';
  var CAL_WAIT_MS = 1500;
  var calState = ''; // '' | 'loading' | 'ready' | 'failed'
  var calWaiters = [];
  function calFlush() {
    var w = calWaiters; calWaiters = [];
    w.forEach(function (f) { f(calState === 'ready'); });
  }
  function loadCalendly(cb) {
    if (cb) calWaiters.push(cb);
    if (calState === 'ready' || calState === 'failed') return calFlush();
    if (calState) return;
    calState = 'loading';
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = CAL_CSS;
    document.head.appendChild(l);
    var s = document.createElement('script');
    s.async = true; s.src = CAL_JS;
    s.onload = function () { calState = window.Calendly ? 'ready' : 'failed'; calFlush(); };
    s.onerror = function () { calState = 'failed'; calFlush(); };
    document.head.appendChild(s);
  }
  function openCalendly(href) {
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; location.assign(href); } }, CAL_WAIT_MS);
    loadCalendly(function (ok) {
      if (done) return;
      done = true; clearTimeout(timer);
      if (ok) {
        try { window.Calendly.initPopupWidget({ url: href }); return; } catch (err) {}
      }
      location.assign(href);
    });
  }

  // Booking steps reported by the Calendly popup; each is sent at most once per page view.
  var CAL_STEPS = {
    'calendly.event_type_viewed': 'booking_page_viewed',
    'calendly.date_and_time_selected': 'booking_time_selected',
    'calendly.event_scheduled': 'booking_completed'
  };
  var calSent = {};
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
    if (e.data.event.indexOf('calendly.') !== 0) return;
    var name = CAL_STEPS[e.data.event];
    // book.js preloads the calendar unseen: count the view only once the visitor opens it.
    if (name === 'booking_page_viewed' && window.hwsBookOpen && !window.hwsBookOpen()) { calViewWaiting = true; return; }
    calStep(name);
  });
  var calViewWaiting = false;
  function calStep(name) {
    if (!name || calSent[name]) return;
    calSent[name] = true;
    gtag('event', name, { method: 'calendly' });
    clarity('event', name);
  }
  // Called by book.js when its panel opens.
  window.hwsBookShown = function () { if (calViewWaiting) { calViewWaiting = false; calStep('booking_page_viewed'); } };

  // Lead events: Calendly booking and WhatsApp clicks.
  function onClick(e) {
    var open = e.target.closest && e.target.closest('[data-consent-open]');
    if (open) { e.preventDefault(); show(); return; }
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href, method = /calendly\.com/.test(h) ? 'calendly' : /wa\.me|whatsapp/.test(h) ? 'whatsapp' : null;
    if (!method) return;
    gtag('event', 'generate_lead', { method: method, link_text: (a.textContent || '').trim().slice(0, 60) });
    clarity('event', 'lead_' + method);
    var plainClick = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
    if (method === 'calendly' && plainClick && !e.defaultPrevented) {
      e.preventDefault();
      if (window.hwsBook && window.hwsBook(h)) return;
      openCalendly(h);
    }
  }

  function ready() {
    document.addEventListener('click', onClick);
    if (track && !stored && inEurope) show();
    // Fetch the Calendly script once the page is idle, so the popup opens at once on click.
    var preload = function () { loadCalendly(); };
    var idle = function () {
      if (window.requestIdleCallback) requestIdleCallback(preload, { timeout: 4000 });
      else setTimeout(preload, 2000);
    };
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', idle);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
