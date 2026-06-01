// www/js/api.js — API Service Module

// ============================================================
// CONFIG — Ganti BASE_URL sesuai IP lokal kamu
// Emulator Android  : http://10.0.2.2/fikti_room/backend/api';
// Device fisik      : http://192.168.X.X/fikti_room/backend
// Browser desktop   : http://localhost/fikti_room/backend
// ============================================================
const API_BASE = 'http://172.20.10.2:3000/api';



// Global API Service untuk Cordova WebView compatibility
window.ApiService = (function () {
  // ---- generic fetch wrapper ----
  async function request(url) {

    return new Promise((resolve,reject)=>{

        const xhr = new XMLHttpRequest();

        xhr.open("GET",url,true);

        xhr.onload=function(){

            alert("STATUS: "+xhr.status);

            alert(
                "RAW:\n"+
                xhr.responseText
            );

            resolve(
                JSON.parse(
                    xhr.responseText
                ).data
            );
        }

        xhr.onerror=function(){

            alert("XHR GAGAL");

            reject(
                new Error(
                    "xhr gagal"
                )
            );
        }

        xhr.send();

    });

}
  // ---- Public API ----
  return {
    /**
     * Ambil semua ruangan, opsional filter lantai/search
     * @param {Object} opts - { lantai?: number, search?: string }
     */
    async getRuangan(opts = {}) {
      const params = new URLSearchParams();
      if (opts.lantai) params.set('lantai', opts.lantai);
      if (opts.search) params.set('search', opts.search);
      const q = params.toString() ? `?${params}` : '';
      return request(`${API_BASE}/ruangan.php${q}`);
    },

    /**
     * Ambil detail satu ruangan
     * @param {number} id
     */
    async getRuanganDetail(id) {
      return request(`${API_BASE}/ruangan.php?id=${id}`);
    },

    /**
     * Ambil statistik dashboard
     */
    async getStatistik() {
      return request(`${API_BASE}/statistik.php`);
    },

    /**
     * Update status ruangan (hanya relator)
     * @param {Object} payload - { ruangan_id, status, role, jadwal_id? }
     */
    async updateStatus(payload) {
      return request(`${API_BASE}/status.php`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
  };
}).call(window);
