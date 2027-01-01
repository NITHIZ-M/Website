try {
  var t = localStorage.getItem('portfolio-theme');
  if (t === 'dark' || t === 'light') {
    document.documentElement.dataset.theme = t;
  }
} catch (e) {}

// Resolve CSS media URLs relative to the deployed base path (works on GitHub Pages /Website/ and Vercel /)
try {
  var scriptEl = document.currentScript;
  var baseUrl = new URL('./', scriptEl && scriptEl.src ? scriptEl.src : window.location.href).href;
  var root = document.documentElement.style;
  root.setProperty('--paper-tile-light', 'url("' + baseUrl + 'assets/paper-tile.webp")');
  root.setProperty('--paper-tile-dark', 'url("' + baseUrl + 'assets/paper-tile-dark.webp")');
  root.setProperty('--pond-mask-img', 'url("' + baseUrl + 'assets/pond-splash-mask.png")');
} catch (e) {}
