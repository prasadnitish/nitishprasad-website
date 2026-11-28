// Resume contact form. Without JavaScript the form stays hidden and the email link is the contact path.
(() => {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  form.hidden = false;
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("website")) return; // honeypot
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch("/api/recruiter-contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          role: "Not provided",
          message: data.get("message"),
          consent: data.get("consent") === "on",
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        // Field errors (400) are useful to show; anything else gets a plain fallback.
        throw new Error(response.status === 400 && body?.error?.message ? body.error.message : "The form isn't working right now");
      }
      form.reset();
      status.textContent = "Thanks. Your message was sent, and I'll reply by email.";
    } catch (error) {
      status.textContent = `${error.message}. Please email hello@nitishprasad.com instead.`;
    } finally {
      button.disabled = false;
    }
  });
})();

// Swiss Motion: CTA states, header state, chapter progress, then 3D motion unless reduced motion is on.
// Content is complete without this script.
(function () {
  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  /* ---- CTA done state ---- */
  document.querySelectorAll('[data-done]').forEach(function (a) {
    a.addEventListener('click', function () {
      var l = a.querySelector('[data-label]');
      if (!l) return;
      var original = l.textContent;
      a.setAttribute('data-state', 'done');
      l.textContent = a.getAttribute('data-done');
      setTimeout(function () { a.removeAttribute('data-state'); l.textContent = original; }, 2400);
    });
  });

  /* ---- Stack vs. Expand all toggle on sticky .sheets sections ---- */
  document.querySelectorAll('[data-toggle-sheets]').forEach(function (btn) {
    var targetId = btn.getAttribute('data-toggle-sheets');
    var container = targetId ? document.getElementById(targetId) : btn.closest('.sec-grid')?.querySelector('.sheets');
    if (!container) return;
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var expanded = container.classList.toggle('sheets-expanded');
      btn.setAttribute('aria-pressed', String(expanded));
      btn.textContent = expanded ? 'Stack cards on scroll' : 'Expand all at once';
      window.dispatchEvent(new Event('scroll'));
    });
  });

  /* ---- header state + page progress (also without motion) ---- */
  var stage = document.querySelector('.stage');
  if (stage && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      html.classList.toggle('past', !es[0].isIntersecting);
    }, { rootMargin: '-64px 0px 0px 0px' }).observe(stage);
  }

  /* ---- chapter progress on case pages ("2 / 5") ---- */
  var toc = document.querySelectorAll('[data-toc] a');
  var count = document.querySelector('[data-toc-count]');
  if (toc.length && 'IntersectionObserver' in window) {
    var chapters = Array.prototype.map.call(toc, function (a) { return document.querySelector(a.getAttribute('href')); });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = chapters.indexOf(e.target);
        toc.forEach(function (a, j) { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        if (count) count.textContent = (i + 1) + ' of ' + chapters.length;
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    chapters.forEach(function (c) { if (c) tio.observe(c); });
  }

  window.addEventListener('scroll', function () { html.classList.toggle('scrolled', window.scrollY > 8); }, { passive: true });

  if (reduce || !('IntersectionObserver' in window)) return;
  html.classList.add('js-motion');

  /* ---- split headlines into hinged words ---- */
  function split(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var o = document.createElement('span');
      o.className = 'w';
      var n = document.createElement('span');
      n.className = 'wi';
      n.style.setProperty('--i', i);
      n.textContent = w;
      o.appendChild(n);
      el.appendChild(o);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  document.querySelectorAll('[data-split]').forEach(split);

  /* ---- extrude the slab: stacked copies behind the headline ---- */
  document.querySelectorAll('.slab').forEach(function (slab) {
    var h = slab.querySelector('h1');
    for (var k = 14; k >= 1; k--) {
      var d = document.createElement('div');
      d.className = 'layer';
      d.setAttribute('aria-hidden', 'true');
      d.style.setProperty('--k', k);
      d.innerHTML = h.innerHTML;
      slab.insertBefore(d, h);
    }
  });

  /* ---- odometer numerals ---- */
  document.querySelectorAll('[data-odo]').forEach(function (el) {
    var text = el.textContent;
    var out = '<span class="vh">' + text.replace(/</g, '&lt;') + '</span><span aria-hidden="true">';
    var di = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (/[0-9]/.test(ch)) {
        out += '<span class="odo-d"><span class="odo-s" style="--n:' + ch + ';--i:' + (di++) + '">' +
          '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span></span></span>';
      } else {
        out += '<span class="odo-c">' + (ch === ' ' ? '&nbsp;' : ch.replace(/</g, '&lt;')) + '</span>';
      }
    }
    el.innerHTML = out + '</span>';
    el.classList.add('odo');
  });

  /* ---- reveals ---- */
  var rio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
    });
  }, { rootMargin: '80px 0px 80px 0px', threshold: 0.02 });
  document.querySelectorAll('[data-r], .sec-head, main .odo').forEach(function (n) {
    if (n.closest('.stage')) return;
    rio.observe(n);
  });
  setTimeout(function () {
    document.querySelectorAll('.stage .odo').forEach(function (n) { n.classList.add('in'); });
  }, 180);

  /* ---- scroll-linked depth: hero tips back, sheets recede, screenshots straighten, timeline draws ---- */
  var tracked = Array.prototype.slice.call(document.querySelectorAll('[data-p]'));
  var visible = new Set();
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
    request();
  }, { rootMargin: '25% 0px 25% 0px' });
  tracked.forEach(function (n) { vio.observe(n); });

  function progress(el, vh) {
    var r = el.getBoundingClientRect();
    switch (el.getAttribute('data-p')) {
      case 'hero': return clamp(-r.top / r.height);
      case 'plane': return clamp((vh - r.top) / (vh * 0.6));
      case 'tl': return clamp((vh * 0.65 - r.top) / r.height);
      case 'sheet': {
        var next = el.nextElementSibling;
        if (!next || getComputedStyle(el).position !== 'sticky') return 0;
        return clamp((r.bottom - next.getBoundingClientRect().top) / r.height);
      }
    }
    return 0;
  }

  /* ---- tilt, eased. Mouse: follows the pointer. Touch: settles into a resting 3D pose after
     the load animation and follows the finger while it drags (scrolling is never blocked). ---- */
  var tilts = [];
  document.querySelectorAll('[data-tilt]').forEach(function (host) {
    var amp = parseFloat(host.getAttribute('data-tilt')) || 6;
    var t = { target: host.querySelector(host.getAttribute('data-tilt-target')) || host, amp: amp, x: 0, y: 0, tx: 0, ty: 0, rx: 0, ry: 0 };
    var aim = function (x, y) {
      var r = host.getBoundingClientRect();
      t.tx = ((x - r.left) / r.width - 0.5) * 2 * amp;
      t.ty = -((y - r.top) / r.height - 0.5) * 2 * amp * 0.7;
      request();
    };
    var rest = function () { t.tx = t.rx; t.ty = t.ry; request(); };
    if (finePointer) {
      host.addEventListener('pointermove', function (e) { aim(e.clientX, e.clientY); });
      host.addEventListener('pointerleave', rest);
    } else if (host.classList.contains('stage')) {
      setTimeout(function () { t.rx = -amp * 1.7; t.ry = amp; rest(); }, 1300);
      host.addEventListener('touchstart', function (e) { aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      host.addEventListener('touchmove', function (e) { aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      host.addEventListener('touchend', rest, { passive: true });
    } else {
      return;
    }
    tilts.push(t);
  });

  var queued = false;
  function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  function frame() {
    queued = false;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    html.style.setProperty('--page-p', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    html.classList.toggle('scrolled', window.scrollY > 8);
    visible.forEach(function (el) {
      el.style.setProperty('--p', progress(el, vh).toFixed(4));
      // Entry progress for sheets on narrow screens, where they don't stack.
      if (el.getAttribute('data-p') === 'sheet') el.style.setProperty('--e', clamp((vh - el.getBoundingClientRect().top) / (vh * 0.7)).toFixed(4));
    });
    var moving = false;
    tilts.forEach(function (t) {
      t.x += (t.tx - t.x) * 0.09;
      t.y += (t.ty - t.y) * 0.09;
      if (Math.abs(t.tx - t.x) > 0.01 || Math.abs(t.ty - t.y) > 0.01) moving = true;
      t.target.style.setProperty('--tx', t.x.toFixed(3));
      t.target.style.setProperty('--ty', t.y.toFixed(3));
      t.target.style.setProperty('--tm', Math.min(1, Math.sqrt(t.x * t.x + t.y * t.y) / (t.amp * 0.6)).toFixed(3));
    });
    if (moving) request();
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  request();
})();
