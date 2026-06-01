// www/js/app.js — Main Entrypoint

document.addEventListener('DOMContentLoaded', () => {
  // ---- Apply saved theme ----
  const savedTheme = Store.get('theme', 'light');
  document.documentElement.setAttribute('data-theme', savedTheme);

  // ---- Init all page modules ----
  DashboardPage.init();
  DetailPage.init();
  RolePage.init();

  // ---- Splash → Role / Dashboard ----
  setTimeout(() => {
    const savedRole = Store.get('user_role', null);
    if (savedRole) {
      Router.go('dashboard');
    } else {
      Router.go('role');
    }
  }, 2400);
});

// ============================================================
// Role Selection Page
// ============================================================
window.RolePage = (function() {
  function init() {
    const page = document.getElementById('page-role');

    // Card click handlers
    page.querySelectorAll('.role-card').forEach(card => {
      card.addEventListener('click', () => {
        const role = card.dataset.role;
        Store.set('user_role', role);
        Toast.success(
          role === 'relator'
            ? 'Login sebagai Relator Kelas 👨‍🏫'
            : 'Login sebagai Mahasiswa 🎓'
        );
        setTimeout(() => Router.go('dashboard'), 400);
      });
    });

    // Page enter
    page.addEventListener('pageEnter', () => {});
  }

  return { init };
}).call(window);
