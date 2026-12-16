<!DOCTYPE html>
<html lang="id" class="h-full bg-[#F9F8F6] text-[#1C1917]">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CargoTrace — Platform Visibilitas &amp; Pelacakan Kargo</title>
    <script>if(localStorage.getItem('cargotrace_theme')==='dark')document.documentElement.classList.add('dark');</script>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Editorial Typography: Newsreader (Serif) + Plus Jakarta Sans (Sans) + JetBrains Mono -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <!-- Chart.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
    <!-- Leaflet.js (Peta GIS 2D) -->
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin=""/>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
    <!-- MapLibre GL JS v5 (Globe 3D) -->
    <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@5.1.0/dist/maplibre-gl.css" crossorigin=""/>
    <script src="https://unpkg.com/maplibre-gl@5.1.0/dist/maplibre-gl.js" crossorigin=""></script>

    <style>
        body,
        body *:not(input):not(textarea):not(select):not([contenteditable="true"]) {
            -webkit-user-select: none !important;
            -moz-user-select: none !important;
            -ms-user-select: none !important;
            user-select: none !important;
        }
        input, textarea, select, [contenteditable="true"] {
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
            user-select: text !important;
        }
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background-color: #EFECE6;
            color: #1C1917;
            font-size: 16px;
            line-height: 1.65;
        }
        .font-serif-editorial {
            font-family: 'Newsreader', Georgia, serif;
            letter-spacing: -0.02em;
        }
        code, pre, .font-mono { font-family: 'JetBrains Mono', monospace; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #EFECE6; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #D6D3CB; border-radius: 3px; }
        .leaflet-container { z-index: 10 !important; border-radius: 0.5rem; }
        @keyframes fadeSlideIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .view-animate { animation: fadeSlideIn 0.28s cubic-bezier(0.22, 1, 0.36, 1); }

        /* Neumorphism (Soft UI) — Warm Alabaster & Terracotta */
        #auth-section, main {
            background-color: #EFECE6 !important;
        }
        aside {
            background-color: #EFECE6 !important;
            border-right: none !important;
            box-shadow: 6px 0 16px #D6D1C7;
        }
        main .rounded-xl,
        #auth-section .rounded-xl,
        [id$="-modal"] > .rounded-xl,
        [id$="-modal"] .rounded-lg.bg-\[\#F0EEE9\],
        [id$="-modal"] .rounded-lg.bg-\[\#F9F8F6\],
        aside .rounded-xl,
        #notifications-dropdown {
            background-color: #EFECE6 !important;
            border: 1px solid rgba(255, 255, 255, 0.55) !important;
            box-shadow: 7px 7px 14px #D6D1C7, -7px -7px 14px #FFFFFF !important;
        }
        #auth-section .grid.grid-cols-2.rounded-lg {
            background-color: #EAE6DF !important;
            border: 1px solid rgba(255, 255, 255, 0.4) !important;
            box-shadow: inset 3px 3px 6px #D4CFC5, inset -3px -3px 6px #FFFFFF !important;
        }
        aside .nav-item:not(.bg-\[\#C2410C\]):hover {
            background-color: #EFECE6 !important;
            box-shadow: 3px 3px 6px #D6D1C7, -3px -3px 6px #FFFFFF !important;
        }
        main input:not([type="radio"]):not([type="checkbox"]),
        main select,
        main textarea,
        #auth-section input:not([type="radio"]):not([type="checkbox"]),
        [id$="-modal"] input:not([type="radio"]):not([type="checkbox"]),
        [id$="-modal"] select,
        [id$="-modal"] textarea {
            background-color: #EAE6DF !important;
            border: 1px solid rgba(255, 255, 255, 0.4) !important;
            box-shadow: inset 3px 3px 6px #D4CFC5, inset -3px -3px 6px #FFFFFF !important;
        }
        main input:focus,
        main select:focus,
        main textarea:focus,
        #auth-section input:focus,
        [id$="-modal"] input:focus,
        [id$="-modal"] select:focus,
        [id$="-modal"] textarea:focus {
            box-shadow: inset 3px 3px 6px #CFC9BE, inset -3px -3px 6px #FFFFFF, 0 0 0 2px rgba(194, 65, 12, 0.25) !important;
        }
        main button.bg-\[\#F9F8F6\],
        main button.bg-\[\#F0EEE9\],
        #auth-section button.bg-\[\#F9F8F6\],
        aside button.bg-\[\#F9F8F6\] {
            background-color: #EFECE6 !important;
            border: 1px solid rgba(255, 255, 255, 0.6) !important;
            box-shadow: 4px 4px 8px #D6D1C7, -4px -4px 8px #FFFFFF !important;
        }
        main button.bg-\[\#F9F8F6\]:active,
        main button.bg-\[\#F0EEE9\]:active,
        #auth-section button.bg-\[\#F9F8F6\]:active {
            box-shadow: inset 2px 2px 5px #D4CFC5, inset -2px -2px 5px #FFFFFF !important;
        }
        button.bg-\[\#C2410C\],
        a.bg-\[\#C2410C\] {
            box-shadow: 4px 4px 10px rgba(194, 65, 12, 0.28), -3px -3px 8px rgba(255, 255, 255, 0.85) !important;
        }
        #map-view .relative button.bg-\[\#C2410C\] {
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45) !important;
        }
        button.bg-\[\#C2410C\]:active,
        a.bg-\[\#C2410C\]:active {
            box-shadow: inset 2px 2px 5px rgba(0, 0, 0, 0.25) !important;
        }

        /* Micro-interactions & Smooth Action Animations */
        @keyframes modalPopIn {
            from { opacity: 0; transform: scale(0.95) translateY(8px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes toastSlideIn {
            from { opacity: 0; transform: translateX(24px); }
            to { opacity: 1; transform: translateX(0); }
        }
        button, a[href], select {
            transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.18s ease, background-color 0.18s ease, color 0.18s ease !important;
        }
        button:not(:disabled):hover, a[href]:hover {
            transform: translateY(-1px);
        }
        button:not(:disabled):active, a[href]:active {
            transform: scale(0.97) !important;
        }
        aside .nav-item:hover {
            transform: translateX(3px) !important;
        }
        main .rounded-xl {
            transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease;
        }
        #dashboard-view > .grid:first-of-type > .rounded-xl:hover {
            transform: translateY(-2px);
        }
        [id$="-modal"]:not(.hidden) {
            animation: fadeSlideIn 0.18s ease-out;
        }
        [id$="-modal"]:not(.hidden) > .rounded-xl {
            animation: modalPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1);
        }
        #notifications-dropdown:not(.hidden) {
            animation: fadeSlideIn 0.2s cubic-bezier(0.22, 1, 0.36, 1);
        }
        #toast-container > div {
            animation: toastSlideIn 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
        tbody tr {
            transition: background-color 0.15s ease;
        }
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }

        /* Mode Malam (Dark Mode — Warm Charcoal & Terracotta) */
        html.dark, html.dark body { background-color: #1A1816 !important; color: #F5F2EB !important; }
        html.dark #auth-section, html.dark main { background-color: #1A1816 !important; }
        html.dark aside { background-color: #1A1816 !important; box-shadow: 6px 0 16px #0E0D0C !important; }
        html.dark main .rounded-xl,
        html.dark #auth-section .rounded-xl,
        html.dark [id$="-modal"] > .rounded-xl,
        html.dark [id$="-modal"] .rounded-lg.bg-\[\#F0EEE9\],
        html.dark [id$="-modal"] .rounded-lg.bg-\[\#F9F8F6\],
        html.dark aside .rounded-xl,
        html.dark #notifications-dropdown,
        html.dark #notifications-panel {
            background-color: #221F1C !important;
            border-color: rgba(255, 255, 255, 0.07) !important;
            box-shadow: 7px 7px 14px #0E0D0C, -7px -7px 14px #282420 !important;
        }
        html.dark #auth-section .grid.grid-cols-2.rounded-lg,
        html.dark main input:not([type="radio"]):not([type="checkbox"]),
        html.dark main select,
        html.dark main textarea,
        html.dark #auth-section input:not([type="radio"]):not([type="checkbox"]),
        html.dark [id$="-modal"] input:not([type="radio"]):not([type="checkbox"]),
        html.dark [id$="-modal"] select,
        html.dark [id$="-modal"] textarea {
            background-color: #151311 !important;
            color: #F5F2EB !important;
            border-color: rgba(255, 255, 255, 0.08) !important;
            box-shadow: inset 3px 3px 6px #0D0C0B, inset -3px -3px 6px #25221E !important;
        }
        html.dark aside .nav-item:not(.bg-\[\#C2410C\]):hover {
            background-color: #221F1C !important;
            color: #F5F2EB !important;
            box-shadow: 3px 3px 6px #0E0D0C, -3px -3px 6px #282420 !important;
        }
        html.dark main button.bg-\[\#F9F8F6\],
        html.dark main button.bg-\[\#F0EEE9\],
        html.dark #auth-section button.bg-\[\#F9F8F6\],
        html.dark aside button.bg-\[\#F9F8F6\],
        html.dark aside button.bg-\[\#F0EEE9\] {
            background-color: #221F1C !important;
            color: #F5F2EB !important;
            border-color: rgba(255, 255, 255, 0.08) !important;
            box-shadow: 4px 4px 8px #0E0D0C, -4px -4px 8px #282420 !important;
        }
        html.dark button.bg-\[\#C2410C\], html.dark a.bg-\[\#C2410C\] {
            box-shadow: 4px 4px 10px rgba(0, 0, 0, 0.45) !important;
        }
        html.dark .text-\[\#1C1917\] { color: #F5F2EB !important; }
        html.dark .text-\[\#44403C\], html.dark .text-\[\#57534E\] { color: #D6D1C7 !important; }
        html.dark .text-\[\#78716C\] { color: #A8A29E !important; }
        html.dark .text-\[\#C2410C\]:not([class*="bg-[#"]) { color: #FB923C !important; }
        html.dark .text-\[\#166534\]:not([class*="bg-[#"]) { color: #4ADE80 !important; }
        html.dark .text-\[\#991B1B\]:not([class*="bg-[#"]) { color: #F87171 !important; }
        html.dark .text-\[\#92400E\]:not([class*="bg-[#"]) { color: #FBBF24 !important; }
        html.dark input::placeholder, html.dark textarea::placeholder { color: #8C857B !important; }
        html.dark .border-\[\#E2DFD7\], html.dark .divide-\[\#E2DFD7\] > :not([hidden]) ~ :not([hidden]) { border-color: #322E29 !important; }
        html.dark .bg-\[\#F9F8F6\], html.dark .bg-\[\#F9F8F6\]\/95, html.dark .bg-\[\#F0EEE9\], html.dark .bg-\[\#F0EEE9\]\/50, html.dark .bg-\[\#EFECE6\] { background-color: #221F1C !important; }
        html.dark .bg-\[\#E7E4DC\], html.dark .bg-\[\#E7E4DC\]\/60, html.dark .bg-\[\#EAE6DF\] { background-color: #2C2824 !important; }
        html.dark tr:hover { background-color: rgba(255, 255, 255, 0.03) !important; }
        html.dark .leaflet-tile-pane { filter: invert(0.9) hue-rotate(180deg) brightness(0.86) contrast(0.95); }
    </style>
</head>
<body class="h-full bg-[#EFECE6] text-[#1C1917] antialiased flex flex-col select-none">

    <!-- Notifikasi Toast -->
    <div id="toast-container" class="fixed top-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none"></div>

    <!-- 1. Halaman Autentikasi (Login / Register) -->
    @include('partials.auth')

    <!-- 2. Workspace Utama -->
    <div id="main-section" class="min-h-full flex flex-col md:flex-row flex-1 hidden">
        @include('partials.sidebar')

        <main class="flex-1 overflow-y-auto custom-scrollbar px-6 pt-4 pb-8 md:px-10 md:pt-5 md:pb-10 bg-[#F9F8F6]">
            <!-- Global Top Utility Bar (Bahasa & Mode Malam) -->
            <div class="flex items-center justify-end gap-2 mb-3">
                <div class="relative inline-flex items-center">
                    <svg class="w-3.5 h-3.5 text-[#1C1917] absolute left-2.5 pointer-events-none z-10" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/></svg>
                    <select onchange="window.setAppLanguage(this.value)" aria-label="Pilih Bahasa" translate="no" class="ct-lang-select notranslate pl-7 pr-2 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer focus:outline-none truncate">
                        <option value="id">Bahasa Indonesia</option>
                    </select>
                </div>
                <button type="button" onclick="window.toggleTheme()" class="ct-theme-toggle shrink-0" title="Aktifkan Mode Malam" aria-label="Ganti Mode Siang atau Malam">
                    <svg class="ct-icon-sun" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                    <svg class="ct-icon-moon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
                </button>
            </div>
            @include('partials.views.dashboard')
            @include('partials.views.shipments')
            @include('partials.views.map')
            @include('partials.views.exceptions')
            @include('partials.views.news')
            @include('partials.views.carriers')
            @include('partials.views.locations')
            @include('partials.views.users')
            @include('partials.views.audit')
        </main>
    </div>

    <!-- 2b. Pemblokiran Tab Ganda / Tab Baru -->
    <div id="duplicate-tab-overlay" class="hidden min-h-full flex-1 flex items-center justify-center p-6 bg-[#EFECE6]">
        <div class="max-w-md w-full rounded-xl p-8 text-center bg-[#EFECE6] border border-white/60 shadow-[7px_7px_14px_#D6D1C7,-7px_-7px_14px_#FFFFFF]">
            <div class="w-12 h-12 mx-auto mb-4 rounded-full bg-[#FEE2E2] text-[#C2410C] flex items-center justify-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
                </svg>
            </div>
            <h2 class="font-serif-editorial text-2xl font-semibold text-[#1C1917] mb-2">Sesi Sudah Aktif di Tab Lain</h2>
            <p class="text-sm text-[#57534E] mb-6 leading-relaxed">
                Halaman dan sesi CargoTrace tidak dapat dibuka atau diduplikasi di tab baru browser. Silakan gunakan tab yang sudah aktif atau tutup tab tersebut terlebih dahulu.
            </p>
            <button type="button" onclick="window.location.reload()" class="px-5 py-2.5 rounded-lg bg-[#C2410C] text-white text-xs font-semibold hover:bg-[#9A3412] transition cursor-pointer">
                Coba Muat Ulang
            </button>
        </div>
    </div>

    <!-- 3. Modals -->
    @include('partials.modals')

    <!-- 4. Modular Vanilla JS -->
    <script src="{{ asset('js/api.js') }}?v={{ filemtime(public_path('js/api.js')) }}"></script>
    <script src="{{ asset('js/dashboard.js') }}"></script>
    <script src="{{ asset('js/shipments.js') }}"></script>
    <script src="{{ asset('js/map.js') }}"></script>
    <script src="{{ asset('js/admin.js') }}"></script>
    <script src="{{ asset('js/news.js') }}"></script>
    <script src="{{ asset('js/app.js') }}?v={{ filemtime(public_path('js/app.js')) }}"></script>
    <script src="{{ asset('js/i18n.js') }}"></script>
</body>
</html>
