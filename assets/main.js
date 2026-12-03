// Minimal JS: collapsible mobile nav + contact form draft handling. The site works without JS.
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.hidden = false;
    document.documentElement.classList.add('js-nav');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { btn.click(); btn.focus(); }
    });
  }

  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var plan = new URLSearchParams(location.search).get('plan');
    var sel = document.getElementById('interest');
    if (plan && sel) { sel.value = plan; }
    function val(id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : '';
    }
    function handleForm(e) {
      var required = form.querySelectorAll('[required]');
      for (var i = 0; i < required.length; i++) {
        if (!required[i].value.trim()) {
          if (e && e.preventDefault) e.preventDefault();
          status.textContent = 'Please fill in the required fields.';
          required[i].focus();
          return false;
        }
      }
      var hp = form.querySelector('.hp input');
      if (hp && hp.value) {
        if (e && e.preventDefault) e.preventDefault();
        return false;
      }
      var mode = form.getAttribute('data-form-mode');
      if (mode === 'mailto') {
        if (e && e.preventDefault) e.preventDefault();
        var to = (form.getAttribute('action') || '').replace(/^mailto:/i, '');
        var name = val('name');
        var business = val('business');
        var email = val('email-in');
        var phone = val('phone-in');
        var interest = val('interest');
        var message = val('msg');
        var subject = 'Website enquiry' + (name ? ' from ' + name : '');
        var body = [
          'Name: ' + name,
          'Business: ' + business,
          'Email: ' + email,
          'Phone: ' + phone,
          'Interest: ' + interest,
          '',
          message
        ].join('\n');
        var href = 'mailto:' + encodeURIComponent(to).replace(/%40/g, '@') +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);
        status.textContent = 'Your email app should open with the message ready to send. If it does not, email ' + to + '.';
        window.location.href = href;
        return false;
      }
      if (mode !== 'live') {
        if (e && e.preventDefault) e.preventDefault();
        status.textContent = 'This form is not connected yet. Please email us instead.';
        return false;
      }
    }
    form.addEventListener('submit', handleForm);
  }

  var reveals = document.querySelectorAll('.reveal');
  if (!document.documentElement.classList.contains('js-reveal') || !('IntersectionObserver' in window)) {
    for (var r = 0; r < reveals.length; r++) reveals[r].classList.add('is-in');
  } else if (reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    for (var j = 0; j < reveals.length; j++) io.observe(reveals[j]);
  }
})();

// ---- Homepage interactivity (vanilla, no third parties, no tracking) ----
(function () {
  var motionOK = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;

  // Service picker (tabs)
  var picker = document.getElementById('picker');
  if (picker) {
    var tabs = Array.prototype.slice.call(picker.querySelectorAll('.pk-tab'));
    var panels = Array.prototype.slice.call(picker.querySelectorAll('.pk-panel'));
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.classList.toggle('is-active', p.id === tab.getAttribute('aria-controls')); });
      if (focus) tab.focus();
      if (tab.scrollIntoView && picker.querySelector('.pk-tabs').scrollWidth > picker.clientWidth) {
        var box = picker.querySelector('.pk-tabs');
        box.scrollTo ? box.scrollTo({ left: tab.offsetLeft - 20, behavior: motionOK ? 'smooth' : 'auto' }) : 0;
      }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectTab(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); selectTab(n, true); }
      });
    });
    selectTab(tabs[0], false);
  }

  // Pricing teaser
  var pt = document.getElementById('pt');
  if (pt) {
    var controls = pt.querySelector('.pt-controls');
    var pPanels = Array.prototype.slice.call(pt.querySelectorAll('.pt-panel'));
    var prepay = document.getElementById('pt-prepay');
    var radios = Array.prototype.slice.call(pt.querySelectorAll('input[name="pt-tier"]'));
    var money = function (n) {
      var whole = Math.abs(n - Math.round(n)) < 0.005;
      return 'A$' + (whole ? Math.round(n).toLocaleString('en-AU') : n.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    };
    var tween = function (el, from, to) {
      if (!motionOK) { el.textContent = money(to); return; }
      var start = null, dur = 380;
      if (el._raf) cancelAnimationFrame(el._raf);
      var step = function (ts) {
        if (start === null) start = ts;
        var k = Math.min(1, (ts - start) / dur);
        el.textContent = money(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) el._raf = requestAnimationFrame(step); else el.textContent = money(to);
      };
      el._raf = requestAnimationFrame(step);
    };
    var curTier = 't1';
    var render = function (animate) {
      var pre = prepay.checked;
      pPanels.forEach(function (p) {
        var on = p.getAttribute('data-tier') === curTier;
        p.classList.toggle('is-active', on);
        var price = p.querySelector('.pt-price');
        var num = p.querySelector('.pt-num');
        var m = parseFloat(price.getAttribute('data-m'));
        var pp = parseFloat(price.getAttribute('data-p'));
        var target = pre ? pp : m;
        var from = parseFloat(num.getAttribute('data-now') || m);
        if (on && animate) tween(num, from, target); else num.textContent = money(target);
        num.setAttribute('data-now', String(target));
        p.querySelector('.pt-ex').textContent = money(parseFloat(price.getAttribute(pre ? 'data-pex' : 'data-mex'))) + ' ex GST';
        p.querySelector('.pt-tot').hidden = !pre;
        var sep = p.querySelector('.pt-sub');
        sep.className = 'pt-sub';
      });
    };
    controls.hidden = false;
    radios.forEach(function (r) { r.addEventListener('change', function () { if (r.checked) { curTier = r.value; render(true); } }); });
    prepay.addEventListener('change', function () { render(true); });
    render(false);
  }

  // Count-up facts
  var counts = document.querySelectorAll('.count');
  if (counts.length && motionOK && hasIO) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, to = parseInt(el.getAttribute('data-to'), 10), t0 = null;
        var step = function (ts) {
          if (t0 === null) t0 = ts;
          var k = Math.min(1, (ts - t0) / 900);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step); else el.textContent = String(to);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counts.forEach(function (c) { c.textContent = '0'; cio.observe(c); });
  }

  // Phone demo: missed call -> AI answers -> text to owner. Plays once visible, loops, pauses off screen.
  var phone = document.getElementById('phone');
  if (phone && motionOK && hasIO) {
    var msgs = Array.prototype.slice.call(phone.querySelectorAll('.pm-msg'));
    var chips = Array.prototype.slice.call(document.querySelectorAll('.hh-steps li'));
    var replay = document.getElementById('replay');
    var timers = [], running = false, visible = false;
    var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
    var stage = function (n) {
      phone.setAttribute('data-stage', String(n));
      chips.forEach(function (c) { c.classList.toggle('on', parseInt(c.getAttribute('data-s'), 10) === Math.min(n === 0 ? 1 : n, 3)); });
    };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var play = function () {
      clear(); running = true;
      msgs.forEach(function (m) { m.classList.remove('on'); });
      stage(0);
      later(function () { stage(1); }, 1900);
      later(function () { stage(2); }, 3300);
      var t = 4000;
      msgs.forEach(function (m) { later(function () { m.classList.add('on'); }, t); t += 1500; });
      later(function () { stage(3); }, t + 300);
      later(function () { running = false; if (visible) later(play, 4500); }, t + 300);
    };
    phone.classList.add('is-live');
    msgs.forEach(function (m) { m.classList.remove('on'); });
    stage(0);
    if (replay) { replay.hidden = false; replay.addEventListener('click', play); }
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        visible = en.isIntersecting;
        if (visible && !running) play();
        if (!visible) { clear(); running = false; }
      });
    }, { threshold: 0.45 });
    pio.observe(phone);
  } else if (phone) {
    // Reduced motion or no IntersectionObserver: show the finished scene.
    var chipsAll = document.querySelectorAll('.hh-steps li');
    for (var c = 0; c < chipsAll.length; c++) chipsAll[c].classList.add('on');
  }
})();
