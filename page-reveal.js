/* Give Access page transition: same circle reveal as the theme switch, growing from the link you pressed.
   Uses cross-document view transitions (Chrome / Edge / Safari 18+). Other browsers just open the page normally. */
(function () {
  var KEY = 'af-reveal';
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var isAccess = function (p) { return /(^|\/)access(\.html)?\/?$/.test(p || ''); };

  /* remember where the Give Access link was pressed */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !isAccess(u.pathname)) return;
    var x = e.clientX, y = e.clientY;
    if (!x && !y) { var r = a.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    try { sessionStorage.setItem(KEY, JSON.stringify({ x: x, y: y, t: Date.now() })); } catch (x2) {}
  }, true);

  function read() {
    try { var d = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return d && Date.now() - d.t < 4000 ? d : null; } catch (e) { return null; }
  }

  /* leaving: only keep the transition when it was started by a Give Access link */
  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition) return;
    if (reduced() || !read()) e.viewTransition.skipTransition();
  });

  /* arriving on the Give Access page: circle reveal from the pressed point */
  window.addEventListener('pagereveal', function (e) {
    var d = read();
    try { sessionStorage.removeItem(KEY); } catch (x) {}
    if (!e.viewTransition) return;
    if (!d || reduced() || !isAccess(location.pathname)) { e.viewTransition.skipTransition(); return; }
    var rad = Math.hypot(Math.max(d.x, innerWidth - d.x), Math.max(d.y, innerHeight - d.y));
    e.viewTransition.ready.then(function () {
      document.documentElement.animate(
        { clipPath: ['circle(0px at ' + d.x + 'px ' + d.y + 'px)', 'circle(' + rad + 'px at ' + d.x + 'px ' + d.y + 'px)'] },
        { duration: 750, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(function () {});
  });
})();
