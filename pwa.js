/* AFPOS install support: registers the service worker and shows an "Install app" pill. */
(function () {
  if (location.protocol === 'file:') return;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return;
  var KEY = 'afpos-install-dismissed', dismissed = false;
  try { dismissed = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (dismissed) return;
  var deferred = null;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;

  function pill(label, onClick) {
    var b = document.createElement('div');
    b.setAttribute('role', 'dialog');
    b.style.cssText = 'position:fixed;z-index:99999;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px;white-space:nowrap;transform-origin:50% 100%;padding:9px 10px 9px 16px;border-radius:999px;background:#111;color:#fff;font:600 13px/1.3 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.28)';
    var t = document.createElement('span'); t.textContent = label; b.appendChild(t);
    if (onClick) {
      var go = document.createElement('button'); go.textContent = 'Install';
      go.style.cssText = 'flex:none;border:0;border-radius:999px;padding:7px 14px;background:#ef293b;color:#fff;font:700 13px Inter,system-ui,sans-serif;cursor:pointer';
      go.onclick = function () { onClick(); b.remove(); }; b.appendChild(go);
    }
    var x = document.createElement('button'); x.setAttribute('aria-label', 'Dismiss'); x.textContent = '\u00D7';
    x.style.cssText = 'flex:none;border:0;background:transparent;color:#aaa;font-size:20px;line-height:1;cursor:pointer;padding:0 6px';
    x.onclick = function () { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} b.remove(); };
    b.appendChild(x); document.body.appendChild(b);
    /* always ONE line and the same look on every screen: on narrow phones the whole pill is scaled down to fit instead of wrapping */
    function fit() { b.style.transform = 'translateX(-50%)'; var w = b.offsetWidth, room = innerWidth - 24; if (w > room) b.style.transform = 'translateX(-50%) scale(' + (room / w).toFixed(3) + ')'; }
    /* same on-screen size on every page: some pages zoom the whole document (login 0.75 on desktop, the app 1.25), so cancel that zoom and use one size: 0.75 on wide screens (same as the login), 0.8 on phones/tablets */
    function size() { var z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; var bz = parseFloat(getComputedStyle(document.body).zoom) || 1; b.style.zoom = ((innerWidth >= 1000 ? 0.75 : 0.8) / (z * bz)).toFixed(4); fit(); }
    size(); addEventListener('resize', size); return b;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    pill('Install AFPOS on this device', function () { deferred.prompt(); deferred = null; });
  });
  window.addEventListener('appinstalled', function () { deferred = null; });

  if (ios) {
    window.addEventListener('load', function () {
      setTimeout(function () { pill('Tap Share \u203A Add to Home Screen'); }, 2500);
    });
  }
})();
