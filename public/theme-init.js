/* CSP-safe theme bootstrap: applies system/light/dark before first paint (zero flash). */
(function () {
  try {
    var mode = localStorage.getItem('vetspace_theme_v1') || 'system';
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = mode === 'dark' || (mode === 'system' && prefersDark);
    var root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    root.style.colorScheme = isDark ? 'dark' : 'light';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0c1413' : '#0f766e');
  } catch (e) {
    // ignore storage access issues
  }
})();
