// www/js/detail.js

// Global DetailPage untuk Cordova WebView compatibility
window.DetailPage = (function() {
  let currentRoom = null;

  // ---- DOM refs ----
  const sel = id => document.getElementById(id);

  function setField(id, value) {
    const el = sel(id);
    if (el) el.textContent = value || '-';
  }

  // ---- Render detail ----
  function renderRoom(room) {
    currentRoom = room;
    const cls   = StatusHelper.colorClass(room.status);
    const label = StatusHelper.label(room.status);
    const icon  = StatusHelper.icon(room.status);

    setField('detail-nomor',    room.nomor);
    setField('detail-lantai',   `Lantai ${room.lantai}`);
    setField('detail-dosen',    room.nama_dosen);
    setField('detail-kode',     room.kode_dosen);
    setField('detail-matkul',   room.mata_kuliah);
    setField('detail-jam',      room.jam_mulai && room.jam_selesai
      ? `${room.jam_mulai} – ${room.jam_selesai}`
      : '-');
    setField('detail-hari',     room.hari);
    setField('detail-updated',  room.updated_at
      ? `Diperbarui: ${formatDateTime(room.updated_at)}`
      : '');

    // Status badge
    const badge = sel('detail-status-badge');
    badge.className    = `detail-status-badge ${cls}`;
    badge.innerHTML    = `${icon} ${label}`;

    // Action buttons — show only for relator
    const role     = Store.get('user_role', 'mahasiswa');
    const actWrap  = sel('detail-actions');
    if (role === 'relator') {
      actWrap.classList.remove('hidden');
    } else {
      actWrap.classList.add('hidden');
    }
  }

  // ---- Update status ----
  async function doUpdate(status) {
    if (!currentRoom) return;
    const role = Store.get('user_role', 'mahasiswa');
    Loading.show('Mengubah status...');
    try {
      const updated = await ApiService.updateStatus({
        ruangan_id: currentRoom.ruangan_id,
        status,
        role,
        jadwal_id: currentRoom.jadwal_id || null,
      });
      renderRoom(updated);
      Toast.success(`Status diubah: ${StatusHelper.label(status)}`);
    } catch (err) {
      Toast.error(err.message);
    } finally {
      Loading.hide();
    }
  }

  // ---- Init ----
  function init() {
    const page = document.getElementById('page-detail');

    // Page enter
    page.addEventListener('pageEnter', async (e) => {
      const { ruanganId } = e.detail || {};
      if (!ruanganId) { Router.back(); return; }

      Loading.show('Memuat detail...');
      try {
        const room = await ApiService.getRuanganDetail(ruanganId);
        renderRoom(room);
      } catch (err) {
        Toast.error(err.message);
        Router.back();
      } finally {
        Loading.hide();
      }
    });

    // Back button
    sel('detail-back')?.addEventListener('click', () => {
      // go back without push to avoid history loop
      Router.go('dashboard');
    });

    // Action buttons
    sel('btn-masuk')?.addEventListener('click', () => doUpdate('dosen_masuk'));
    sel('btn-tidak')?.addEventListener('click', () => doUpdate('dosen_tidak_masuk'));
    sel('btn-menunggu')?.addEventListener('click', () => doUpdate('menunggu'));
  }

  return { init };
}).call(window);
