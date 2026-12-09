<section id="dashboard-view" class="space-y-8">
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E2DFD7]">
        <div>
            <p class="text-xs font-semibold uppercase tracking-widest text-[#C2410C]">Ringkasan Operasional</p>
            <h2 class="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">Dasbor Utama</h2>
            <p id="dashboard-subtitle" class="text-sm text-[#44403C] mt-1">Ringkasan jumlah pengiriman, ketepatan jadwal, dan kendala yang perlu ditangani.</p>
        </div>
        <div class="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
            <form onsubmit="window.quickTrackFromDashboard(event)" class="flex items-center gap-1.5">
                <input type="text" id="dashboard-quick-track" placeholder="Lacak No. Kargo (CT-...)" class="w-40 sm:w-44 bg-[#F9F8F6] border border-[#E2DFD7] rounded-lg px-3 py-2 text-xs text-[#1C1917] placeholder-[#78716C] focus:outline-none focus:border-[#C2410C]">
                <button type="submit" class="px-3 py-2 rounded-lg bg-[#F0EEE9] border border-[#E2DFD7] hover:bg-[#E7E4DC] text-xs font-semibold text-[#1C1917] whitespace-nowrap transition">
                    Lacak
                </button>
            </form>
            <button onclick="window.loadDashboardData()" class="px-3.5 py-2 rounded-lg bg-[#F0EEE9] border border-[#E2DFD7] hover:bg-[#E7E4DC] text-xs font-semibold text-[#1C1917] whitespace-nowrap transition">
                Segarkan Data
            </button>
            <button onclick="window.openNewShipmentModal()" class="px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-xs font-semibold text-white whitespace-nowrap transition">
                + Buat Order Kargo
            </button>
        </div>
    </div>

    <!-- 4 Kartu Metrik KPI -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div class="p-5 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <span class="text-xs font-semibold text-[#57534E]">Total Kargo Aktif</span>
            <p id="kpi-total" class="font-serif-editorial text-4xl font-semibold text-[#1C1917] mt-2">0</p>
            <span id="kpi-total-sub" class="text-xs text-[#78716C] mt-1 block">Dari 0 total kargo</span>
        </div>
        <div class="p-5 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <span class="text-xs font-semibold text-[#57534E]">Sedang Transit</span>
            <p id="kpi-intransit" class="font-serif-editorial text-4xl font-semibold text-[#C2410C] mt-2">0</p>
            <span class="text-xs text-[#78716C] mt-1 block">Armada dalam perjalanan</span>
        </div>
        <div class="p-5 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <span class="text-xs font-semibold text-[#57534E]">Persentase Tepat Waktu</span>
            <p id="kpi-ontime" class="font-serif-editorial text-4xl font-semibold text-[#166534] mt-2">100%</p>
            <span id="kpi-delayed-sub" class="text-xs text-[#78716C] mt-1 block">0 kargo terlambat</span>
        </div>
        <div class="p-5 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <span class="text-xs font-semibold text-[#57534E]">Armada Teraktif</span>
            <p id="kpi-top-carrier" class="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-2 truncate" title="-">-</p>
            <span id="kpi-top-carrier-sub" class="text-xs text-[#78716C] mt-1 block">0 kargo ditangani</span>
        </div>
    </div>

    <!-- Pantauan Pengiriman Terkini (Progress & ETA) -->
    <div class="space-y-3">
        <div class="flex items-center justify-between px-1">
            <div>
                <h3 class="text-sm font-semibold text-[#1C1917]">Pantauan Pengiriman &amp; Estimasi Tiba (ETA)</h3>
                <p class="text-[11px] text-[#78716C]">Klik kartu kargo untuk melihat peta rute &amp; linimasa lengkap.</p>
            </div>
            <button onclick="window.navigateTo('shipments-view')" class="text-xs font-semibold text-[#C2410C] hover:underline">
                Lihat Semua Kargo →
            </button>
        </div>
        <div id="active-shipments-cards" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div class="p-5 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7] text-xs text-[#78716C] md:col-span-2 xl:col-span-4 text-center">
                Memuat ringkasan pengiriman...
            </div>
        </div>
    </div>

    <!-- Baris Grafik Interaktif -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="p-6 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <div class="mb-4 pb-3 border-b border-[#E2DFD7] flex items-center justify-between">
                <h3 class="text-sm font-semibold text-[#1C1917]">Distribusi Status Kargo</h3>
                <span class="text-[11px] text-[#78716C]">Ringkasan status</span>
            </div>
            <div class="h-44 relative flex items-center justify-center">
                <canvas id="chart-status"></canvas>
            </div>
            <div id="chart-status-legend" class="mt-4 pt-3 border-t border-[#E2DFD7] space-y-1.5 text-xs"></div>
        </div>
        <div class="p-6 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <div class="mb-4 pb-3 border-b border-[#E2DFD7] flex items-center justify-between">
                <h3 class="text-sm font-semibold text-[#1C1917]">Volume Per Armada</h3>
                <span class="text-[11px] text-[#78716C]">Muatan</span>
            </div>
            <div class="h-64 relative flex items-center justify-center">
                <canvas id="chart-carrier"></canvas>
            </div>
        </div>
        <div class="p-6 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <div class="mb-4 pb-3 border-b border-[#E2DFD7] flex items-center justify-between">
                <h3 class="text-sm font-semibold text-[#1C1917]">Tren Pengiriman 14 Hari</h3>
                <span id="trend-ontime-badge" class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]">100% On-Time</span>
            </div>
            <div class="h-64 relative flex items-center justify-center">
                <canvas id="chart-trend"></canvas>
            </div>
        </div>
    </div>

    <!-- Aktivitas Pelacakan Terkini -->
    <div class="space-y-3">
        <div class="flex items-center justify-between px-1">
            <h3 class="text-sm font-semibold text-[#1C1917]">Milestone Pelacakan Terkini</h3>
            <span class="text-xs font-medium text-[#C2410C]">Riwayat Append-Only</span>
        </div>
        <div class="p-6 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7]">
            <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead class="text-[#57534E] border-b border-[#E2DFD7] uppercase tracking-wider text-[10px]">
                    <tr>
                        <th class="py-3 px-4">Waktu Kejadian</th>
                        <th class="py-3 px-4">Nomor Kargo</th>
                        <th class="py-3 px-4">Status / Milestone</th>
                        <th class="py-3 px-4">Lokasi / Koordinat</th>
                        <th class="py-3 px-4">Deskripsi Perjalanan</th>
                        <th class="py-3 px-4">Dicatat Oleh</th>
                    </tr>
                </thead>
                <tbody id="recent-activity-tbody" class="divide-y divide-[#E2DFD7]">
                    <tr><td colspan="6" class="py-6 text-center text-[#78716C]">Memuat data operasional...</td></tr>
                </tbody>
            </table>
            </div>
        </div>
    </div>
</section>
