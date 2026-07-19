/* ==========================================================
   layout.js — shared header/nav + footer, injected on every page.
   Each HTML page just needs:
     <div id="site-header"></div>  ... page content ...  <div id="site-footer"></div>
   and a call to mountLayout('this-page.html') on load.
   ========================================================== */
const CPL_NAV = [
  ['index.html', 'Home'],
  ['league-a.html', 'League A'],
  ['league-b.html', 'League B'],
  ['players.html', 'Players'],
  ['referees.html', 'Referees'],
  ['officials.html', 'Officials'],
  ['news.html', 'News'],
  ['gallery.html', 'Gallery'],
  ['equipment.html', 'Equipment'],
  ['transfers.html', 'Transfers'],
  ['register.html', 'Register'],
  ['enquiries.html', 'Enquiries'],
  ['about.html', 'About'],
  ['my-profile.html', 'My Profile'],
  ['login.html', 'Login']
];
function renderHeader(active) {
  const links = CPL_NAV.map(([href, label]) => {
    const current = href === active ? ' aria-current="page"' : '';
    return `<a href="${href}"${current}>${label}</a>`;
  }).join('');
  return `
    <header class="site">
      <a href="index.html" class="logo-link" aria-label="Chuka Premier League home">
        <img class="logo" src="${CPL_CONFIG.LOGO_URL}" alt="CPL logo" onerror="this.closest('.logo-link').style.display='none'">
      </a>
      <div class="brand">
        <strong>Chuka Premier League</strong>
        <span>Season ${CPL_CONFIG.SEASON}</span>
      </div>
      <button type="button" class="nav-toggle" id="cpl-nav-toggle" aria-expanded="false" aria-controls="cpl-nav" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
      <nav id="cpl-nav">${links}</nav>
      <div class="nav-scrim" id="cpl-nav-scrim"></div>
    </header>`;
}

/** Wires up the hamburger button on small screens: toggles the nav open/
 * closed, closes on link tap, outside tap, or Escape. Safe to call after
 * every mountLayout() — does nothing if the toggle isn't in the DOM. */
function cplInitNavToggle() {
  const toggle = document.getElementById('cpl-nav-toggle');
  const nav = document.getElementById('cpl-nav');
  const scrim = document.getElementById('cpl-nav-scrim');
  if (!toggle || !nav) return;

  const closeNav = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  };
  const openNav = () => {
    nav.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
  };

  toggle.addEventListener('click', () => {
    if (nav.classList.contains('open')) closeNav(); else openNav();
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
  if (scrim) scrim.addEventListener('click', closeNav);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNav(); });
}
function renderFooter() {
  return `<footer>&copy; ${new Date().getFullYear()} Chuka Premier League &middot; data managed via Google Sheets</footer>`;
}
function mountLayout(active) {
  const headerEl = document.getElementById('site-header');
  const footerEl = document.getElementById('site-footer');
  if (headerEl) headerEl.outerHTML = renderHeader(active);
  if (footerEl) footerEl.outerHTML = renderFooter();
  cplInitNavToggle();
}
