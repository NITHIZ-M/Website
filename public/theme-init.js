try {
  var t = localStorage.getItem('portfolio-theme');
  if (t === 'dark' || t === 'light') {
    document.documentElement.dataset.theme = t;
  }
} catch (e) {}
