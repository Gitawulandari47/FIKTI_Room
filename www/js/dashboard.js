// www/js/dashboard.js

// Global DashboardPage untuk Cordova WebView compatibility
window.DashboardPage = (function() {
  let currentLantai = 6;
  let allRooms      = [];
  let autoRefreshId = null;
  let searchTimeout = null;

  // ---- DOM refs (resolved on first enter) ----
  let el = {};

  function resolveEls() {
    el = {
      page:          document.getElementById('page-dashboard'),
      statMasuk:     document.getElementById('stat-masuk'),
      statMenunggu:  document.getElementById('stat-menunggu'),
      statTidak:     document.getElementById('stat-tidak'),
      statKosong:    document.getElementById('stat-kosong'),
      tab6:          document.getElementById('tab-6'),
      tab7:          document.getElementById('tab-7'),
      searchInput:   document.getElementById('search-input'),
      grid:          document.getElementById('room-grid'),
      roleBadge:     document.getElementById('dash-role-badge'),
      themeToggle:   document.getElementById('btn-theme'),
      ptrWrap:       document.getElementById('dash-scroll'),
    };
  }

  // ---- Render stat cards ----
  function renderStats(data) {
    el.statMasuk.textContent    = data.dosen_masuk;
    el.statMenunggu.textContent = data.menunggu;
    el.statTidak.textContent    = data.dosen_tidak_masuk;
    el.statKosong.textContent   = data.kosong;
  }

  // ---- Render room grid ----
  function renderGrid(rooms) {
    el.grid.innerHTML = '';

    if (!rooms.length) {
      el.grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-state-icon">🏛️</div>
          <div class="empty-state-title">Tidak ada ruangan</div>
          <div class="empty-state-desc">Coba ubah filter atau kata kunci pencarian</div>
        </div>`;
      return;
    }

    rooms.forEach(room => {
      const cls   = StatusHelper.colorClass(room.status);
      const label = StatusHelper.label(room.status);
      const card  = document.createElement('div');
      card.className  = 'room-card';
      card.dataset.id = room.ruangan_id;
      card.innerHTML  = `
        <div class="room-card-bar ${cls}"></div>
        <div class="room-card-body">
          <div class="room-num">${room.nomor}</div>
          <div class="room-status-badge ${cls}">${label}</div>
          <div class="room-dosen">${room.nama_dosen || 'Tidak ada jadwal'}</div>
        </div>`;
      card.addEventListener('click', () => {
        Router.push('detail', { ruanganId: room.ruangan_id });
      });
      el.grid.appendChild(card);
    });
  }

  // ---- Skeleton loading ----
  function renderSkeleton(count = 4) {
    el.grid.innerHTML = Array.from({ length: count })
      .map(() => `<div class="skeleton skeleton-card"></div>`)
      .join('');
  }

  // ---- Fetch & render ----
  async function fetchData(showSpinner = true) {
    const search = el.searchInput?.value?.trim() || '';
    if (showSpinner) renderSkeleton();

    try {
      const [rooms, stats] = await Promise.all([
        ApiService.getRuangan({ lantai: currentLantai, search }),
        ApiService.getStatistik(),
      ]);
      allRooms = rooms;
      renderStats(stats);
      renderGrid(rooms);
    } catch (err) {
      el.grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-state-icon">⚠️</div>
          <div class="empty-state-title">Gagal memuat data</div>
          <div class="empty-state-desc">${err.message}</div>
        </div>`;
      Toast.error(err.message);
    }
  }

  // ---- Auto-refresh every 30 s ----
  function startAutoRefresh() {
    stopAutoRefresh();
    autoRefreshId = setInterval(() => fetchData(false), 30_000);
  }

  function stopAutoRefresh() {
    if (autoRefreshId) { clearInterval(autoRefreshId); autoRefreshId = null; }
  }

  // ---- Tab switch ----
  function switchTab(lantai) {
    currentLantai = lantai;
    el.tab6.classList.toggle('active', lantai === 6);
    el.tab7.classList.toggle('active', lantai === 7);
    fetchData();
  }

  // ---- Init (called once) ----
  function init() {
    resolveEls();

    // Tab buttons
    el.tab6.addEventListener('click', () => switchTab(6));
    el.tab7.addEventListener('click', () => switchTab(7));

    // Search
    el.searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => fetchData(), 350);
    });

    // Theme toggle
    el.themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
      Store.set('theme', isDark ? 'light' : 'dark');
      el.themeToggle.innerHTML = isDark
        ? `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`
        : `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`;
    });

    // Pull-to-refresh
    enablePullToRefresh(el.ptrWrap, () => {
      Toast.info('Memperbarui data...');
      fetchData(false);
    });

    // Page enter event
    el.page.addEventListener('pageEnter', () => {
      const role = Store.get('user_role', 'mahasiswa');
      el.roleBadge.className = `role-badge ${role}`;
      el.roleBadge.textContent = role === 'relator' ? 'Relator' : 'Mahasiswa';
      fetchData();
      startAutoRefresh();
    });

    // Page leave — cleanup
    const observer = new MutationObserver(() => {
      if (!el.page.classList.contains('active')) stopAutoRefresh();
    });
    observer.observe(el.page, { attributes: true, attributeFilter: ['class'] });
  }

  return { init };
}).call(window);
