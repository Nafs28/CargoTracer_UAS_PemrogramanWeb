<section id="map-view" class="space-y-6 hidden">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DFD7]">
        <div>
            <p class="text-xs font-semibold uppercase tracking-widest text-[#C2410C]">Visualisasi Geografis &amp; Telemetri</p>
            <h2 class="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">Peta GIS &amp; GPS Real-Time</h2>
            <p class="text-sm text-[#44403C] mt-1">Pantau rute kargo global dan sinyal koordinat langsung dari perangkat GPS fisik.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 self-start sm:self-end">
            <div class="inline-flex p-0.5 rounded-lg bg-[#E7E4DC] border border-[#D6D3CB]">
                <button type="button" id="btn-map-mode-2d" onclick="window.switchMapMode('2d')" class="px-3 py-1 rounded-md bg-[#C2410C] text-white text-xs font-semibold transition">
                    Peta 2D
                </button>
                <button type="button" id="btn-map-mode-3d" onclick="window.switchMapMode('3d')" class="px-3 py-1 rounded-md text-[#57534E] hover:text-[#1C1917] text-xs font-semibold transition">
                    Globe 3D
                </button>
            </div>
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
        <div>
            <h3 class="text-sm font-semibold text-[#1C1917]">Pemancar GPS Perangkat Fisik</h3>
            <p class="text-xs text-[#57534E]">Aktifkan GPS perangkat ini untuk mengirim titik koordinat nyata secara real-time ke peta CargoTrace.</p>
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
    </div>

    <!-- Peta Leaflet 2D & Globe 3D dengan Border -->
    <div class="p-4 rounded-xl bg-[#F0EEE9] border-2 border-[#D6D3CB]">
        <div id="global-leaflet-map" style="height: 540px; width: 100%;" class="rounded-lg overflow-hidden border-2 border-[#C2410C]/35"></div>
        <div id="global-globe-map" style="height: 540px; width: 100%;" class="rounded-lg overflow-hidden border-2 border-[#C2410C]/35 hidden bg-[#0B1120]"></div>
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
