<aside class="w-full md:w-64 md:h-screen md:sticky md:top-0 bg-[#F0EEE9] border-r border-[#E2DFD7] flex flex-col justify-between shrink-0">
    <div class="flex-1 min-h-0 flex flex-col">
        <!-- Header Brand & Lonceng Notifikasi -->
        <div class="px-4 py-3.5 border-b border-[#E2DFD7] flex items-center justify-between shrink-0">
            <div>
                <span translate="no" class="notranslate font-serif-editorial text-xl font-semibold text-[#1C1917] tracking-tight">Cargo<span class="text-[#C2410C]">Trace</span></span>
                <span class="block text-[11px] text-[#78716C] uppercase tracking-widest font-medium">Hub Logistik</span>
            </div>
            <button onclick="window.toggleNotificationsPanel()" class="relative px-2.5 py-1.5 rounded-lg bg-[#F9F8F6] border border-[#E2DFD7] hover:bg-[#E7E4DC] text-xs font-semibold text-[#1C1917] transition" title="Notifikasi">
                Notifikasi
                <span id="notif-badge" class="hidden ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#C2410C] text-white">0</span>
            </button>
        </div>

        <!-- Panel Dropdown Notifikasi -->
        <div id="notifications-panel" class="hidden mx-3 mt-2 p-3 rounded-lg bg-[#F9F8F6] border border-[#E2DFD7] space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
            <div class="flex items-center justify-end border-b border-[#E2DFD7] pb-2">
                <button onclick="window.markAllNotificationsRead()" class="text-[11px] text-[#C2410C] hover:underline font-medium">Tandai semua dibaca</button>
            </div>
            <div id="notifications-list" class="space-y-2 text-xs text-[#57534E]">
                <p class="text-center py-2">Memuat notifikasi...</p>
            </div>
        </div>

        <!-- Profil Role Pengguna -->
        <div class="p-2.5 mx-3 my-2.5 rounded-xl bg-[#F9F8F6] border border-[#E2DFD7] space-y-2 shrink-0">
            <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-[#C2410C]/10 text-[#C2410C] flex items-center justify-center shrink-0">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                </div>
                <div class="min-w-0">
                    <p id="user-name" class="text-xs font-semibold text-[#1C1917] truncate leading-tight">Administrator</p>
                    <span id="user-role-badge" class="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#C2410C] leading-tight">
                        admin
                    </span>
                </div>
            </div>
            <button onclick="window.openNewShipmentModal()" class="w-full py-1 px-2.5 rounded-lg bg-[#C2410C]/10 hover:bg-[#C2410C] text-[#C2410C] hover:text-white text-[11px] font-semibold transition flex items-center justify-center gap-1.5">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                Buat Order Kargo
            </button>
        </div>

        <!-- Menu Navigasi -->
        <nav class="px-3 pb-2 space-y-1 flex-1 overflow-y-auto custom-scrollbar">
            <span class="px-3 text-[10px] uppercase tracking-wider text-[#78716C] font-bold block mb-1">Menu Utama</span>
            <button onclick="window.navigateTo('dashboard-view')" id="nav-dashboard" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                <span>Dasbor Analitik</span>
            </button>
            <button onclick="window.navigateTo('shipments-view')" id="nav-shipments" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                <span>Direktori Kargo</span>
                <span id="sidebar-active-shipments" class="hidden ml-auto px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E7E4DC] text-[#1C1917]">0</span>
            </button>
            <button onclick="window.navigateTo('map-view')" id="nav-map" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <span>Peta GIS Maritim</span>
            </button>
            <button onclick="window.navigateTo('exceptions-view')" id="nav-exceptions" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                <span>Eskalasi Kendala</span>
            </button>
            <button onclick="window.navigateTo('news-view')" id="nav-news" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/></svg>
                <span>Berita Pasar Global</span>
            </button>

            <!-- Referensi Logistik (Semua Role - Read Only untuk Customer/Operator) -->
            <div class="pt-2.5 mt-2.5 border-t border-[#E2DFD7] space-y-1">
                <span class="px-3 text-[10px] uppercase tracking-wider text-[#78716C] font-bold block mb-1">Referensi Logistik</span>
                <button onclick="window.navigateTo('carriers-view')" id="nav-carriers" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 17h18M5 17l-1.5-5h17L19 17M7 12V7a1 1 0 011-1h8a1 1 0 011 1v5"/></svg>
                    <span>Armada Carrier</span>
                </button>
                <button onclick="window.navigateTo('locations-view')" id="nav-locations" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    <span>Pelabuhan &amp; Cuaca</span>
                </button>
            </div>

            <!-- Navigasi Khusus Administrator -->
            <div id="admin-nav-group" class="pt-2.5 mt-2.5 border-t border-[#E2DFD7] space-y-1">
                <span class="px-3 text-[10px] uppercase tracking-wider text-[#C2410C] font-bold block mb-1">Administrasi</span>
                <button onclick="window.navigateTo('users-view')" id="nav-users" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                    <span>Kelola Pengguna</span>
                </button>
                <button onclick="window.navigateTo('audit-view')" id="nav-audit" class="nav-item w-full flex items-center gap-2.5 px-3 py-[7px] text-xs font-semibold rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E4DC] transition text-left">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                    <span>Jejak Audit Sistem</span>
                </button>
            </div>
        </nav>
    </div>

    <!-- Tombol Bahasa, Mode Malam & Keluar (Logout) -->
    <div class="p-3 border-t border-[#E2DFD7] space-y-2 shrink-0">
        <div class="grid grid-cols-[1.35fr_1fr] gap-1.5">
            <select onchange="window.setAppLanguage(this.value)" aria-label="Pilih Bahasa" translate="no" class="ct-lang-select notranslate w-full py-1.5 px-2 text-[11px] font-semibold rounded-lg transition cursor-pointer focus:outline-none truncate">
                <option value="id">🌐 Bahasa Indonesia</option>
            </select>
            <button type="button" onclick="window.toggleTheme()" class="w-full py-1.5 px-2 text-[11px] font-semibold bg-[#F9F8F6] border border-[#E2DFD7] hover:bg-[#E7E4DC] text-[#1C1917] rounded-lg transition flex items-center justify-center gap-1.5 truncate">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
                <span class="theme-toggle-label truncate">Mode Malam</span>
            </button>
        </div>
        <button onclick="window.handleLogout()" class="w-full py-2 text-xs font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white rounded-lg transition">
            Keluar Sesi
        </button>
    </div>
</aside>
