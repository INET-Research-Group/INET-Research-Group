/* ======================================================================
   INet Lab — Layout component
   Injects the shared header + footer and wires up the nav.
   Every page includes: <div id="app-header"></div> ... <div id="app-footer"></div>
   and sets <body data-page="home|about|members|projects|publications|news|contact">
   ====================================================================== */

(function(){
  const NAV_LINKS = [
    { href:'index.html', label:'Home', key:'home' },
    { href:'about.html', label:'About', key:'about' },
    { href:'members.html', label:'Members', key:'members' },
    { href:'projects.html', label:'Projects', key:'projects' },
    { href:'publications.html', label:'Publications', key:'publications' },
    { href:'news.html', label:'News', key:'news' },
    { href:'contact.html', label:'Contact', key:'contact' },
  ];
  const CONTACT_EMAIL = 'bassem.mokhtar@uaeu.ac.ae';

  function buildHeader(activeKey){
    const links = NAV_LINKS.map((l,i) =>
      `<a href="${l.href}" style="--k:${i}" class="${l.key===activeKey?'active':''}"${l.key===activeKey?' aria-current="page"':''}>${l.label}</a>`
    ).join('');

    return `
    <header id="site-header">
      <div class="nav-inner">
        <a href="index.html" class="brand" aria-label="INet Lab home">
          <span class="brand-chip"><img src="assets/images/inet-mark.png" alt=""></span>
          <span class="brand-word">
            <b>INet Lab</b>
            <span>INTELLIGENT COMPUTER NETWORKS</span>
          </span>
        </a>
        <nav class="nav-links" aria-label="Primary">${links}</nav>
        <div class="nav-actions">
          <a href="contact.html" class="btn btn-primary nav-cta">Join the group <span class="arr">→</span></a>
          <button class="nav-burger" id="nav-burger" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-panel">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
      <div class="mobile-panel" id="mobile-panel">${links}</div>
    </header>`;
  }

  function buildFooter(){
    return `
    <footer>
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="brand" aria-label="INet Lab home">
              <span class="brand-chip"><img src="assets/images/inet-mark.png" alt=""></span>
              <span class="brand-word"><b>INet Lab</b><span>INTELLIGENT COMPUTER NETWORKS</span></span>
            </a>
            <p>Advancing intelligent, reliable communication for IoT and IoV environments — from edge-deployable machine learning to network digital twins.</p>
          </div>
          <div class="footer-col">
            <h4>Explore</h4>
            <a href="about.html">About the Lab</a>
            <a href="members.html">Team</a>
            <a href="projects.html">Projects</a>
            <a href="publications.html">Publications</a>
          </div>
          <div class="footer-col">
            <h4>Research Areas</h4>
            <a href="about.html#research-areas">IoT &amp; IoV Systems</a>
            <a href="about.html#research-areas">ML for Networks</a>
            <a href="about.html#research-areas">TinyML / TinyLLM</a>
            <a href="about.html#research-areas">Network Digital Twins</a>
          </div>
          <div class="footer-col">
            <h4>Connect</h4>
            <a href="contact.html">Contact us</a>
            <a href="news.html">Lab news</a>
            <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
          </div>
        </div>
      </div>
      <div class="footer-word" aria-hidden="true" data-letters>INet Lab</div>
      <div class="container">
        <div class="footer-bottom">
          <span>© <span id="year"></span> Intelligent Computer Networks Research Group (INet Lab). All rights reserved.</span>
          <span>Built for a lab that models networks for a living.</span>
        </div>
      </div>
    </footer>
    <button id="back-to-top" aria-label="Back to top">↑</button>
    <div id="scroll-progress"></div>
    `;
  }

  function initHeaderBehavior(){
    const header = document.getElementById('site-header');
    const burger = document.getElementById('nav-burger');
    const panel = document.getElementById('mobile-panel');
    const bar = document.getElementById('scroll-progress');
    const backBtn = document.getElementById('back-to-top');
    let lastY = window.scrollY;

    function onScroll(){
      const y = window.scrollY;
      header.classList.toggle('solid', y > 40);
      // hide the bar when scrolling down, bring it back when scrolling up
      const menuOpen = panel.classList.contains('open');
      header.classList.toggle('hide', !menuOpen && y > 500 && y > lastY + 4);
      if(y < lastY - 4) header.classList.remove('hide');
      lastY = y;

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if(bar) bar.style.width = (docHeight > 0 ? (y/docHeight)*100 : 0) + '%';
      if(backBtn) backBtn.classList.toggle('show', y > 500);
    }
    document.addEventListener('scroll', onScroll, { passive:true });
    onScroll();

    function setMenu(open){
      panel.classList.toggle('open', open);
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', () => setMenu(!panel.classList.contains('open')));
    panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if(e.key === 'Escape') setMenu(false); });

    backBtn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

    const yearEl = document.getElementById('year');
    if(yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function mount(){
    const headerSlot = document.getElementById('app-header');
    const footerSlot = document.getElementById('app-footer');
    const activeKey = document.body.getAttribute('data-page') || 'home';
    if(headerSlot) headerSlot.outerHTML = buildHeader(activeKey);
    if(footerSlot) footerSlot.outerHTML = buildFooter();
    initHeaderBehavior();
    document.dispatchEvent(new CustomEvent('layout:ready'));
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
