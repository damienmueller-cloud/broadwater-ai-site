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
