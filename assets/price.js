/* Local price: visitors whose device is set to India time see INR, everyone else USD. */
(() => {
  const PRICES = { IN: '₹1,500', DEFAULT: 'USD 19' };
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
  const isIndia = tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
  const price = isIndia ? PRICES.IN : PRICES.DEFAULT;
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = price; });
})();
