// www/js/detail.js

const DetailPage = (() => {
  let currentRoom = null;

  function setField(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value || '-';
  }

  function renderRoom(room) {
    currentRoom = room;
    const cls   = StatusHelper.colorClass(room.status);
    const label = StatusHelper.label(room.status);
    const icon  = StatusHelper.icon(room.status);

    setField('detail-nomor',  room.nomor);
    setField('detail-lantai', 'Lantai ' + room.lantai);
    setField('detail-dosen',  room.nama_dosen);
    setField('detail-kode',   room.kode_dosen);
    setField('detail-matkul', room.mata_kuliah);
    setField('detail-jam',
      (room.jam_mulai && room.jam_selesai)
        ? room.jam_mulai + ' – ' + room.jam_selesai
        : '-'
    );
    setField('detail-hari',    room.hari);
    setField('detail-updated',
      room.updated_at ? 'Diperbarui: ' + formatDateTime(room.updated_at) : ''
    );

    var badge = document.getElementById('detail-status-badge');
    badge.className   = 'detail-status-badge ' + cls;
    badge.textContent = icon + ' ' + label;

    var role    = Store.get('user_role', 'mahasiswa');
    var actWrap = document.getElementById('detail-actions');
    if (role === 'relator') {
      actWrap.classList.remove('hidden');
    } else {
      actWrap.classList.add('hidden');
    }
  }

  async function doUpdate(status) {
    if (!currentRoom) {
      Toast.error('Data ruangan belum dimuat');
      return;
    }

    var role = Store.get('user_role', 'mahasiswa');

    if (role !== 'relator') {
      Toast.error('Hanya Relator yang bisa mengubah status');
      return;
    }

    var ruanganId = currentRoom.ruangan_id;
    if (!ruanganId) {
      Toast.error('ID ruangan tidak ditemukan');
      return;
    }

    Loading.show('Mengubah status...');

    try {
      var payload = {
        ruangan_id : Number(ruanganId),
        status     : String(status),
        role       : String(role)
      };

      if (currentRoom.jadwal_id) {
        payload.jadwal_id = Number(currentRoom.jadwal_id);
      }

      var updated = await ApiService.updateStatus(payload);
      renderRoom(updated);
      Toast.success('Status diubah: ' + StatusHelper.label(status));
    } catch (err) {
      Toast.error(err.message);
    } finally {
      Loading.hide();
    }
  }

  function init() {
    var page = document.getElementById('page-detail');

    page.addEventListener('pageEnter', async function(e) {
      var params    = e.detail || {};
      var ruanganId = params.ruanganId;
      if (!ruanganId) { Router.back(); return; }

      Loading.show('Memuat detail...');
      try {
        var room = await ApiService.getRuanganDetail(ruanganId);
        renderRoom(room);
      } catch (err) {
        Toast.error(err.message);
        Router.back();
      } finally {
        Loading.hide();
      }
    });

    var backBtn = document.getElementById('detail-back');
    if (backBtn) backBtn.addEventListener('click', function() { Router.go('dashboard'); });

    var btnMasuk = document.getElementById('btn-masuk');
    if (btnMasuk) btnMasuk.addEventListener('click', function() { doUpdate('dosen_masuk'); });

    var btnTidak = document.getElementById('btn-tidak');
    if (btnTidak) btnTidak.addEventListener('click', function() { doUpdate('dosen_tidak_masuk'); });

    var btnMenunggu = document.getElementById('btn-menunggu');
    if (btnMenunggu) btnMenunggu.addEventListener('click', function() { doUpdate('menunggu'); });
  }

  return { init: init };
})();