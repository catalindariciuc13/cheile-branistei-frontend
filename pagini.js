/* Paginile de oferte și ghiduri — tema de sărbători, ca pe pagina principală.
   Aceleași date ca în index.html / sarbatori.js (15 nov – 10 ian) și aceeași alegere „Seară de iarnă” (xm-noapte). */
(function () {
  var h = document.documentElement, q = new URLSearchParams(location.search).get('sarbatori');
  var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
  var sezon = q !== 'off' && (q === 'on' || q === 'test' || md >= 1115 || md <= 110);
  if (!sezon) return;
  var noapte = true;
  try { noapte = localStorage.getItem('xm-noapte') !== '0'; } catch (e) {}
  h.classList.add('xm-on');
  if (noapte) h.classList.add('xm-night');
  var tc = document.querySelector('meta[name="theme-color"]');
  if (tc) tc.setAttribute('content', noapte ? '#070f17' : '#0a1712');

  // ninsoare discretă (fără, dacă vizitatorul a cerut mai puțină mișcare)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('DOMContentLoaded', function () {
    var cv = document.createElement('canvas');
    cv.className = 'pg-snow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), W = 0, H = 0, fulgi = [];
    function fulg(sus) {
      var r = .8 + Math.pow(Math.random(), 2) * 2.4;
      return { x: Math.random() * W, y: sus ? -10 : Math.random() * H, r: r,
               vy: .3 + r * .35 + Math.random() * .25, f: Math.random() * 6.28, a: .45 + Math.random() * .5 };
    }
    function dim() {
      var dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(noapte ? 160 : 90, W * H / (noapte ? 6000 : 11000)));
      while (fulgi.length < n) fulgi.push(fulg(false));
      fulgi.length = n;
    }
    dim();
    addEventListener('resize', dim, { passive: true });
    var ruleaza = false;
    function porneste() { if (!ruleaza && !document.hidden) { ruleaza = true; requestAnimationFrame(pas); } }
    function pas() {
      if (document.hidden) { ruleaza = false; return; }
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      for (var i = 0; i < fulgi.length; i++) {
        var p = fulgi[i];
        p.f += .01; p.y += p.vy; p.x += Math.sin(p.f) * .4;
        if (p.y > H + 5) fulgi[i] = p = fulg(true);
        ctx.globalAlpha = p.a;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(pas);
    }
    document.addEventListener('visibilitychange', porneste);
    porneste();
  });
})();

/* Reel vertical: pornește singur (fără sunet) doar când e pe ecran; cu „mai puțină mișcare”, doar la cerere */
(function () {
  addEventListener('DOMContentLoaded', function () {
    var vs = document.querySelectorAll('video[data-reel]');
    if (!vs.length) return;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    vs.forEach(function (v) {
      var b = v.parentNode.querySelector('.sunet');
      if (b) b.addEventListener('click', function () {
        v.muted = !v.muted;
        b.setAttribute('aria-pressed', String(!v.muted));
        b.setAttribute('aria-label', v.muted ? 'Pornește sunetul' : 'Oprește sunetul');
        if (!v.muted && v.paused) v.play();
      });
      if (calm || !('IntersectionObserver' in window)) { v.controls = true; return; }
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        else v.pause();
      }, { threshold: 0.35 }).observe(v);
    });
  });
})();
