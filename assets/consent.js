/* Analytics (GA4 + Microsoft Clarity) with a consent banner.
   Visitors in Europe (EEA, UK, Switzerland) are tracked only after they accept.
   Elsewhere tracking starts at once; anyone can change it via [data-consent-open]. */
(function () {
  // Track only the live site: local previews and the pages.dev address send nothing.
  if (location.hostname !== 'healingwithsathi.com') return;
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
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  var DENIED = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  var GRANTED = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
  gtag('consent', 'default', Object.assign({}, DENIED, { region: EU, wait_for_update: 500 }));
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  if (stored) gtag('consent', 'update', stored === 'granted' ? GRANTED : DENIED);
  gtag('js', new Date());
  gtag('config', GA_ID);
  var g = document.createElement('script');
  g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(g);

  // Microsoft Clarity. Without a consent signal it runs cookieless for European visitors.
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
  function clarityConsent(ok) {
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: ok ? 'granted' : 'denied' });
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

  // Lead events: Calendly booking and WhatsApp clicks.
  function onClick(e) {
    var open = e.target.closest && e.target.closest('[data-consent-open]');
    if (open) { e.preventDefault(); show(); return; }
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href, method = /calendly\.com/.test(h) ? 'calendly' : /wa\.me|whatsapp/.test(h) ? 'whatsapp' : null;
    if (!method) return;
    gtag('event', 'generate_lead', { method: method, link_text: (a.textContent || '').trim().slice(0, 60) });
    window.clarity('event', 'lead_' + method);
  }

  function ready() {
    document.addEventListener('click', onClick);
    if (!stored && inEurope) show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
