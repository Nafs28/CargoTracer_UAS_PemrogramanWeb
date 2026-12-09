/**
 * CargoTrace — Executive Dashboard & Chart.js Analytics (Warm Alabaster & Terracotta)
 */

function animateNumber(elId, target, suffix = '') {
    const el = document.getElementById(elId);
    if (!el) return;
    const end = Number(target) || 0;
    const duration = 450;
    const startTime = performance.now();
    const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(end * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

window.quickTrackFromDashboard = async function (e) {
    e.preventDefault();
    const input = document.getElementById('dashboard-quick-track');
    const query = (input?.value || '').trim();
    if (!query) {
        window.toast('Masukkan nomor kargo terlebih dahulu.', 'warning');
        return;
    }
    try {
        const res = await window.api(`/api/shipments?search=${encodeURIComponent(query)}&per_page=1`);
        const match = (res.data || [])[0];
        if (match) {
            window.openShipmentDetail(match.id);
        } else {
            window.toast(`Kargo "${query}" tidak ditemukan.`, 'error');
        }
    } catch (err) {
        window.toast(err.message, 'error');
    }
};

function renderActiveShipmentsCards(shipments) {
    const container = document.getElementById('active-shipments-cards');
    if (!container) return;

    if (!shipments.length) {
        container.innerHTML = `
            <div class="p-6 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7] text-xs text-[#78716C] md:col-span-2 xl:col-span-4 text-center">
                Belum ada pengiriman kargo. Klik <strong>+ Buat Order Kargo</strong> untuk membuat pengiriman baru.
            </div>`;
        return;
    }

    const progressMap = {
        CREATED: { pct: 15, bar: '#78716C' },
        BOOKED: { pct: 35, bar: '#78716C' },
        PICKED_UP: { pct: 55, bar: '#D97706' },
        IN_TRANSIT: { pct: 80, bar: '#C2410C' },
        DELIVERED: { pct: 100, bar: '#15803D' },
        CANCELLED: { pct: 100, bar: '#991B1B' },
    };

    container.innerHTML = shipments.map((s) => {
        const prog = progressMap[s.current_status] || { pct: 20, bar: '#78716C' };
        const etaRaw = s.estimated_arrival || s.expected_arrival;
        const etaText = etaRaw ? new Date(etaRaw).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
        const originCode = s.origin?.code || '?';
        const destCode = s.destination?.code || '?';
        const delayPill = s.is_delayed
            ? `<span class="text-[11px] font-semibold text-[#C2410C] whitespace-nowrap shrink-0">Terlambat ${Math.round(parseFloat(s.delay_hours) || 0)}j</span>`
            : '<span class="text-[11px] font-semibold text-[#166534] whitespace-nowrap shrink-0">Tepat Waktu</span>';

        return `
            <div onclick="window.openShipmentDetail(${s.id})" class="cursor-pointer p-4 rounded-xl bg-[#F0EEE9] border border-[#E2DFD7] hover:-translate-y-0.5 transition space-y-3 flex flex-col justify-between">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span translate="no" class="notranslate font-mono text-xs font-bold text-[#C2410C] truncate">${s.shipment_number}</span>
                    ${window.statusBadge(s.current_status)}
                </div>
                <div>
                    <div translate="no" class="notranslate text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                        <span>${originCode}</span>
                        <span class="text-[#C2410C]">&rarr;</span>
                        <span>${destCode}</span>
                    </div>
                    <p translate="no" class="notranslate text-[11px] text-[#78716C] truncate">${s.carrier ? s.carrier.name : '-'}</p>
                </div>
                <div class="w-full h-1.5 rounded-full bg-[#E2DFD7] overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-500" style="width: ${prog.pct}%; background-color: ${prog.bar};"></div>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1.5 border-t border-[#E2DFD7]/70 text-[11px]">
                    <span class="text-[#57534E] whitespace-nowrap"><span translate="no" class="notranslate">ETA</span>: <strong class="text-[#1C1917]">${etaText}</strong></span>
                    ${delayPill}
                </div>
            </div>
        `;
    }).join('');
}

window.loadDashboardData = async function () {
    try {
        const [summaryRes, statusRes, carrierRes, trendRes, shipmentsRes] = await Promise.all([
            window.api('/api/dashboard'),
            window.api('/api/dashboard/shipments-by-status'),
            window.api('/api/dashboard/shipments-by-carrier'),
            window.api('/api/dashboard/delay-trend'),
            window.api('/api/shipments?per_page=4&sort_by=created_at&sort_dir=desc'),
        ]);

        renderActiveShipmentsCards(shipmentsRes.data || []);

        const stats = summaryRes.data.stats;
        const statusLabelsRaw = statusRes.data.labels || [];
        const statusDataRaw = statusRes.data.data || [];

        const inactiveCount = statusLabelsRaw.reduce((sum, lbl, i) => {
            return (lbl === 'DELIVERED' || lbl === 'CANCELLED') ? sum + (statusDataRaw[i] || 0) : sum;
        }, 0);
        const activeShipments = Math.max(0, (stats.total_shipments || 0) - inactiveCount);

        animateNumber('kpi-total', activeShipments);
        const totalSub = document.getElementById('kpi-total-sub');
        if (totalSub) totalSub.textContent = `Dari ${stats.total_shipments} total kargo`;
        const sidebarBadge = document.getElementById('sidebar-active-shipments');
        if (sidebarBadge) {
            sidebarBadge.textContent = String(activeShipments);
            sidebarBadge.classList.toggle('hidden', activeShipments <= 0);
        }

        animateNumber('kpi-intransit', stats.in_transit);
        animateNumber('kpi-ontime', stats.on_time_ratio, '%');
        document.getElementById('kpi-delayed-sub').textContent = `${stats.delayed} kargo terlambat (${stats.delayed_ratio}%)`;

        const carrierLabels = carrierRes.data.labels || [];
        const carrierCounts = carrierRes.data.data || [];
        const maxCarrierVal = carrierCounts.length ? Math.max(...carrierCounts) : 0;
        const topCarrierIdx = carrierCounts.indexOf(maxCarrierVal);
        const topCarrierName = topCarrierIdx >= 0 ? carrierLabels[topCarrierIdx] : '-';
        const topCarrierEl = document.getElementById('kpi-top-carrier');
        const topCarrierSubEl = document.getElementById('kpi-top-carrier-sub');
        if (topCarrierEl) {
            topCarrierEl.textContent = topCarrierName;
            topCarrierEl.title = topCarrierName;
        }
        if (topCarrierSubEl) {
            topCarrierSubEl.textContent = maxCarrierVal > 0 ? `${maxCarrierVal} kargo ditangani` : 'Belum ada muatan';
        }

        // 1. Donut Chart Status Kargo (Bahasa Indonesia, sembunyikan nilai 0, total di tengah)
        const statusIndoMap = {
            CREATED: { label: 'Order Baru', color: '#A8A29E' },
            BOOKED: { label: 'Terjadwal', color: '#78716C' },
            PICKED_UP: { label: 'Diambil Kurir', color: '#D97706' },
            IN_TRANSIT: { label: 'Dalam Perjalanan', color: '#C2410C' },
            DELIVERED: { label: 'Sudah Diterima', color: '#15803D' },
            CANCELLED: { label: 'Dibatalkan', color: '#991B1B' },
        };
        const totalStatusCount = statusDataRaw.reduce((a, b) => a + b, 0);
        const filteredStatus = statusLabelsRaw
            .map((code, i) => ({ code, count: statusDataRaw[i] || 0 }))
            .filter((item) => item.count > 0);

        const donutLabels = filteredStatus.map((item) => statusIndoMap[item.code]?.label || item.code);
        const donutData = filteredStatus.map((item) => item.count);
        const donutColors = filteredStatus.map((item) => statusIndoMap[item.code]?.color || '#A8A29E');

        const isDark = document.documentElement.classList.contains('dark');
        const chartText = isDark ? '#F5F2EB' : '#1C1917';
        const chartMuted = isDark ? '#A8A29E' : '#78716C';
        const chartGrid = isDark ? '#322E29' : '#E2DFD7';

        const centerTextPlugin = {
            id: 'donutCenterText',
            afterDraw(chart) {
                const meta = chart.getDatasetMeta(0);
                if (!meta?.data?.length) return;
                const { x, y } = meta.data[0];
                const { ctx } = chart;
                ctx.save();
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = chartText;
                ctx.font = '600 26px "Newsreader", Georgia, serif';
                ctx.fillText(String(totalStatusCount), x, y - 7);
                ctx.fillStyle = chartMuted;
                ctx.font = '500 10px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('Total Kargo', x, y + 13);
                ctx.restore();
            },
        };

        window.renderChart('chart-status', 'doughnut', {
            labels: donutLabels,
            datasets: [{
                data: donutData,
                backgroundColor: donutColors,
                borderColor: isDark ? '#221F1C' : '#EFECE6',
                borderWidth: 2,
            }],
        }, {
            cutout: '66%',
            plugins: {
                legend: { display: false },
            },
        }, [centerTextPlugin]);

        const legendContainer = document.getElementById('chart-status-legend');
        if (legendContainer) {
            legendContainer.innerHTML = filteredStatus.map((item) => {
                const meta = statusIndoMap[item.code] || { label: item.code, color: '#A8A29E' };
                const pct = totalStatusCount > 0 ? Math.round((item.count / totalStatusCount) * 100) : 0;
                return `
                    <div class="flex items-center justify-between py-0.5">
                        <span class="inline-flex items-center gap-2 text-[#44403C] font-medium">
                            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${meta.color};"></span>
                            ${meta.label}
                        </span>
                        <span class="font-mono text-[11px] font-semibold text-[#1C1917]">${item.count} <span class="text-[#78716C] font-normal">(${pct}%)</span></span>
                    </div>
                `;
            }).join('');
        }

        // 2. Bar Chart Horizontal Volume Armada (tanpa desimal, Terracotta pekat hanya di tertinggi)
        const carrierColors = carrierCounts.map((val) => (val === maxCarrierVal && maxCarrierVal > 0 ? '#C2410C' : '#C8C2B6'));
        const shortCarrierLabels = carrierLabels.map((name) => name.replace('Mediterranean Shipping Company (MSC)', 'MSC Shipping'));

        window.renderChart('chart-carrier', 'bar', {
            labels: shortCarrierLabels,
            datasets: [{
                label: 'Total Kargo',
                data: carrierCounts,
                backgroundColor: carrierColors,
                borderRadius: 5,
                barThickness: 18,
            }],
        }, {
            indexAxis: 'y',
            plugins: {
                legend: { display: false },
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { stepSize: 1, precision: 0, color: chartMuted, font: { size: 10 } },
                    grid: { color: chartGrid },
                },
                y: {
                    ticks: { crossAlign: 'far', color: chartText, font: { size: 11, weight: '500' } },
                    grid: { display: false },
                },
            },
        });

        // 3. Stacked Bar Chart Tren 14 Hari + Badge On-Time
        const onTimeTrend = trendRes.data.on_time || [];
        const delayedTrend = trendRes.data.delayed || [];
        const sumOnTime = onTimeTrend.reduce((a, b) => a + b, 0);
        const sumDelayed = delayedTrend.reduce((a, b) => a + b, 0);
        const totalTrend = sumOnTime + sumDelayed;
        const trendPct = totalTrend > 0 ? Math.round((sumOnTime / totalTrend) * 100) : 100;
        const trendBadge = document.getElementById('trend-ontime-badge');
        if (trendBadge) {
            trendBadge.textContent = `${trendPct}% On-Time`;
            trendBadge.className = trendPct >= 80
                ? 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]'
                : 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFEDD5] text-[#C2410C] border border-[#FDBA74]';
        }

        window.renderChart('chart-trend', 'bar', {
            labels: trendRes.data.labels || [],
            datasets: [
                { label: 'Tepat Waktu', data: onTimeTrend, backgroundColor: '#15803D', borderRadius: 3 },
                { label: 'Terlambat', data: delayedTrend, backgroundColor: '#C2410C', borderRadius: 3 },
            ],
        }, {
            plugins: {
                legend: { position: 'top', labels: { color: chartMuted, font: { size: 11 }, boxWidth: 10 } },
            },
            scales: {
                x: {
                    stacked: true,
                    ticks: {
                        color: chartMuted,
                        font: { size: 10 },
                        maxRotation: 0,
                        minRotation: 0,
                        autoSkip: true,
                        maxTicksLimit: 6,
                    },
                    grid: { display: false },
                },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    ticks: { stepSize: 1, precision: 0, color: chartMuted, font: { size: 10 } },
                    grid: { color: chartGrid },
                },
            },
        });

        const tbody = document.getElementById('recent-activity-tbody');
        const activities = summaryRes.data.recent_activity || [];

        if (!activities.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="py-6 text-center text-[#78716C]">Belum ada aktivitas pelacakan.</td></tr>';
            return;
        }

        tbody.innerHTML = activities.map((evt) => {
            const lat = evt.latitude ?? evt.location?.latitude;
            const lng = evt.longitude ?? evt.location?.longitude;
            const coordsText = (lat !== null && lat !== undefined && lng !== null && lng !== undefined)
                ? `${parseFloat(lat).toFixed(4)}, ${parseFloat(lng).toFixed(4)}`
                : 'Koordinat tidak tersedia';
            const locName = evt.location ? evt.location.name : 'Koridor Maritim';

            return `
            <tr ${evt.shipment_id ? `onclick="window.openShipmentDetail(${evt.shipment_id})"` : ''} class="${evt.shipment_id ? 'cursor-pointer ' : ''}hover:bg-[#E7E4DC]/50 transition">
                <td class="py-3.5 px-4 text-[#57534E] font-mono whitespace-nowrap align-middle">${new Date(evt.event_time).toLocaleString('id-ID')}</td>
                <td class="py-3.5 px-4 font-mono font-semibold text-[#C2410C] whitespace-nowrap align-middle">${evt.shipment ? evt.shipment.shipment_number : '-'}</td>
                <td class="py-3.5 px-4 whitespace-nowrap align-middle">${window.statusBadge(evt.status_type)}</td>
                <td class="py-3.5 px-4 whitespace-nowrap align-middle">
                    <div class="font-medium text-[#1C1917]">${locName}</div>
                    <div class="text-[11px] font-mono text-[#78716C]">${coordsText}</div>
                </td>
                <td class="py-3.5 px-4 text-[#57534E] align-middle min-w-[220px]">${window.translateTrackingDesc(evt.description)}</td>
                <td class="py-3.5 px-4 text-[#57534E] whitespace-nowrap align-middle">${evt.creator ? evt.creator.name : '-'}</td>
            </tr>`;
        }).join('');
    } catch (err) {
        window.toast(err.message, 'error');
    }
};

window.renderChart = function (canvasId, type, data, customOptions = {}, plugins = []) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    if (window.appState.charts[canvasId]) {
        window.appState.charts[canvasId].destroy();
    }

    const baseOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: '#57534E', font: { size: 11 } } },
        },
        scales: type === 'doughnut' ? {} : {
            x: { ticks: { color: '#78716C', font: { size: 10 } }, grid: { color: '#E2DFD7' } },
            y: { ticks: { color: '#78716C', font: { size: 10 } }, grid: { color: '#E2DFD7' }, beginAtZero: true },
        },
    };

    window.appState.charts[canvasId] = new Chart(canvas, {
        type,
        data,
        options: {
            ...baseOptions,
            ...customOptions,
            plugins: { ...baseOptions.plugins, ...(customOptions.plugins || {}) },
            scales: customOptions.scales || baseOptions.scales,
        },
        plugins,
    });
};
