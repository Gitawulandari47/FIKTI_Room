// www/js/utils.js — Utility Helpers

// ============================================================
// Toast / Snackbar
// ============================================================
window.Toast = (function() {
  let container = null;

  function getContainer() {
    if (!container) {
      container = document.getElementById('toast-container');
    }
    return container;
  }

  return {
    show(message, type = 'info', duration = 3000) {
      const icons = { success: '✓', error: '✕', info: 'ℹ' };
      const el = document.createElement('div');
      el.className = `toast ${type}`;
      el.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
      getContainer().appendChild(el);

      setTimeout(() => {
        el.classList.add('fade-out');
        el.addEventListener('animationend', () => el.remove());
      }, duration);
    },
    success(msg) { this.show(msg, 'success'); },
    error(msg)   { this.show(msg, 'error'); },
    info(msg)    { this.show(msg, 'info'); },
  };
}).call(window);

// ============================================================
// Loading Overlay
// ============================================================
window.Loading = (function() {
  let overlay = null;
  let count   = 0;

  function get() {
    if (!overlay) overlay = document.getElementById('loading-overlay');
    return overlay;
  }

  return {
    show(text = 'Memuat data...') {
      count++;
      const el = get();
      el.querySelector('.loading-text').textContent = text;
      el.classList.add('show');
    },
    hide() {
      count = Math.max(0, count - 1);
      if (count === 0) get().classList.remove('show');
    },
    forceHide() { count = 0; get().classList.remove('show'); },
  };
}).call(window);

// ============================================================
// Local Storage helpers
// ============================================================
window.Store = {
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  },
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch (_) { return fallback; }
  },
  remove(key) { localStorage.removeItem(key); },
};

// ============================================================
// Router — simple page navigator
// ============================================================
window.Router = (function() {
  let currentPageId = null;

  function getPage(id) { return document.getElementById(`page-${id}`); }

  return {
    /**
     * Navigate to a page
     * @param {string} to - page id (splash, role, dashboard, detail)
     * @param {Object} params - optional data passed via window._routeParams
     */
    go(to, params = {}) {
      const toPage   = getPage(to);
      const fromPage = currentPageId ? getPage(currentPageId) : null;

      if (!toPage) return;

      window._routeParams = params;

      // slide out current
      if (fromPage) {
        fromPage.classList.remove('active');
        fromPage.classList.add('slide-out-left');
        fromPage.addEventListener('transitionend', () => {
          fromPage.classList.remove('slide-out-left');
        }, { once: true });
      }

      // slide in new
      requestAnimationFrame(() => {
        toPage.classList.add('active');
        // fire page lifecycle
        const event = new CustomEvent('pageEnter', { detail: params });
        toPage.dispatchEvent(event);
      });

      currentPageId = to;
    },

    back() {
      const history = Store.get('_nav_history', []);
      const prev    = history.pop();
      Store.set('_nav_history', history);
      if (prev) this.go(prev);
    },

    push(to, params = {}) {
      const history = Store.get('_nav_history', []);
      if (currentPageId) history.push(currentPageId);
      Store.set('_nav_history', history);
      this.go(to, params);
    },
  };
}).call(window);

// ============================================================
// Status helpers
// ============================================================
window.StatusHelper = {
  colorClass(status) {
    const map = {
      dosen_masuk:        'green',
      menunggu:           'yellow',
      dosen_tidak_masuk:  'red',
      kosong:             'grey',
    };
    return map[status] || 'grey';
  },

  label(status) {
    const map = {
      dosen_masuk:        'Dosen Masuk',
      menunggu:           'Menunggu',
      dosen_tidak_masuk:  'Dosen Tidak Masuk',
      kosong:             'Kosong',
    };
    return map[status] || 'Kosong';
  },

  icon(status) {
    const map = {
      dosen_masuk:        '🟢',
      menunggu:           '🟡',
      dosen_tidak_masuk:  '🔴',
      kosong:             '⚪',
    };
    return map[status] || '⚪';
  },
};

// ============================================================
// Pull-to-refresh helper
// ============================================================
function enablePullToRefresh(scrollEl, onRefresh) {
  let startY = 0;
  let pulling = false;
  const threshold = 72;

  let indicator = scrollEl.querySelector('.ptr-indicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.className = 'ptr-indicator';
    indicator.innerHTML = '<div class="ptr-spinner"></div><span>Tarik untuk refresh</span>';
    scrollEl.insertBefore(indicator, scrollEl.firstChild);
  }

  scrollEl.addEventListener('touchstart', e => {
    if (scrollEl.scrollTop === 0) {
      startY  = e.touches[0].clientY;
      pulling = true;
    }
  }, { passive: true });

  scrollEl.addEventListener('touchmove', e => {
    if (!pulling) return;
    const dy = e.touches[0].clientY - startY;
    if (dy > 10) indicator.classList.add('visible');
  }, { passive: true });

  scrollEl.addEventListener('touchend', e => {
    if (!pulling) return;
    pulling = false;
    const dy = e.changedTouches[0].clientY - startY;
    indicator.classList.remove('visible');
    if (dy > threshold) onRefresh();
  });
}

// ============================================================
// Date formatter
// ============================================================
function formatDateTime(str) {
  if (!str) return '-';
  try {
    const d = new Date(str.replace(' ', 'T'));
    return d.toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch (_) { return str; }
}
