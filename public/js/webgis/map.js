import { svgSimbol } from './simbol.js';
import { adaIsi, esc } from './utils.js';

/* Pembuatan peta Leaflet: peta dasar, kontrol, dan ikon. Memakai objek global L. */

export function buatPeta(elemen, cfg) {
    const peta = L.map(elemen, {
        zoomControl: false,
        center: cfg.peta.pusat,
        zoom: cfg.peta.zoom,
        minZoom: cfg.peta.zoom_min,
        maxZoom: cfg.peta.zoom_maks,
    });

    const dasar = {
        'Peta jalan (OpenStreetMap)': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; kontributor <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }),
        'Peta terang (Esri)': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 16,
            attribution: 'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors',
        }),
        'Citra satelit (Esri)': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19,
            attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics',
        }),
    };
    dasar['Peta jalan (OpenStreetMap)'].addTo(peta);

    L.control.zoom({ position: 'topright', zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(peta);
    L.control.scale({ imperial: false, position: 'bottomleft', maxWidth: 110 }).addTo(peta);

    peta.createPane('batas');
    peta.getPane('batas').style.zIndex = 350;

    return { peta, dasar };
}

/** Tombol kecil di kontrol peta (tampilan awal, lokasi saya). */
export function tombolKontrol({ judul, ikon, aksi }) {
    const Kontrol = L.Control.extend({
        options: { position: 'topright' },
        onAdd() {
            const wadah = L.DomUtil.create('div', 'leaflet-bar kontrol-tombol');
            const a = L.DomUtil.create('a', '', wadah);
            a.href = '#';
            a.role = 'button';
            a.title = judul;
            a.setAttribute('aria-label', judul);
            a.innerHTML = ikon;
            L.DomEvent.disableClickPropagation(wadah);
            L.DomEvent.on(a, 'click', (e) => { L.DomEvent.preventDefault(e); aksi(); });
            return wadah;
        },
    });
    return new Kontrol();
}

export const IKON_RUMAH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
export const IKON_LOKASI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';

/** Penanda bersimbol sesuai kategori, dengan nomor objek di sisi kanan atas (seperti pada peta QGIS). */
export function ikonPenanda(r, aktif = false) {
    const nomor = adaIsi(r.nomor) ? `<span class="no-penanda">${esc(r.nomor)}</span>` : '';
    return L.divIcon({
        className: 'penanda' + (aktif ? ' penanda-aktif' : ''),
        html: `<div class="penanda-isi">${svgSimbol(r.bentuk, r.warna, 28)}${nomor}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        tooltipAnchor: [0, -14],
    });
}
