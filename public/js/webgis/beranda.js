/* Ilustrasi peta skematis pada beranda, digambar dari GeoJSON yang sama dengan peta utama. */
import { muatGeoJSON } from './data-loader.js';
import { formatNamaGadm, petakanBidang, titikDalamGeometri, titikPusat } from './utils.js';

const NS = 'http://www.w3.org/2000/svg';
const buat = (nama, atribut = {}, teks) => {
    const n = document.createElementNS(NS, nama);
    Object.entries(atribut).forEach(([k, v]) => n.setAttribute(k, v));
    if (teks) n.textContent = teks;
    return n;
};

function* cincin(geom) {
    const poligon = geom.type === 'MultiPolygon' ? geom.coordinates : geom.type === 'Polygon' ? [geom.coordinates] : [];
    for (const p of poligon) for (const c of p) yield c;
}

export async function mulaiBeranda(cfg) {
    const wadah = document.getElementById('ilustrasi-peta');
    const keterangan = document.getElementById('keterangan-peta');
    if (!wadah) return;

    let batas;
    let objek = [];
    try {
        batas = (await muatGeoJSON(cfg.berkas.batas)).data.features;
    } catch (e) {
        wadah.hidden = true;
        return;
    }
    try {
        objek = (await muatGeoJSON(cfg.berkas.objek)).data.features;
    } catch (e) { /* ilustrasi tetap tampil tanpa titik */ }

    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    batas.forEach((f) => { for (const c of cincin(f.geometry)) for (const [x, y] of c) {
        x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y);
    } });

    const L_ = 640;
    const k = Math.cos((((y1 + y2) / 2) * Math.PI) / 180); // koreksi lebar derajat bujur
    const lebarGeo = (x2 - x1) * k;
    const tinggiGeo = y2 - y1;
    const skala = (L_ - 40) / Math.max(lebarGeo, tinggiGeo);
    const W = Math.round(lebarGeo * skala + 40);
    const H = Math.round(tinggiGeo * skala + 40);
    const proyeksi = ([x, y]) => [20 + (x - x1) * k * skala, 20 + (y2 - y) * skala];

    const svg = buat('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img',
        'aria-label': 'Sketsa batas kecamatan Kota Ambon dengan titik objek survei' });

    const nama = [];
    batas.forEach((f) => {
        const d = [...cincin(f.geometry)].map((c) => 'M' + c.map((p) => proyeksi(p).map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z').join('');
        const { nilai } = petakanBidang(f.properties, cfg.bidangBatas);
        const n = formatNamaGadm(nilai.kecamatan);
        nama.push(n);
        const path = buat('path', { d, class: 'kec', 'fill-rule': 'evenodd' });
        path.appendChild(buat('title', {}, n));
        svg.appendChild(path);
    });

    objek.forEach((f) => {
        const t = titikPusat(f.geometry);
        if (!t) return;
        const [cx, cy] = proyeksi(t);
        const nm = petakanBidang(f.properties, cfg.bidangObjek).nilai.nama || 'Objek survei';
        const c = buat('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 6, class: 'titik-objek' });
        c.appendChild(buat('title', {}, nm));
        svg.appendChild(c);
    });

    wadah.appendChild(svg);
    if (keterangan) {
        const dalam = objek.filter((f) => { const t = titikPusat(f.geometry); return t && batas.some((b) => titikDalamGeometri(t, b.geometry)); }).length;
        keterangan.textContent = `${objek.length} titik objek survei pada batas ${batas.length} kecamatan (${nama.sort((a, b) => a.localeCompare(b, 'id')).join(', ')}).`
            + (objek.length - dalam ? ` ${objek.length - dalam} titik berada tepat di luar poligon GADM.` : '');
    }
}
