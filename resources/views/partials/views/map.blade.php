<section id="map-view" class="space-y-6 hidden">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DFD7]">
        <div>
            <p class="text-xs font-semibold uppercase tracking-widest text-[#C2410C]">Visualisasi Geografis &amp; Telemetri</p>
            <h2 class="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">Peta GIS &amp; GPS Real-Time</h2>
            <p class="text-sm text-[#44403C] mt-1">Pantau rute kargo global dan sinyal koordinat langsung dari perangkat GPS fisik (HP / IoT Tracker).</p>
        </div>
        <div class="flex items-center gap-2 self-start sm:self-end">
            <span id="gps-live-badge" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-xs font-semibold">
                <span class="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span>
                Live Sync (5d)
            </span>
            <button type="button" id="btn-toggle-gps-poll" onclick="window.toggleGpsPolling()" class="px-3 py-1.5 rounded-lg bg-[#F0EEE9] border border-[#E2DFD7] hover:bg-[#E7E4DC] text-xs font-semibold text-[#1C1917] transition">
                Jeda Live
            </button>
            <button type="button" onclick="window.refreshLiveGps()" class="px-3 py-1.5 rounded-lg bg-[#F0EEE9] border border-[#E2DFD7] hover:bg-[#E7E4DC] text-xs font-semibold text-[#1C1917] transition">
                Segarkan
            </button>
        </div>
    </div>

    <!-- Panel Pengirim GPS Perangkat Fisik (HP / Laptop / IoT) -->
    <div class="p-5 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7] space-y-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
                <h3 class="text-sm font-semibold text-[#1C1917]">Pemancar GPS Perangkat Fisik (Browser / Smartphone)</h3>
                <p class="text-xs text-[#57534E]">Aktifkan GPS perangkat ini untuk mengirim titik koordinat nyata secara real-time ke peta CargoTrace.</p>
            </div>
            <button type="button" onclick="document.getElementById('iot-guide-panel').classList.toggle('hidden')" class="text-xs font-semibold text-[#C2410C] hover:underline self-start md:self-center">
                Panduan Koneksi Perangkat IoT / ESP32 →
            </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
                <label class="block text-[10px] uppercase font-semibold text-[#57534E] mb-1">ID Perangkat</label>
                <input type="text" id="gps-device-id" value="GPS-HP-01" class="w-full bg-[#F9F8F6] border border-[#E2DFD7] rounded-lg px-3 py-2 text-xs font-mono text-[#1C1917] focus:outline-none focus:border-[#C2410C]">
            </div>
            <div>
                <label class="block text-[10px] uppercase font-semibold text-[#57534E] mb-1">Nama Perangkat</label>
                <input type="text" id="gps-device-name" value="Tracker Kurir Lapangan" class="w-full bg-[#F9F8F6] border border-[#E2DFD7] rounded-lg px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#C2410C]">
            </div>
            <div>
                <label class="block text-[10px] uppercase font-semibold text-[#57534E] mb-1">Hubungkan ke Kargo (Opsional)</label>
                <select id="gps-shipment-select" class="w-full bg-[#F9F8F6] border border-[#E2DFD7] rounded-lg px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#C2410C]">
                    <option value="">Tanpa Kargo Tertentu</option>
                </select>
            </div>
            <div class="flex items-end">
                <button type="button" id="btn-device-gps-toggle" onclick="window.togglePhysicalDeviceGps()" class="w-full py-2 px-4 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition">
                    Mulai Kirim GPS Perangkat Ini
                </button>
            </div>
        </div>

        <div id="gps-sender-status" class="text-xs font-mono text-[#57534E] hidden"></div>

        <!-- Panduan API Perangkat IoT / Hardware -->
        <div id="iot-guide-panel" class="hidden p-4 rounded-lg bg-[#F9F8F6] border border-[#E2DFD7] text-xs space-y-2">
            <p class="font-semibold text-[#1C1917]">Endpoint Ingest Perangkat Keras (ESP32 / GPS Tracker / Script):</p>
            <p class="text-[#57534E]">Kirim HTTP <code class="px-1.5 py-0.5 rounded bg-[#E7E4DC]">POST</code> ke <code class="px-1.5 py-0.5 rounded bg-[#E7E4DC]" id="iot-endpoint-url">/api/gps/ingest</code> dengan header <code class="px-1.5 py-0.5 rounded bg-[#E7E4DC]">X-Device-Key: cargotrace-gps-secret</code> dan body JSON:</p>
            <pre class="p-3 rounded-lg bg-[#1C1917] text-[#F9F8F6] overflow-x-auto text-[11px] font-mono">{
  "device_id": "ESP32-VESSEL-01",
  "device_name": "Container Tracker A1",
  "shipment_number": "CT-20261101-948F2A",
  "latitude": -6.1018,
  "longitude": 106.8833,
  "speed_kmh": 32.5,
  "battery_level": 88
}</pre>
        </div>
    </div>

    <!-- Peta Leaflet dengan Border -->
    <div class="p-4 rounded-xl bg-[#F0EEE9] border-2 border-[#D6D3CB]">
        <div id="global-leaflet-map" style="height: 540px; width: 100%;" class="rounded-lg overflow-hidden border-2 border-[#C2410C]/35"></div>
    </div>

    <!-- Tabel Perangkat GPS Fisik Aktif -->
    <div class="rounded-xl bg-[#F0EEE9] border border-[#E2DFD7] overflow-hidden">
        <div class="px-5 py-3.5 border-b border-[#E2DFD7] flex items-center justify-between">
            <h3 class="text-sm font-semibold text-[#1C1917]">Perangkat GPS Fisik Terdeteksi</h3>
            <span id="gps-devices-count" class="text-xs font-mono text-[#57534E]">0 perangkat</span>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead class="text-[#57534E] bg-[#E7E4DC]/60 border-b border-[#E2DFD7] uppercase tracking-wider text-[10px]">
                    <tr>
                        <th class="py-3 px-4">Perangkat</th>
                        <th class="py-3 px-4">Kargo Terkait</th>
                        <th class="py-3 px-4">Koordinat Real-Time</th>
                        <th class="py-3 px-4">Kecepatan &amp; Akurasi</th>
                        <th class="py-3 px-4">Pembaruan Terakhir</th>
                        <th class="py-3 px-4 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody id="gps-devices-tbody" class="divide-y divide-[#E2DFD7]">
                    <tr><td colspan="6" class="py-6 text-center text-[#78716C]">Belum ada sinyal GPS perangkat fisik. Aktifkan GPS perangkat di atas atau kirim data via API IoT.</td></tr>
                </tbody>
            </table>
        </div>
    </div>
</section>
