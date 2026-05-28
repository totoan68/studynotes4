(function () {

  'use strict';

  const FAV_KEY = 'studynotes_favorites';
  const THEME_KEY = 'studynotes_theme';

  function safeJsonParse(value, fallback = null) {
    try {
      return JSON.parse(value);
    } catch (e) {
      return fallback;
    }
  }

  function formatDate(dateStr) {

    if (!dateStr) return 'Không rõ';

    const d = new Date(dateStr);

    if (isNaN(d)) return dateStr;

    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

  }

  function formatNumber(n) {

    if (!n && n !== 0) return '0';

    if (n >= 1000000) {
      return (n / 1000000)
        .toFixed(1)
        .replace('.0', '') + 'M';
    }

    if (n >= 1000) {
      return (n / 1000)
        .toFixed(1)
        .replace('.0', '') + 'K';
    }

    return Number(n).toLocaleString('vi-VN');

  }

  function truncate(str, max = 80) {

    if (!str) return '';

    return str.length > max
      ? str.slice(0, max) + '...'
      : str;

  }

  function slugify(str = '') {

    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  }

  function escapeHtml(str = '') {

    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };

    return String(str).replace(/[&<>"']/g, function (m) {
      return map[m];
    });

  }

  function isValidUrl(url) {

    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }

  }

  function isNotEmpty(str) {

    return typeof str === 'string'
      && str.trim().length > 0;

  }

  function validateDocumentForm(data) {

    const errors = {};

    if (!isNotEmpty(data.title)) {
      errors.title = 'Tên tài liệu không được rỗng';
    }

    if (!isNotEmpty(data.subject)) {
      errors.subject = 'Vui lòng chọn môn học';
    }

    if (!isNotEmpty(data.year)) {
      errors.year = 'Vui lòng chọn năm học';
    }

    if (!isNotEmpty(data.description)) {
      errors.description = 'Mô tả không được rỗng';
    }

    if (
      data.thumbnail &&
      !isValidUrl(data.thumbnail)
    ) {
      errors.thumbnail = 'Thumbnail không hợp lệ';
    }

    if (!isNotEmpty(data.downloadUrl)) {

      errors.downloadUrl =
        'Link tải không được rỗng';

    } else if (
      !isValidUrl(data.downloadUrl)
    ) {

      errors.downloadUrl =
        'Link tải không hợp lệ';

    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors
    };

  }

  function showFieldError(fieldId, message) {

    const field =
      document.getElementById(fieldId);

    if (!field) return;

    field.classList.add('is-invalid');

    let feedback =
      field.parentElement.querySelector(
        '.invalid-feedback'
      );

    if (!feedback) {

      feedback =
        document.createElement('div');

      feedback.className =
        'invalid-feedback';

      field.parentElement.appendChild(
        feedback
      );

    }

    feedback.textContent = message;

  }

  function clearFormErrors(form) {

    if (!form) return;

    form
      .querySelectorAll('.is-invalid')
      .forEach(function (el) {
        el.classList.remove('is-invalid');
      });

    form
      .querySelectorAll('.invalid-feedback')
      .forEach(function (el) {
        el.textContent = '';
      });

  }

  function getSubjectIcon(subject = '') {

    const iconMap = {
      Web: '🌐',
      Front: '🎨',
      Back: '⚙️',
      Database: '🗄️',
      Machine: '🤖',
      Data: '📊',
      Mobile: '📱',
      Network: '🔌',
      Security: '🔒',
      Algorithm: '🧮',
      Design: '✏️',
      Math: '📐'
    };

    for (const key in iconMap) {

      if (subject.includes(key)) {
        return iconMap[key];
      }

    }

    return '📄';

  }

  function getFavorites() {

    return safeJsonParse(
      localStorage.getItem(FAV_KEY),
      []
    );

  }

  function isFavorite(id) {

    return getFavorites().includes(
      String(id)
    );

  }

  function toggleFavoriteStorage(id) {

    let favs = getFavorites();

    id = String(id);

    if (favs.includes(id)) {

      favs = favs.filter(function (f) {
        return f !== id;
      });

      localStorage.setItem(
        FAV_KEY,
        JSON.stringify(favs)
      );

      return false;

    }

    favs.push(id);

    localStorage.setItem(
      FAV_KEY,
      JSON.stringify(favs)
    );

    return true;

  }

  function saveFavorites(ids = []) {

    localStorage.setItem(
      FAV_KEY,
      JSON.stringify(
        ids.map(String)
      )
    );

  }

  function getTheme() {

    return localStorage.getItem(
      THEME_KEY
    ) || 'light';

  }

  function applyTheme(theme) {

    document.documentElement.setAttribute(
      'data-theme',
      theme
    );

    localStorage.setItem(
      THEME_KEY,
      theme
    );

  }

  function toggleTheme() {

    const current = getTheme();

    const next =
      current === 'dark'
        ? 'light'
        : 'dark';

    applyTheme(next);

    return next;

  }

  function isLoggedIn() {

    return localStorage.getItem(
      'isLoggedIn'
    ) === 'true';

  }

  function getCurrentUser() {

    return safeJsonParse(
      localStorage.getItem('currentUser'),
      null
    );

  }

  function logout() {

    localStorage.removeItem(
      'isLoggedIn'
    );

    localStorage.removeItem(
      'currentUser'
    );

    window.location.href =
      'login.html';

  }

  function animateCounter(
    el,
    target,
    duration = 1500
  ) {

    if (!el) return;

    const start = performance.now();

    function step(timestamp) {

      const progress = Math.min(
        (timestamp - start) / duration,
        1
      );

      const eased =
        1 - Math.pow(1 - progress, 3);

      const current =
        Math.floor(target * eased);

      el.textContent =
        formatNumber(current);

      if (progress < 1) {

        requestAnimationFrame(step);

      } else {

        el.textContent =
          formatNumber(target);

      }

    }

    requestAnimationFrame(step);

  }

  function debounce(fn, delay = 300) {

    let timer;

    return function () {

      const args = arguments;

      clearTimeout(timer);

      timer = setTimeout(function () {

        fn.apply(this, args);

      }, delay);

    };

  }

  function throttle(fn, wait = 100) {

    let waiting = false;

    return function () {

      if (waiting) return;

      fn.apply(this, arguments);

      waiting = true;

      setTimeout(function () {

        waiting = false;

      }, wait);

    };

  }

  function showToast(
    message,
    type = 'success'
  ) {

    if (
      typeof bootstrap === 'undefined'
    ) {

      alert(message);

      return;

    }

    const containerId =
      'toastContainer';

    let container =
      document.getElementById(
        containerId
      );

    if (!container) {

      container =
        document.createElement('div');

      container.id = containerId;

      container.className =
        'toast-container position-fixed top-0 end-0 p-3';

      container.style.zIndex = '9999';

      document.body.appendChild(
        container
      );

    }

    const toast =
      document.createElement('div');

    toast.className =
      'toast align-items-center text-bg-' +
      type +
      ' border-0';

    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">
          ${escapeHtml(message)}
        </div>

        <button
          type="button"
          class="btn-close btn-close-white me-2 m-auto"
          data-bs-dismiss="toast">
        </button>
      </div>
    `;

    container.appendChild(toast);

    const bsToast =
      new bootstrap.Toast(toast, {
        delay: 3000
      });

    bsToast.show();

    toast.addEventListener(
      'hidden.bs.toast',
      function () {
        toast.remove();
      }
    );

  }

  function setButtonLoading(
    button,
    loading = true
  ) {

    if (!button) return;

    if (loading) {

      button.dataset.original =
        button.innerHTML;

      button.disabled = true;

      button.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        Đang xử lý...
      `;

    } else {

      button.disabled = false;

      button.innerHTML =
        button.dataset.original;

    }

  }

  window.Utils = {

    safeJsonParse,

    formatDate,
    formatNumber,

    truncate,
    slugify,
    escapeHtml,

    isValidUrl,
    isNotEmpty,
    validateDocumentForm,

    showFieldError,
    clearFormErrors,

    getSubjectIcon,

    getFavorites,
    isFavorite,
    toggleFavoriteStorage,
    saveFavorites,

    getTheme,
    applyTheme,
    toggleTheme,

    isLoggedIn,
    getCurrentUser,
    logout,

    animateCounter,

    debounce,
    throttle,

    showToast,
    setButtonLoading

  };

})();