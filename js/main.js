/* ======================================================================
   INet Lab — Main
   Page veil (load + page-to-page transition) and smooth in-page anchors.
   ====================================================================== */
(function(){
  const veil = () => document.getElementById('loading-screen');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // lift the veil as soon as the page is usable (never wait more than 1.4s for images)
  let lifted = false;
  function lift(){ if(lifted) return; lifted = true; const v = veil(); if(v){ v.classList.remove('leaving'); v.classList.add('hidden'); } }
  document.addEventListener('layout:ready', () => setTimeout(lift, 380));
  window.addEventListener('load', lift);
  setTimeout(lift, 1400);
  // coming back with the browser's back button: the page is restored as it was left
  window.addEventListener('pageshow', e => { if(e.persisted){ lifted = false; lift(); } });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if(!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if(a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, window.location.href);
    if(url.origin !== window.location.origin || !/^https?:|^file:/.test(url.protocol)) return;

    // same page + hash → smooth scroll
    if(url.pathname === window.location.pathname && url.hash){
      const target = document.querySelector(url.hash);
      if(target){ e.preventDefault(); target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block:'start' }); }
      return;
    }
    if(url.pathname === window.location.pathname) return;

    // another page of the site → drop the veil, then go
    const v = veil();
    if(!v || reduce) return;
    e.preventDefault();
    v.classList.remove('hidden'); v.classList.add('leaving');
    setTimeout(() => { window.location.href = a.href; }, 520);
  });
})();
