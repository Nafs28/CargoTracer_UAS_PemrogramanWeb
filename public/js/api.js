/**
 * CargoTrace — Core API Helper & Shared State (Warm Alabaster & Terracotta Edition)
 */

window.syncThemeLabels = function () {
    const isDark = document.documentElement.classList.contains('dark');
    const title = isDark ? 'Aktifkan Mode Siang' : 'Aktifkan Mode Malam';
    document.querySelectorAll('.theme-toggle-label').forEach((el) => {
        el.textContent = isDark ? 'Mode Siang' : 'Mode Malam';
    });
    document.querySelectorAll('.ct-theme-toggle').forEach((btn) => {
        btn.title = title;
        btn.setAttribute('aria-label', title);
    });
};

window.toggleTheme = function () {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('cargotrace_theme', isDark ? 'dark' : 'light');
    window.syncThemeLabels();
    if (typeof window.loadDashboardData === 'function' && !document.getElementById('dashboard-view')?.classList.contains('hidden')) {
        window.loadDashboardData();
    }
};

document.addEventListener('DOMContentLoaded', () => window.syncThemeLabels());

// Bersihkan sisa sesi lama di localStorage agar sesi hanya terikat per tab (sessionStorage)
localStorage.removeItem('cargotrace_token');
localStorage.removeItem('cargotrace_user');

window.appState = {
    token: sessionStorage.getItem('cargotrace_token') || null,
    user: JSON.parse(sessionStorage.getItem('cargotrace_user') || 'null'),
    activeShipmentId: null,
    carriers: [],
    locations: [],
    charts: {},
    globalMap: null,
    detailMap: null,
};

window.api = async function (endpoint, options = {}) {
    const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options.headers || {}),
    };

    if (window.appState.token) {
        headers.Authorization = `Bearer ${window.appState.token}`;
    }

    const response = await fetch(endpoint, { ...options, headers });
    const data = await response.json().catch(() => ({}));

    if (response.status === 401 && window.appState.token) {
        sessionStorage.removeItem('cargotrace_token');
        sessionStorage.removeItem('cargotrace_user');
        window.appState.token = null;
        window.appState.user = null;
        window.renderAuthenticatedState();
    }

    if (!response.ok) {
        throw new Error(data.message || `HTTP Error ${response.status}`);
    }

    return data;
};

window.toast = function (message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const colors = {
        success: 'bg-[#F0EEE9] border-[#15803D] text-[#166534]',
        error: 'bg-[#F0EEE9] border-[#C2410C] text-[#9A3412]',
        warning: 'bg-[#F0EEE9] border-[#B45309] text-[#92400E]',
        info: 'bg-[#F0EEE9] border-[#E2DFD7] text-[#1C1917]',
    };

    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-3 rounded-lg border text-xs font-semibold transition-all duration-300 ${colors[type] || colors.info}`;
    el.textContent = message;
    container.appendChild(el);

    setTimeout(() => {
        el.classList.add('opacity-0', 'translate-x-4');
        setTimeout(() => el.remove(), 300);
    }, 3500);
};

window.statusBadge = function (status) {
    const labels = {
        CREATED: 'Order Baru',
        BOOKED: 'Terjadwal',
        PICKED_UP: 'Diambil Kurir',
        IN_TRANSIT: 'Dalam Perjalanan',
        DELIVERED: 'Sudah Diterima',
        CANCELLED: 'Dibatalkan',
        PORT_ARRIVAL: 'Tiba di Pelabuhan',
        CUSTOMS_CLEARANCE: 'Bea Cukai',
    };
    const map = {
        CREATED: 'bg-[#E7E4DC] text-[#1C1917] border-[#D6D3CB]',
        BOOKED: 'bg-[#F0EEE9] text-[#1C1917] border-[#D6D3CB]',
        PICKED_UP: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
        IN_TRANSIT: 'bg-[#FFEDD5] text-[#C2410C] border-[#FDBA74]',
        DELIVERED: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]',
        CANCELLED: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
    };
    const cls = map[status] || 'bg-[#E7E4DC] text-[#1C1917] border-[#D6D3CB]';
    const text = labels[status] || status;
    return `<span title="${status}" class="inline-flex items-center justify-center text-center whitespace-nowrap min-w-[96px] px-2.5 py-1 rounded-md text-[11px] font-semibold border shrink-0 ${cls}">${text}</span>`;
};

window.severityBadge = function (severity) {
    const map = {
        LOW: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
        MEDIUM: 'bg-[#FFEDD5] text-[#C2410C] border-[#FDBA74]',
        HIGH: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
    };
    const cls = map[severity] || 'bg-[#E7E4DC] text-[#57534E] border-[#D6D3CB]';
    return `<span class="inline-flex items-center justify-center text-center whitespace-nowrap min-w-[96px] px-2.5 py-1 rounded-md text-[11px] font-bold uppercase border shrink-0 ${cls}">${severity || '-'}</span>`;
};

window.translateTrackingDesc = function (desc) {
    if (!desc) return '-';
    if (desc === 'Vessel navigating international maritime corridor under steady propulsion.') {
        return 'Kapal berlayar melalui koridor maritim internasional dengan kecepatan stabil.';
    }
    if (desc === 'Cargo cleared customs and successfully signed off at final destination.') {
        return 'Kargo telah lolos bea cukai dan diterima di tujuan akhir.';
    }
    const loadedMatch = desc.match(/^Container loaded onto vessel at (.+)\.$/);
    if (loadedMatch) {
        return `Kontainer dimuat ke kapal di ${loadedMatch[1]}.`;
    }
    return desc;
};

window.loadMasterReferences = async function () {
    try {
        const [carriersRes, locationsRes] = await Promise.all([
            window.api('/api/carriers'),
            window.api('/api/locations'),
        ]);
        window.appState.carriers = carriersRes.data || [];
        window.appState.locations = locationsRes.data || [];

        const originFilter = document.getElementById('filter-origin');
        if (originFilter) {
            originFilter.innerHTML = '<option value="">Semua Asal</option>' +
                window.appState.locations.map((l) => `<option value="${l.id}">${l.name} (${l.code})</option>`).join('');
        }
    } catch (err) {
        console.error('Failed to load master references:', err);
    }
};
