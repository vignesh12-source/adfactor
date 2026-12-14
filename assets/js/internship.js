/* ==========================================================================
   Internship Opportunities page
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Institute (non-editable) ----------
     Pre-filled per campus. Set the default in the HTML (value="…") or pass it
     in the link shared with each institute: internship-opportunities.html?institute=IIM%20Mumbai */
  var instituteInput = document.getElementById('fInstitute');
  try {
    var fromUrl = new URLSearchParams(window.location.search).get('institute');
    if (fromUrl) instituteInput.value = fromUrl.trim().slice(0, 120);
  } catch (e) { /* older browsers: keep default */ }

  /* ---------- Countdown ---------- */
  var countdown = document.getElementById('countdown');
  var closedMsg = document.querySelector('.deadline-card__closed');
  var deadline = new Date(countdown.getAttribute('data-deadline')).getTime();
  var units = {};
  countdown.querySelectorAll('[data-unit]').forEach(function (el) { units[el.getAttribute('data-unit')] = el; });

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setUnit(name, value) {
    var el = units[name];
    var text = pad(value);
    if (el.textContent !== text) {
      el.textContent = text;
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
    }
  }
  function updateCountdown() {
    var diff = deadline - Date.now();
    if (diff <= 0) {
      countdown.hidden = true;
      closedMsg.hidden = false;
      closeApplications();
      return false;
    }
    var s = Math.floor(diff / 1000);
    setUnit('days', Math.floor(s / 86400));
    setUnit('hours', Math.floor((s % 86400) / 3600));
    setUnit('minutes', Math.floor((s % 3600) / 60));
    setUnit('seconds', s % 60);
    return true;
  }

  /* ---------- Form ---------- */
  var form = document.getElementById('applyForm');
  var submitBtn = document.getElementById('applySubmit');
  var success = document.getElementById('applySuccess');
  var progress = document.getElementById('formProgress');
  var sop = document.getElementById('fSop');
  var sopDrop = document.getElementById('sopDrop');
  var sopFileName = document.getElementById('sopFileName');
  var SOP_TYPES = ['pdf', 'doc', 'docx'];
  var SOP_MAX_BYTES = 5 * 1024 * 1024;
  var card = document.querySelector('.apply-card');

  var fields = [
    { el: document.getElementById('fName'), msg: 'Please enter your name.' },
    { el: document.getElementById('fProgramme'), msg: 'Please enter your programme.' },
    { el: sop, msg: 'Please upload your Statement of Purpose.', check: checkSopFile }
  ];

  /* Returns '' when the chosen file is acceptable, otherwise an error message. */
  function checkSopFile() {
    var file = sop.files && sop.files[0];
    if (!file) return 'Please upload your Statement of Purpose.';
    var ext = (file.name.split('.').pop() || '').toLowerCase();
    if (SOP_TYPES.indexOf(ext) === -1) return 'Please upload a PDF, DOC or DOCX file.';
    if (file.size > SOP_MAX_BYTES) return 'File is larger than 5 MB. Please upload a smaller file.';
    return '';
  }

  function isFilled(field) {
    return field.el.type === 'file' ? field.el.files.length > 0 : field.el.value.trim().length > 0;
  }

  function validate(field, showMessage) {
    var wrap = field.el.closest('.field');
    var err = wrap.querySelector('.field__error');
    var message = field.check ? field.check() : (isFilled(field) ? '' : field.msg);
    var ok = !message;
    wrap.classList.toggle('is-valid', ok);
    if (showMessage) {
      wrap.classList.toggle('is-invalid', !ok);
      err.textContent = message;
      field.el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) field.el.setAttribute('aria-describedby', err.id);
    } else if (ok) {
      wrap.classList.remove('is-invalid');
      err.textContent = '';
      field.el.setAttribute('aria-invalid', 'false');
    }
    return ok;
  }

  function updateProgress() {
    var done = fields.filter(isFilled).length;
    // Institute is always filled, so count it too.
    progress.style.width = ((done + 1) / (fields.length + 1) * 100) + '%';
  }

  fields.forEach(function (f) {
    if (f.el.type === 'file') return;
    f.el.addEventListener('input', function () { validate(f, false); updateProgress(); });
    f.el.addEventListener('blur', function () { if (f.el.value) validate(f, true); });
  });

  /* SOP file upload */
  sop.addEventListener('change', function () {
    var file = sop.files && sop.files[0];
    sopFileName.textContent = file ? file.name : 'No file chosen';
    sopDrop.classList.toggle('has-file', !!file);
    if (file) validate(fields[2], true);
    updateProgress();
  });
  ['dragenter', 'dragover'].forEach(function (type) {
    sop.addEventListener(type, function () { sopDrop.classList.add('is-dragover'); });
  });
  ['dragleave', 'drop'].forEach(function (type) {
    sop.addEventListener(type, function () { sopDrop.classList.remove('is-dragover'); });
  });

  /* Hook point for the real submission (e.g. HubSpot Forms API or CRM endpoint).
     Receives a FormData (name, institute, programme, sop file). Must return a Promise. */
  function submitApplication(data) {
    return new Promise(function (resolve) { setTimeout(function () { resolve(data); }, 900); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstInvalid = null;
    fields.forEach(function (f) {
      if (!validate(f, true) && !firstInvalid) firstInvalid = f.el;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    submitBtn.classList.add('is-loading');
    submitBtn.querySelector('.apply-form__submit-text').textContent = 'Submitting…';

    var data = new FormData();
    data.append('name', fields[0].el.value.trim());
    data.append('institute', instituteInput.value);
    data.append('programme', fields[1].el.value.trim());
    data.append('sop', sop.files[0]);

    submitApplication(data).then(function () {
      form.hidden = true;
      success.hidden = false;
      progress.style.width = '100%';
      success.focus();
      var mobileBtn = document.getElementById('mobileApply');
      if (mobileBtn) mobileBtn.remove();
    }).catch(function () {
      submitBtn.classList.remove('is-loading');
      submitBtn.querySelector('.apply-form__submit-text').textContent = 'Submit application';
      var err = document.getElementById('fSop-err');
      err.textContent = 'Something went wrong. Please try again.';
    });
  });

  function closeApplications() {
    submitBtn.disabled = true;
    submitBtn.querySelector('.apply-form__submit-text').textContent = 'Applications closed';
  }

  /* ---------- "Apply now" links ---------- */
  var desktop = window.matchMedia('(min-width: 992px)');
  document.querySelectorAll('.js-apply-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (!success.hidden) return;
      if (desktop.matches) {
        // Form is already on screen (sticky) — draw attention to it instead of jumping.
        e.preventDefault();
        card.classList.remove('is-highlight');
        void card.offsetWidth;
        card.classList.add('is-highlight');
        fields[0].el.focus({ preventScroll: true });
      } else {
        setTimeout(function () { fields[0].el.focus({ preventScroll: true }); }, 600);
      }
    });
  });

  /* ---------- Mobile floating button: hide when form is in view ---------- */
  var mobileApply = document.getElementById('mobileApply');
  var aside = document.getElementById('apply');
  var footer = document.querySelector('.final-footer');
  if ('IntersectionObserver' in window && mobileApply) {
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.isIntersecting ? visible.add(en.target) : visible.delete(en.target); });
      mobileApply.classList.toggle('is-hidden', visible.size > 0);
    }, { threshold: 0.05 });
    io.observe(aside);
    if (footer) io.observe(footer);
    var hero = document.querySelector('.intern-hero');
    if (hero) io.observe(hero);
  }

  updateProgress();
  if (updateCountdown()) {
    var timer = setInterval(function () { if (!updateCountdown()) clearInterval(timer); }, 1000);
  }
})();
