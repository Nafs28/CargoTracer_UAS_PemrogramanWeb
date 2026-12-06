/**
 * CargoTrace — Interactive GIS Map & Real-Time Physical GPS Telemetry
 */

let gpsWatchId = null;
let gpsPollInterval = null;
let gpsPollingActive = true;
let lastPingSentAt = 0;
let currentMapMode = '2d';
let cachedShipments = [];
let cachedGpsDevices = [];
let globeMap = null;
let globeLoaded = false;
let globeAutoRotate = false;
let globeRotateRaf = null;
let globePulseRaf = null;
let globeRoutePaths = [];

function buildCurvedRoute(oLat, oLng, dLat, dLng, steps = 36) {
    const points = [];
    const midLat = (oLat + dLat) / 2;
    const midLng = (oLng + dLng) / 2;
    const dLatDiff = dLat - oLat;
    const dLngDiff = dLng - oLng;
    const dist = Math.hypot(dLatDiff, dLngDiff) || 1;
    const arcOffset = Math.min(dist * 0.14, 12);
    const ctrlLat = midLat + (-dLngDiff / dist) * arcOffset;
    const ctrlLng = midLng + (dLatDiff / dist) * arcOffset;

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const inv = 1 - t;
        const lat = inv * inv * oLat + 2 * inv * t * ctrlLat + t * t * dLat;
        const lng = inv * inv * oLng + 2 * inv * t * ctrlLng + t * t * dLng;
        points.push([lat, lng]);
    }
    return points;
}

function buildShipmentPopupHtml(s, pointInfo = '') {
    const delayLabel = s.is_delayed
        ? `<span style="color:#DC2626;font-weight:600;">Terlambat ${Math.round(parseFloat(s.delay_hours) || 0)} Jam</span>`
        : `<span style="color:#166534;font-weight:600;">Tepat Waktu</span>`;
    return `
        <div style="font-size:12px;min-width:190px;line-height:1.45;">
            <div style="font-family:monospace;font-weight:700;color:#C2410C;">${s.shipment_number}</div>
            ${pointInfo ? `<div style="margin-top:2px;">${pointInfo}</div>` : ''}
            <div style="color:#44403C;margin-top:2px;">${s.origin?.code || '?'} &rarr; ${s.destination?.code || '?'} • ${s.current_status}</div>
            <div style="margin-top:2px;">${delayLabel}</div>
            <button type="button" onclick="window.openShipmentDetail(${s.id})" style="margin-top:8px;width:100%;padding:5px 8px;border-radius:6px;background:#C2410C;color:#fff;font-size:11px;font-weight:600;border:none;cursor:pointer;">
                Buka Detail Kargo &rarr;
            </button>
        </div>
    `;
}

function createHdBaseLayers() {
    const streetHd = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19,
        detectRetina: true,
    });
    const satelliteHd = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19,
        detectRetina: true,
    });
    return { streetHd, satelliteHd };
}

window.loadGlobalMap = async function () {
    const container = document.getElementById('global-leaflet-map');
    if (!container) return;

    if (window.appState.globalMap) {
        window.appState.globalMap.remove();
    }
    if (gpsPollInterval) {
        clearInterval(gpsPollInterval);
        gpsPollInterval = null;
    }

    const endpointEl = document.getElementById('iot-endpoint-url');
    if (endpointEl) {
        endpointEl.textContent = `${window.location.origin}/api/gps/ingest`;
    }

    const map = L.map('global-leaflet-map', { attributionControl: false }).setView([5.0, 100.0], 3);
    window.appState.globalMap = map;
    window.appState.gpsLayer = L.layerGroup().addTo(map);

    const layers = createHdBaseLayers();
    layers.streetHd.addTo(map);
    L.control.layers({
        'Tampilan 1': layers.streetHd,
        'Tampilan 2': layers.satelliteHd,
    }, null, { position: 'topright' }).addTo(map);

    try {
        const res = await window.api('/api/shipments?per_page=50');
        const shipments = res.data || [];
        cachedShipments = shipments;

        const shipmentSelect = document.getElementById('gps-shipment-select');
        if (shipmentSelect) {
            const currentVal = shipmentSelect.value;
            shipmentSelect.innerHTML = '<option value="">Tanpa Kargo Tertentu</option>' +
                shipments.map((s) => `<option value="${s.id}">${s.shipment_number} (${s.current_status})</option>`).join('');
            if (currentVal) shipmentSelect.value = currentVal;
        }

        for (const s of shipments) {
            if (!s.origin?.latitude || !s.destination?.latitude) continue;

            const oLat = parseFloat(s.origin.latitude);
            const oLng = parseFloat(s.origin.longitude);
            const dLat = parseFloat(s.destination.latitude);
            const dLng = parseFloat(s.destination.longitude);
            const curvedLatLngs = buildCurvedRoute(oLat, oLng, dLat, dLng, 64);
            const routeColor = s.is_delayed ? '#FB7185' : '#38BDF8';

            const casing = L.polyline(curvedLatLngs, {
                color: '#0F172A',
                weight: 5.5,
                opacity: 0.45,
                lineCap: 'round',
                lineJoin: 'round',
                interactive: false,
            }).addTo(map);

            const line = L.polyline(curvedLatLngs, {
                color: routeColor,
                weight: 2.8,
                opacity: 0.98,
                lineCap: 'round',
                lineJoin: 'round',
                dashArray: s.current_status === 'DELIVERED' ? null : '8, 6',
            }).addTo(map);

            line.bindTooltip(`${s.shipment_number}: ${s.origin.code} → ${s.destination.code}`, { sticky: true });
            line.bindPopup(buildShipmentPopupHtml(s));
            line.on('mouseover', () => {
                casing.setStyle({ weight: 7.5, opacity: 0.65 });
                line.setStyle({ weight: 4.5, opacity: 1 });
            });
            line.on('mouseout', () => {
                casing.setStyle({ weight: 5.5, opacity: 0.45 });
                line.setStyle({ weight: 2.8, opacity: 0.98 });
            });

            // Ikon arah perjalanan (panah navigasi) di tengah rute
            const midA = curvedLatLngs[31];
            const midB = curvedLatLngs[33];
            const angleDeg = Math.atan2(midB[1] - midA[1], midB[0] - midA[0]) * (180 / Math.PI);
            const arrowIcon = L.divIcon({
                className: '',
                iconSize: [20, 20],
                iconAnchor: [10, 10],
                html: `<div style="width:20px;height:20px;display:flex;align-items:center;justify-content:center;transform:rotate(${angleDeg.toFixed(1)}deg);filter:drop-shadow(0 1px 2px rgba(15,23,42,0.75));">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="${routeColor}" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
                </div>`,
            });
            L.marker(midA, { icon: arrowIcon })
                .bindTooltip(`${s.shipment_number} (${s.origin.code} → ${s.destination.code})`, { direction: 'top' })
                .bindPopup(buildShipmentPopupHtml(s))
                .addTo(map);

            L.circleMarker([oLat, oLng], {
                radius: 7,
                color: '#FFFFFF',
                weight: 2.5,
                fillColor: '#2563EB',
                fillOpacity: 1,
            })
                .bindTooltip(`<b>Asal:</b> ${s.origin.name} (${s.origin.code})`, { direction: 'top' })
                .bindPopup(buildShipmentPopupHtml(s, `<b>Asal:</b> ${s.origin.name}`))
                .addTo(map);

            L.circleMarker([dLat, dLng], {
                radius: 7,
                color: '#FFFFFF',
                weight: 2.5,
                fillColor: '#10B981',
                fillOpacity: 1,
            })
                .bindTooltip(`<b>Tujuan:</b> ${s.destination.name} (${s.destination.code})`, { direction: 'top' })
                .bindPopup(buildShipmentPopupHtml(s, `<b>Tujuan:</b> ${s.destination.name}`))
                .addTo(map);
        }

        setTimeout(() => map.invalidateSize(), 200);
        await window.refreshLiveGps();

        gpsPollingActive = true;
        updateLiveBadge();
        gpsPollInterval = setInterval(() => {
            const mapSection = document.getElementById('map-view');
            if (mapSection && !mapSection.classList.contains('hidden') && gpsPollingActive) {
                window.refreshLiveGps();
            }
        }, 5000);
    } catch (err) {
        window.toast(err.message, 'error');
    }
};

function updateLiveBadge() {
    const badge = document.getElementById('gps-live-badge');
    const btn = document.getElementById('btn-toggle-gps-poll');
    if (!badge || !btn) return;

    if (gpsPollingActive) {
        badge.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-xs font-semibold';
        badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span> Live Sync (5d)';
        btn.textContent = 'Jeda Live';
    } else {
        badge.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7E4DC] border border-[#D6D3CB] text-[#57534E] text-xs font-semibold';
        badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-[#78716C]"></span> Live Dijeda';
        btn.textContent = 'Lanjutkan Live';
    }
}

window.toggleGpsPolling = function () {
    gpsPollingActive = !gpsPollingActive;
    updateLiveBadge();
    if (gpsPollingActive) {
        window.refreshLiveGps();
    }
};

window.refreshLiveGps = async function () {
    const layer = window.appState.gpsLayer;
    const tbody = document.getElementById('gps-devices-tbody');
    const countEl = document.getElementById('gps-devices-count');
    if (!layer || !tbody) return;

    try {
        const res = await window.api('/api/gps/live');
        const devices = res.data || [];
        cachedGpsDevices = devices;
        syncGlobeData();

        layer.clearLayers();
        if (countEl) countEl.textContent = `${devices.length} perangkat`;

        if (!devices.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="py-6 text-center text-[#78716C]">Belum ada sinyal GPS perangkat fisik. Aktifkan GPS perangkat di atas atau kirim data via API IoT.</td></tr>';
            return;
        }

        devices.forEach((d) => {
            if (Array.isArray(d.trail) && d.trail.length >= 2) {
                L.polyline(d.trail, { color: '#C2410C', weight: 3, opacity: 0.75 }).addTo(layer);
            }

            const marker = L.circleMarker([d.latitude, d.longitude], {
                radius: 9,
                color: '#FFFFFF',
                weight: 2.5,
                fillColor: '#C2410C',
                fillOpacity: 1,
            });

            const speedTxt = d.speed_kmh !== null ? `${d.speed_kmh} km/j` : '-';
            const accTxt = d.accuracy_m !== null ? `±${Math.round(d.accuracy_m)} m` : '-';
            const batTxt = d.battery_level !== null ? `${d.battery_level}%` : '-';

            marker.bindPopup(`
                <div class="text-xs space-y-1">
                    <div class="font-bold text-[#C2410C]">${d.device_name}</div>
                    <div class="font-mono text-[11px]">ID: ${d.device_id}</div>
                    ${d.shipment_number ? `<div><b>Kargo:</b> ${d.shipment_number}</div>` : ''}
                    <div><b>Koordinat:</b> ${d.latitude.toFixed(5)}, ${d.longitude.toFixed(5)}</div>
                    <div><b>Kecepatan:</b> ${speedTxt} | <b>Akurasi:</b> ${accTxt}</div>
                    <div><b>Baterai:</b> ${batTxt}</div>
                    <div class="text-[10px] text-gray-500">${new Date(d.recorded_at).toLocaleString('id-ID')}</div>
                </div>
            `);
            marker.addTo(layer);
        });

        tbody.innerHTML = devices.map((d) => `
            <tr class="hover:bg-[#E7E4DC]/50 transition">
                <td class="py-3 px-4">
                    <div class="font-semibold text-[#1C1917]">${d.device_name}</div>
                    <div class="text-[11px] font-mono text-[#78716C]">${d.device_id}</div>
                </td>
                <td class="py-3 px-4 font-mono text-[#C2410C] font-semibold">
                    ${d.shipment_number || '<span class="text-[#78716C] font-normal">-</span>'}
                </td>
                <td class="py-3 px-4 font-mono text-[#1C1917]">${d.latitude.toFixed(5)}, ${d.longitude.toFixed(5)}</td>
                <td class="py-3 px-4 text-[#57534E]">
                    ${d.speed_kmh !== null ? `${d.speed_kmh} km/j` : '0 km/j'}
                    <span class="text-[11px] text-[#78716C]">(${d.accuracy_m !== null ? `±${Math.round(d.accuracy_m)}m` : '-'})</span>
                </td>
                <td class="py-3 px-4 text-[#57534E] font-mono">${new Date(d.recorded_at).toLocaleTimeString('id-ID')}</td>
                <td class="py-3 px-4 text-right">
                    <button onclick="window.focusGpsDevice(${d.latitude}, ${d.longitude})" class="px-3 py-1 rounded-lg bg-[#F9F8F6] border border-[#E2DFD7] hover:bg-[#C2410C] hover:text-white text-xs font-semibold transition">
                        Fokus Peta
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('GPS live refresh error:', err);
    }
};

window.focusGpsDevice = function (lat, lng) {
    if (currentMapMode === '3d' && globeMap) {
        globeMap.flyTo({ center: [lng, lat], zoom: 11, duration: 1000 });
        return;
    }
    if (window.appState.globalMap) {
        window.appState.globalMap.flyTo([lat, lng], 14, { duration: 0.8 });
    }
};

window.switchMapMode = function (mode) {
    currentMapMode = mode;
    const map2dEl = document.getElementById('global-leaflet-map');
    const map3dEl = document.getElementById('global-globe-map');
    const btn2d = document.getElementById('btn-map-mode-2d');
    const btn3d = document.getElementById('btn-map-mode-3d');
    if (!map2dEl || !map3dEl) return;

    const is3d = mode === '3d';
    map2dEl.classList.toggle('hidden', is3d);
    map3dEl.classList.toggle('hidden', !is3d);
    document.getElementById('globe-space-bg')?.classList.toggle('hidden', !is3d);
    document.getElementById('globe-style-switcher')?.classList.toggle('hidden', !is3d);
    document.getElementById('btn-globe-autorotate')?.classList.toggle('hidden', !is3d);

    const legendEl = document.getElementById('map-legend-box');
    if (legendEl) {
        legendEl.className = is3d
            ? 'hidden sm:flex items-center gap-3 absolute bottom-4 right-4 z-[1000] px-3 py-1.5 rounded-lg bg-[#1E293B]/90 backdrop-blur-sm border border-[#334155] text-[11px] font-medium text-[#F1F5F9] shadow-sm pointer-events-none'
            : 'hidden sm:flex items-center gap-3 absolute bottom-4 right-4 z-[1000] px-3 py-1.5 rounded-lg bg-[#F9F8F6]/90 backdrop-blur-sm border border-[#D6D3CB] text-[11px] font-medium text-[#1C1917] shadow-sm pointer-events-none';
    }

    if (btn2d && btn3d) {
        btn2d.className = !is3d
            ? 'px-3 py-1 rounded-md bg-[#C2410C] text-white text-xs font-semibold transition'
            : 'px-3 py-1 rounded-md text-[#57534E] hover:text-[#1C1917] text-xs font-semibold transition';
        btn3d.className = is3d
            ? 'px-3 py-1 rounded-md bg-[#C2410C] text-white text-xs font-semibold transition'
            : 'px-3 py-1 rounded-md text-[#57534E] hover:text-[#1C1917] text-xs font-semibold transition';
    }

    if (is3d) {
        initGlobeMap();
        startGlobeRoutePulses();
    } else {
        if (globePulseRaf) {
            cancelAnimationFrame(globePulseRaf);
            globePulseRaf = null;
        }
        if (window.appState.globalMap) {
            setTimeout(() => window.appState.globalMap.invalidateSize(), 150);
        }
    }
};

function initGlobeMap() {
    if (typeof maplibregl === 'undefined') {
        window.toast('Library Globe 3D sedang dimuat, coba sesaat lagi.', 'info');
        return;
    }

    if (globeMap) {
        setTimeout(() => globeMap.resize(), 100);
        syncGlobeData();
        return;
    }

    globeMap = new maplibregl.Map({
        container: 'global-globe-map',
        center: [105, 5],
        zoom: 1.8,
        pixelRatio: Math.max(window.devicePixelRatio || 1, 2),
        attributionControl: false,
        style: {
            version: 8,
            projection: { type: 'globe' },
            sources: {
                'esri-street': {
                    type: 'raster',
                    tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'],
                    tileSize: 128,
                    maxzoom: 19,
                    attribution: 'Tiles &copy; Esri',
                },
                'esri-satellite': {
                    type: 'raster',
                    tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
                    tileSize: 128,
                    maxzoom: 19,
                    attribution: 'Tiles &copy; Esri',
                },
                'esri-labels': {
                    type: 'raster',
                    tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
                    tileSize: 128,
                    maxzoom: 19,
                },
            },
            layers: [
                {
                    id: 'esri-satellite-layer',
                    type: 'raster',
                    source: 'esri-satellite',
                    layout: { visibility: 'visible' },
                },
                {
                    id: 'esri-street-layer',
                    type: 'raster',
                    source: 'esri-street',
                    layout: { visibility: 'none' },
                },
                {
                    id: 'esri-labels-layer',
                    type: 'raster',
                    source: 'esri-labels',
                    layout: { visibility: 'visible' },
                },
            ],
        },
    });

    globeMap.addControl(new maplibregl.NavigationControl(), 'top-left');

    globeMap.on('load', () => {
        globeLoaded = true;

        const registerArrowIcon = (name, fillColor) => {
            const size = 40;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.beginPath();
            ctx.moveTo(20, 4);
            ctx.lineTo(34, 34);
            ctx.lineTo(20, 27);
            ctx.lineTo(6, 34);
            ctx.closePath();
            ctx.fillStyle = fillColor;
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineJoin = 'round';
            ctx.stroke();
            globeMap.addImage(name, ctx.getImageData(0, 0, size, size), { pixelRatio: 2 });
        };

        registerArrowIcon('route-arrow-ontime', '#38BDF8');
        registerArrowIcon('route-arrow-delayed', '#FB7185');

        globeMap.addSource('shipment-routes', { type: 'geojson', data: emptyFc() });
        globeMap.addSource('shipment-arrows', { type: 'geojson', data: emptyFc() });
        globeMap.addSource('shipment-ports', { type: 'geojson', data: emptyFc() });
        globeMap.addSource('shipment-pulses', { type: 'geojson', data: emptyFc() });
        globeMap.addSource('gps-trails', { type: 'geojson', data: emptyFc() });
        globeMap.addSource('gps-devices', { type: 'geojson', data: emptyFc() });

        globeMap.addLayer({
            id: 'shipment-routes-casing',
            type: 'line',
            source: 'shipment-routes',
            layout: {
                'line-cap': 'round',
                'line-join': 'round',
            },
            paint: {
                'line-color': '#0F172A',
                'line-width': 5.5,
                'line-opacity': 0.65,
            },
        });

        globeMap.addLayer({
            id: 'shipment-routes-layer',
            type: 'line',
            source: 'shipment-routes',
            layout: {
                'line-cap': 'round',
                'line-join': 'round',
            },
            paint: {
                'line-color': ['get', 'color'],
                'line-width': 2.8,
                'line-dasharray': [3, 2],
                'line-opacity': 0.98,
            },
        });

        globeMap.addLayer({
            id: 'shipment-arrows-layer',
            type: 'symbol',
            source: 'shipment-arrows',
            layout: {
                'icon-image': ['get', 'icon'],
                'icon-size': 0.9,
                'icon-rotate': ['get', 'bearing'],
                'icon-rotation-alignment': 'map',
                'icon-allow-overlap': true,
                'icon-ignore-placement': true,
            },
        });

        globeMap.addLayer({
            id: 'shipment-ports-layer',
            type: 'circle',
            source: 'shipment-ports',
            paint: {
                'circle-radius': 6,
                'circle-color': ['get', 'color'],
                'circle-stroke-width': 2,
                'circle-stroke-color': '#FFFFFF',
            },
        });

        globeMap.addLayer({
            id: 'shipment-pulses-layer',
            type: 'circle',
            source: 'shipment-pulses',
            paint: {
                'circle-radius': 4.5,
                'circle-color': '#FFFFFF',
                'circle-stroke-width': 2,
                'circle-stroke-color': ['get', 'color'],
            },
        });

        globeMap.addLayer({
            id: 'gps-trails-layer',
            type: 'line',
            source: 'gps-trails',
            paint: {
                'line-color': '#C2410C',
                'line-width': 3,
            },
        });

        globeMap.addLayer({
            id: 'gps-devices-halo',
            type: 'circle',
            source: 'gps-devices',
            paint: {
                'circle-radius': 15,
                'circle-color': '#C2410C',
                'circle-opacity': 0.28,
            },
        });

        globeMap.addLayer({
            id: 'gps-devices-layer',
            type: 'circle',
            source: 'gps-devices',
            paint: {
                'circle-radius': 8.5,
                'circle-color': '#C2410C',
                'circle-stroke-width': 2.5,
                'circle-stroke-color': '#FFFFFF',
            },
        });

        const showShipmentPopupOnGlobe = (e) => {
            const f = e.features?.[0];
            if (!f) return;
            const s = cachedShipments.find((item) => item.id === Number(f.properties.shipment_id));
            if (!s) return;
            const lngLat = e.lngLat || f.geometry.coordinates;
            new maplibregl.Popup()
                .setLngLat(lngLat)
                .setHTML(buildShipmentPopupHtml(s, f.properties.label || ''))
                .addTo(globeMap);
        };

        globeMap.on('click', 'shipment-ports-layer', showShipmentPopupOnGlobe);
        globeMap.on('click', 'shipment-routes-layer', showShipmentPopupOnGlobe);
        globeMap.on('click', 'shipment-arrows-layer', showShipmentPopupOnGlobe);
        ['shipment-ports-layer', 'shipment-routes-layer', 'shipment-arrows-layer'].forEach((layerId) => {
            globeMap.on('mouseenter', layerId, () => {
                globeMap.getCanvas().style.cursor = 'pointer';
            });
            globeMap.on('mouseleave', layerId, () => {
                globeMap.getCanvas().style.cursor = '';
            });
        });

        globeMap.on('dragstart', () => {
            if (globeAutoRotate) window.toggleGlobeAutoRotate(false);
        });

        globeMap.on('click', 'gps-devices-layer', (e) => {
            const f = e.features?.[0];
            if (!f) return;
            const p = f.properties;
            new maplibregl.Popup()
                .setLngLat(f.geometry.coordinates)
                .setHTML(`
                    <div style="font-size:12px;">
                        <div style="font-weight:700;color:#C2410C;">${p.device_name}</div>
                        <div style="font-family:monospace;font-size:11px;">ID: ${p.device_id}</div>
                        ${p.shipment_number ? `<div><b>Kargo:</b> ${p.shipment_number}</div>` : ''}
                        <div><b>Koordinat:</b> ${Number(p.latitude).toFixed(5)}, ${Number(p.longitude).toFixed(5)}</div>
                        <div><b>Kecepatan:</b> ${p.speed_kmh ?? 0} km/j</div>
                    </div>
                `)
                .addTo(globeMap);
        });

        globeMap.on('mouseenter', 'gps-devices-layer', () => {
            globeMap.getCanvas().style.cursor = 'pointer';
        });
        globeMap.on('mouseleave', 'gps-devices-layer', () => {
            globeMap.getCanvas().style.cursor = '';
        });

        syncGlobeData();
    });
}

window.resetMapView = function () {
    if (currentMapMode === '3d' && globeMap) {
        globeMap.flyTo({ center: [105, 5], zoom: 1.8, pitch: 0, bearing: 0, duration: 900 });
        return;
    }
    if (window.appState.globalMap) {
        window.appState.globalMap.flyTo([5.0, 100.0], 3, { duration: 0.8 });
    }
};

window.toggleGlobeAutoRotate = function (forceState) {
    globeAutoRotate = typeof forceState === 'boolean' ? forceState : !globeAutoRotate;
    const btn = document.getElementById('btn-globe-autorotate');
    if (btn) {
        btn.textContent = globeAutoRotate ? 'Putar Bumi: Aktif' : 'Putar Bumi: Mati';
        btn.className = globeAutoRotate
            ? 'px-2.5 py-1.5 rounded-lg bg-[#C2410C] border border-[#C2410C] text-xs font-semibold text-white shadow-sm transition'
            : 'px-2.5 py-1.5 rounded-lg bg-[#1E293B]/90 backdrop-blur-sm border border-[#334155] hover:bg-[#334155] text-xs font-semibold text-[#F1F5F9] shadow-sm transition';
    }

    if (globeRotateRaf) {
        cancelAnimationFrame(globeRotateRaf);
        globeRotateRaf = null;
    }

    if (globeAutoRotate && globeMap) {
        const spin = () => {
            if (!globeAutoRotate || !globeMap || currentMapMode !== '3d') return;
            const c = globeMap.getCenter();
            globeMap.setCenter([c.lng + 0.12, c.lat]);
            globeRotateRaf = requestAnimationFrame(spin);
        };
        globeRotateRaf = requestAnimationFrame(spin);
    }
};

window.switchGlobeStyle = function (style) {
    const layers = {
        street: 'esri-street-layer',
        satellite: 'esri-satellite-layer',
    };

    const radio = document.querySelector(`input[name="globe-style"][value="${style}"]`);
    if (radio) radio.checked = true;

    Object.entries(layers).forEach(([key, layerId]) => {
        if (globeMap && globeLoaded) {
            globeMap.setLayoutProperty(layerId, 'visibility', key === style ? 'visible' : 'none');
        }
    });
};

function emptyFc() {
    return { type: 'FeatureCollection', features: [] };
}

function syncGlobeData() {
    if (!globeMap || !globeLoaded) return;

    const routeFeatures = [];
    const arrowFeatures = [];
    const portFeatures = [];
    globeRoutePaths = [];
    cachedShipments.forEach((s, idx) => {
        if (!s.origin?.latitude || !s.destination?.latitude) return;
        const oLat = parseFloat(s.origin.latitude);
        const oLng = parseFloat(s.origin.longitude);
        const dLat = parseFloat(s.destination.latitude);
        const dLng = parseFloat(s.destination.longitude);
        const curvedLngLats = buildCurvedRoute(oLat, oLng, dLat, dLng, 64).map(([lat, lng]) => [lng, lat]);
        const routeColor = s.is_delayed ? '#FB7185' : '#38BDF8';

        routeFeatures.push({
            type: 'Feature',
            properties: {
                shipment_id: s.id,
                color: routeColor,
                label: `<b>Rute:</b> ${s.origin.name} &rarr; ${s.destination.name}`,
            },
            geometry: { type: 'LineString', coordinates: curvedLngLats },
        });

        const midA = curvedLngLats[31];
        const midB = curvedLngLats[33];
        const bearing = Math.atan2(midB[0] - midA[0], midB[1] - midA[1]) * (180 / Math.PI);
        arrowFeatures.push({
            type: 'Feature',
            properties: {
                shipment_id: s.id,
                icon: s.is_delayed ? 'route-arrow-delayed' : 'route-arrow-ontime',
                bearing,
                label: `<b>Rute:</b> ${s.origin.name} &rarr; ${s.destination.name}`,
            },
            geometry: { type: 'Point', coordinates: midA },
        });
        if (s.current_status !== 'DELIVERED' && s.current_status !== 'CANCELLED') {
            globeRoutePaths.push({ coords: curvedLngLats, color: routeColor, phase: (idx * 0.23) % 1 });
        }
        portFeatures.push(
            {
                type: 'Feature',
                properties: { shipment_id: s.id, color: '#3b82f6', label: `<b>Asal:</b> ${s.origin.name}` },
                geometry: { type: 'Point', coordinates: [oLng, oLat] },
            },
            {
                type: 'Feature',
                properties: { shipment_id: s.id, color: '#10b981', label: `<b>Tujuan:</b> ${s.destination.name}` },
                geometry: { type: 'Point', coordinates: [dLng, dLat] },
            }
        );
    });

    const trailFeatures = [];
    const deviceFeatures = [];
    cachedGpsDevices.forEach((d) => {
        if (Array.isArray(d.trail) && d.trail.length >= 2) {
            trailFeatures.push({
                type: 'Feature',
                geometry: { type: 'LineString', coordinates: d.trail.map(([lat, lng]) => [lng, lat]) },
            });
        }
        deviceFeatures.push({
            type: 'Feature',
            properties: {
                device_id: d.device_id,
                device_name: d.device_name,
                shipment_number: d.shipment_number || '',
                latitude: d.latitude,
                longitude: d.longitude,
                speed_kmh: d.speed_kmh,
            },
            geometry: { type: 'Point', coordinates: [d.longitude, d.latitude] },
        });
    });

    globeMap.getSource('shipment-routes')?.setData({ type: 'FeatureCollection', features: routeFeatures });
    globeMap.getSource('shipment-arrows')?.setData({ type: 'FeatureCollection', features: arrowFeatures });
    globeMap.getSource('shipment-ports')?.setData({ type: 'FeatureCollection', features: portFeatures });
    globeMap.getSource('gps-trails')?.setData({ type: 'FeatureCollection', features: trailFeatures });
    globeMap.getSource('gps-devices')?.setData({ type: 'FeatureCollection', features: deviceFeatures });
    startGlobeRoutePulses();
}

function startGlobeRoutePulses() {
    if (globePulseRaf) {
        cancelAnimationFrame(globePulseRaf);
        globePulseRaf = null;
    }
    if (!globeMap || !globeLoaded || currentMapMode !== '3d' || !globeRoutePaths.length) return;

    const animate = (ts) => {
        if (!globeMap || !globeLoaded || currentMapMode !== '3d') {
            globePulseRaf = null;
            return;
        }
        const mapView = document.getElementById('map-view');
        if (mapView && mapView.classList.contains('hidden')) {
            globePulseRaf = null;
            return;
        }

        const baseT = (ts * 0.00018) % 1;
        const pulseFeatures = globeRoutePaths.map((rp) => {
            const t = (baseT + rp.phase) % 1;
            const maxIdx = rp.coords.length - 1;
            const exact = t * maxIdx;
            const i0 = Math.floor(exact);
            const i1 = Math.min(i0 + 1, maxIdx);
            const frac = exact - i0;
            const p0 = rp.coords[i0];
            const p1 = rp.coords[i1];
            const lng = p0[0] + (p1[0] - p0[0]) * frac;
            const lat = p0[1] + (p1[1] - p0[1]) * frac;
            return {
                type: 'Feature',
                properties: { color: rp.color },
                geometry: { type: 'Point', coordinates: [lng, lat] },
            };
        });

        globeMap.getSource('shipment-pulses')?.setData({
            type: 'FeatureCollection',
            features: pulseFeatures,
        });

        globePulseRaf = requestAnimationFrame(animate);
    };

    globePulseRaf = requestAnimationFrame(animate);
}

window.togglePhysicalDeviceGps = function () {
    const btn = document.getElementById('btn-device-gps-toggle');
    const statusEl = document.getElementById('gps-sender-status');

    if (gpsWatchId !== null) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
        btn.textContent = 'Mulai Kirim GPS Perangkat Ini';
        btn.className = 'w-full py-2 px-4 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition';
        if (statusEl) {
            statusEl.textContent = 'Pemancar GPS perangkat dihentikan.';
        }
        window.toast('Pelacakan GPS perangkat dihentikan.', 'info');
        return;
    }

    if (!navigator.geolocation) {
        window.toast('Browser/perangkat ini tidak mendukung Geolocation GPS.', 'error');
        return;
    }

    const deviceId = document.getElementById('gps-device-id')?.value.trim() || 'GPS-HP-01';
    const deviceName = document.getElementById('gps-device-name')?.value.trim() || deviceId;
    const shipmentId = document.getElementById('gps-shipment-select')?.value || null;

    btn.textContent = 'Hentikan Pelacakan GPS';
    btn.className = 'w-full py-2 px-4 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-semibold transition';
    if (statusEl) {
        statusEl.classList.remove('hidden');
        statusEl.textContent = 'Meminta izin akses GPS perangkat fisik...';
    }

    let firstFix = true;

    gpsWatchId = navigator.geolocation.watchPosition(
        async (pos) => {
            const nowMs = Date.now();
            if (!firstFix && nowMs - lastPingSentAt < 3000) return;
            lastPingSentAt = nowMs;

            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const speedKmh = pos.coords.speed !== null && !Number.isNaN(pos.coords.speed)
                ? Number((pos.coords.speed * 3.6).toFixed(2))
                : 0;
            const heading = pos.coords.heading !== null && !Number.isNaN(pos.coords.heading)
                ? Number(pos.coords.heading.toFixed(2))
                : null;
            const accuracyM = pos.coords.accuracy !== null ? Number(pos.coords.accuracy.toFixed(2)) : null;

            try {
                await window.api('/api/gps/ping', {
                    method: 'POST',
                    body: JSON.stringify({
                        device_id: deviceId,
                        device_name: deviceName,
                        shipment_id: shipmentId ? parseInt(shipmentId, 10) : null,
                        latitude: lat,
                        longitude: lng,
                        speed_kmh: speedKmh,
                        heading,
                        accuracy_m: accuracyM,
                    }),
                });

                if (statusEl) {
                    statusEl.textContent = `Sinyal GPS aktif [${deviceId}] → ${lat.toFixed(5)}, ${lng.toFixed(5)} (Akurasi ±${Math.round(accuracyM || 0)}m) • Terakhir kirim: ${new Date().toLocaleTimeString('id-ID')}`;
                }

                if (firstFix && window.appState.globalMap) {
                    window.appState.globalMap.flyTo([lat, lng], 14, { duration: 0.8 });
                    firstFix = false;
                    window.toast('GPS perangkat fisik terhubung & aktif!', 'success');
                }

                window.refreshLiveGps();
            } catch (err) {
                if (statusEl) statusEl.textContent = `Gagal mengirim GPS: ${err.message}`;
            }
        },
        (err) => {
            const msg = err.code === 1
                ? 'Izin lokasi GPS ditolak oleh pengguna.'
                : `Gagal membaca GPS perangkat (${err.message}).`;
            window.toast(msg, 'error');
            if (statusEl) statusEl.textContent = msg;
            window.togglePhysicalDeviceGps();
        },
        {
            enableHighAccuracy: true,
            maximumAge: 3000,
            timeout: 10000,
        }
    );
};

window.renderDetailMap = async function (shipmentId) {
    const container = document.getElementById('detail-leaflet-map');
    if (!container) return;

    if (window.appState.detailMap) {
        window.appState.detailMap.remove();
    }

    const map = L.map('detail-leaflet-map').setView([0, 100], 3);
    window.appState.detailMap = map;

    createHdBaseLayers().streetHd.addTo(map);

    try {
        const res = await window.api(`/api/shipments/${shipmentId}/map`);
        const d = res.data;
        const points = [];

        if (d.origin?.latitude) {
            const p = [d.origin.latitude, d.origin.longitude];
            points.push(p);
            L.marker(p).bindPopup(`<b>Origin:</b> ${d.origin.name}`).addTo(map);
        }

        (d.waypoints || []).forEach((w) => {
            const p = [w.latitude, w.longitude];
            points.push(p);
            L.circleMarker(p, { radius: 7, color: '#f59e0b', fillOpacity: 0.9 })
                .bindPopup(`<b>${w.status_type}</b><br>${w.description}<br><small>${new Date(w.event_time).toLocaleString('id-ID')}</small>`)
                .addTo(map);
        });

        if (d.destination?.latitude) {
            const p = [d.destination.latitude, d.destination.longitude];
            points.push(p);
            L.marker(p).bindPopup(`<b>Destination:</b> ${d.destination.name}`).addTo(map);
        }

        if (points.length >= 2) {
            L.polyline(points, { color: d.is_delayed ? '#f43f5e' : '#3b82f6', weight: 3 }).addTo(map);
            map.fitBounds(points, { padding: [30, 30] });
        }

        setTimeout(() => map.invalidateSize(), 200);
    } catch (err) {
        window.toast(err.message, 'error');
    }
};
