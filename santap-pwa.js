/* SANTAP 6.0-beta5.13 | diagnostik cache aplikasi, tanpa data kesehatan. */
(() => {
  'use strict';
  const CACHE = 'santap-shell-v6-beta5-13';
  const SHELL = Object.freeze([
    './index.html', './santap-storage-health.js', './santap-tab-guard.js',
    './santap-v6.js', './santap-backup.js', './santap-laporan.js',
    './santap-observasi.js', './santap-pwa.js', './manifest.webmanifest', './icon.svg'
  ]);
  const button = document.getElementById('pwaCheck');
  const result = document.getElementById('pwaResult');
  const notice = document.getElementById('pwaOfflineNotice');
  const report = text => { if (result) result.textContent = text; };

  // navigator.onLine hanya petunjuk dari browser, bukan pengukuran konektivitas.
  function showNetworkState() {
    if (!notice) return;
    const offline = navigator.onLine === false;
    notice.hidden = !offline;
    if (offline) notice.textContent = 'Browser melaporkan sedang offline. Catatan yang sudah terbuka dapat diisi di perangkat ini. Layanan AI dan membuka ulang halaman mungkin tidak tersedia. Jangan hapus data situs.';
  }
  window.addEventListener('online', showNetworkState);
  window.addEventListener('offline', showNetworkState);
  showNetworkState();

  async function diagnose() {
    if (!button) return;
    button.disabled = true;
    report('Memeriksa berkas aplikasi di browser ini...');
    try {
      if (!window.isSecureContext) {
        report('Pemeriksaan mode offline memerlukan alamat HTTPS atau localhost yang aman.');
        return;
      }
      if (!navigator.serviceWorker || !window.caches) {
        report('Browser ini tidak mendukung pemeriksaan cache aplikasi untuk penggunaan offline.');
        return;
      }
      const registration = await navigator.serviceWorker.getRegistration('./');
      if (!registration?.active) {
        report('Mode offline belum siap. Muat aplikasi saat terhubung internet, kemudian periksa kembali.');
        return;
      }
      const names = await caches.keys();
      if (!names.includes(CACHE)) {
        report('Berkas versi ini belum tersimpan lengkap untuk offline. Pastikan internet aktif, muat ulang lalu periksa kembali.');
        return;
      }
      // Hanya buka cache yang sudah ada; tidak menambah, menghapus atau mengunduh aset.
      const cache = await caches.open(CACHE);
      let missing = 0;
      for (const asset of SHELL) {
        if (!await cache.match(new URL(asset, document.baseURI).href)) missing++;
      }
      if (missing) {
        report(`${missing} berkas aplikasi belum tersedia di cache. Saat online, muat ulang dan periksa kembali.`);
        return;
      }
      if (!navigator.serviceWorker.controller) {
        report('Berkas dasar sudah tersimpan, tetapi halaman belum dikendalikan mode offline. Muat ulang halaman lalu periksa kembali.');
        return;
      }
      report('Berkas dasar versi ini tersimpan pada browser ini. Ini bukan jaminan offline: uji dengan mematikan internet lalu membuka ulang aplikasi. Jangan hapus data situs.');
    } catch (_error) {
      report('Pemeriksaan mode offline gagal. Gunakan aplikasi saat terhubung internet sampai pemeriksaan berhasil.');
    } finally {
      button.disabled = false;
    }
  }
  if (button) button.addEventListener('click', diagnose);

  function register() {
    if (!window.isSecureContext || !navigator.serviceWorker) return;
    navigator.serviceWorker.register('./sw.js').catch(() => {
      report('Pendaftaran mode offline gagal. Pastikan HTTPS aktif dan muat ulang saat jaringan tersedia.');
    });
  }
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
})();
