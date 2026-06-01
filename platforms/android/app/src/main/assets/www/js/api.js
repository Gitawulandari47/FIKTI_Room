// www/js/api.js — API Service Module

// ============================================================
// CONFIG — Ganti BASE_URL sesuai IP lokal kamu
// Emulator Android  : http://192.168.18.54/fikti_room/backend
// Device fisik      : http://192.168.X.X/fikti_room/backend
// Browser desktop   : http://localhost/fikti_room/backend
// ============================================================
const API_BASE = 'http://192.168.18.54:3000/api';

const ApiService = (() => {
  // ---- generic request wrapper (Cordova native HTTP when available) ----
  async function request(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const body = options.body || null;

    // Use Cordova native HTTP plugin when available
    if (window.cordova && cordova.plugin && cordova.plugin.http) {
      return new Promise((resolve, reject) => {
        try {
          if (method === 'GET') {
            // cordova.plugin.http.get(url, params, headers, success, failure)
            cordova.plugin.http.get(
              url,
              {},
              headers,
              (response) => {
                try {
                  const json = JSON.parse(response.data);
                  if (!json.success) return reject(new Error(json.message || 'Request gagal'));
                  resolve(json.data);
                } catch (err) {
                  reject(err);
                }
              },
              (error) => {
                reject(error);
              }
            );
            return;
          }

          if (method === 'POST') {
            // cordova.plugin.http.post(url, bodyObject, headers, success, failure)
            // Use native JSON serializer and pass the payload object directly
            try {
              cordova.plugin.http.setDataSerializer('json');
            } catch (e) {
              // ignore if setDataSerializer is not available
            }

            const bodyObject = body || {};
            cordova.plugin.http.post(
              url,
              bodyObject,
              headers,
              (response) => {
                try {
                  const json = JSON.parse(response.data);
                  if (!json.success) return reject(new Error(json.message || 'Request gagal'));
                  resolve(json.data);
                } catch (err) {
                  reject(err);
                }
              },
              (error) => {
                reject(error);
              }
            );
            return;
          }

          // Other methods fallback to error
          reject(new Error('Unsupported HTTP method'));
        } catch (err) {
          reject(err);
        }
      });
    }

    // Fallback to fetch when Cordova plugin is not available
    try {
      const fetchOptions = {
        method,
        headers,
      };

      if (body && method !== 'GET') {
        fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
      }

      const res = await fetch(url, fetchOptions);
      const json = await res.json();

      if (!json.success) throw new Error(json.message || 'Request gagal');
      return json.data;
    } catch (err) {
      if (err && err.name === 'TypeError') {
        throw new Error('Tidak dapat terhubung ke server. Pastikan XAMPP aktif.');
      }
      throw err;
    }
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
        body: payload,
      });
    },
  };
})();
