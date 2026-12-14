/* ==========================================================================
   Password gate
   --------------------------------------------------------------------------
   The password is never stored in plain text: only its SHA-256 hash.
   To change the password, replace PASSWORD_HASH with the SHA-256 hex digest
   of the new password (e.g. PowerShell:
     [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes('NewPassword'))).Replace('-','').ToLower()
   ).
   NOTE: this is a client-side gate. For real access control, enable the CMS's
   own page password protection (e.g. HubSpot "Password-protected" audience).
   ========================================================================== */
(function () {
  'use strict';

  var PASSWORD_HASH = '028f4e936871695956e8180e58d93badb7e95956d57db33326f9c087565fd06a';
  var AUTH_KEY = 'adf_internship_access';
  var REDIRECT_URL = 'internship-opportunities.html';

  var form = document.getElementById('gateForm');
  var input = document.getElementById('gatePassword');
  var error = document.getElementById('gateError');
  var caps = document.getElementById('gateCaps');
  var reveal = document.getElementById('gateReveal');
  var submit = document.getElementById('gateSubmit');
  var attempts = 0;

  function sha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle) {
      return Promise.reject(new Error('unsupported'));
    }
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
    });
  }

  function showError(message) {
    error.textContent = message;
    error.classList.add('is-shown');
    form.classList.remove('is-error');
    void form.offsetWidth; // restart shake animation
    form.classList.add('is-error');
    input.setAttribute('aria-invalid', 'true');
  }

  function clearError() {
    error.classList.remove('is-shown');
    form.classList.remove('is-error');
    input.removeAttribute('aria-invalid');
  }

  reveal.addEventListener('click', function () {
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    reveal.setAttribute('aria-pressed', show ? 'true' : 'false');
    reveal.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    input.focus();
  });

  input.addEventListener('input', clearError);
  input.addEventListener('keyup', function (e) {
    if (e.getModifierState) caps.hidden = !e.getModifierState('CapsLock');
  });
  input.addEventListener('blur', function () { caps.hidden = true; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var value = input.value.trim();

    if (!value) {
      showError('Please enter the password to continue.');
      input.focus();
      return;
    }

    submit.classList.add('is-loading');

    sha256Hex(value).then(function (hash) {
      if (hash === PASSWORD_HASH) {
        try { sessionStorage.setItem(AUTH_KEY, 'granted'); } catch (err) { /* storage blocked */ }
        window.location.href = REDIRECT_URL;
      } else {
        attempts++;
        submit.classList.remove('is-loading');
        showError(attempts >= 3
          ? 'Incorrect password. Please check the password shared with you, or contact your placement team.'
          : 'Incorrect password. Please try again.');
        input.select();
      }
    }).catch(function () {
      submit.classList.remove('is-loading');
      showError('Your browser could not verify the password. Please open this page over HTTPS.');
    });
  });

  // Restore state when navigating back to this page from the bfcache.
  window.addEventListener('pageshow', function () {
    submit.classList.remove('is-loading');
  });
})();
