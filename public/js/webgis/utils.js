/* Fungsi bantu murni (tanpa DOM, tanpa Leaflet) agar mudah diuji dan dipelihara. */

export const LUAR_BATAS = 'Di luar batas kecamatan GADM';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
    'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const NILAI_KOSONG = new Set(['', 'na', 'n/a', 'null', 'none', 'nan', '-', '--', 'undefined']);

export function esc(v) {
    return String(v).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}

/** Benar jika nilai benar-benar berisi (bukan null, kosong, "NA", "-", dst). */
export function adaIsi(v) {
    if (v === null || v === undefined) return false;
    return !NILAI_KOSONG.has(String(v).trim().toLowerCase());
}

/** Huruf kecil, tanpa diakritik, untuk pencarian yang toleran. */
export function normal(s) {
    return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** "TelukAmbon" -> "Teluk Ambon" (GADM menulis nama tanpa spasi). */
export function formatNamaGadm(s) {
    return String(s ?? '').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
}

/** "18/11/2026" -> { label: "18 November 2026", kunci: "20261118" }. Format lain dikembalikan apa adanya. */
export function formatTanggal(s) {
    if (!adaIsi(s)) return { label: null, kunci: null };
    const m = String(s).trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if (m) {
        const [, h, b, t] = m;
        const bulan = BULAN[Number(b) - 1];
        if (bulan) {
            return { label: `${Number(h)} ${bulan} ${t}`, kunci: `${t}${b.padStart(2, '0')}${h.padStart(2, '0')}` };
        }
    }
    return { label: String(s).trim(), kunci: String(s).trim() };
}

/** Nama kolom mentah -> label tampilan: "jenis_bangunan" -> "Jenis bangunan". */
export function labelDariKunci(k) {
    const t = String(k).replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
}

/**
 * Memetakan atribut mentah ke bidang baku berdasarkan daftar kandidat nama kolom.
 * Mengembalikan { nilai: {nama, ...}, terpakai: Set<kunciAsli>, ada: Set<bidang yang kolomnya ditemukan> }.
 */
export function petakanBidang(props, kandidatPerBidang) {
    const kunciAsli = Object.keys(props || {});
    const nilai = {};
    const terpakai = new Set();
    const ada = new Set();

    for (const [bidang, kandidat] of Object.entries(kandidatPerBidang)) {
        nilai[bidang] = null;
        for (const k of kandidat) {
            const asli = kunciAsli.find((x) => x.toLowerCase() === k.toLowerCase());
            if (!asli) continue;
            terpakai.add(asli);
            ada.add(bidang);
            if (nilai[bidang] === null && adaIsi(props[asli])) {
                nilai[bidang] = String(props[asli]).trim();
            }
        }
    }
    return { nilai, terpakai, ada };
}

function* koordinat(c) {
    if (!Array.isArray(c)) return;
    if (typeof c[0] === 'number') { yield c; return; }
    for (const x of c) yield* koordinat(x);
}

function daftarGeometri(g) {
    if (!g) return [];
    return g.type === 'GeometryCollection' ? g.geometries.flatMap(daftarGeometri) : [g];
}

/** Titik wakil [bujur, lintang]: titik itu sendiri, atau pusat kotak batas untuk garis/poligon. */
export function titikPusat(geom) {
    const gs = daftarGeometri(geom);
    if (!gs.length) return null;
    if (gs[0].type === 'Point') return gs[0].coordinates;
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const g of gs) {
        for (const [x, y] of koordinat(g.coordinates)) {
            x1 = Math.min(x1, x); x2 = Math.max(x2, x);
            y1 = Math.min(y1, y); y2 = Math.max(y2, y);
        }
    }
    return Number.isFinite(x1) ? [(x1 + x2) / 2, (y1 + y2) / 2] : null;
}

function dalamCincin(x, y, cincin) {
    let dalam = false;
    for (let i = 0, j = cincin.length - 1; i < cincin.length; j = i++) {
        const [xi, yi] = cincin[i];
        const [xj, yj] = cincin[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dalam = !dalam;
    }
    return dalam;
}

/** Uji titik [bujur, lintang] terhadap Polygon/MultiPolygon (lubang diperhitungkan). */
export function titikDalamGeometri(titik, geom) {
    const [x, y] = titik;
    for (const g of daftarGeometri(geom)) {
        const poligon = g.type === 'MultiPolygon' ? g.coordinates : g.type === 'Polygon' ? [g.coordinates] : [];
        for (const p of poligon) {
            if (dalamCincin(x, y, p[0]) && !p.slice(1).some((lubang) => dalamCincin(x, y, lubang))) return true;
        }
    }
    return false;
}

export function debounce(fn, ms = 160) {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/** Titik label poligon: pusat kotak batas dari bagian poligon terbesar. */
export function titikLabel(geom) {
    const bagian = daftarGeometri(geom).flatMap((g) =>
        g.type === 'MultiPolygon' ? g.coordinates.map((p) => ({ type: 'Polygon', coordinates: p }))
            : g.type === 'Polygon' ? [g] : []);
    let terbaik = null;
    let luasTerbaik = -1;
    for (const g of bagian) {
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const [x, y] of koordinat(g.coordinates[0])) {
            x1 = Math.min(x1, x); x2 = Math.max(x2, x);
            y1 = Math.min(y1, y); y2 = Math.max(y2, y);
        }
        const luas = (x2 - x1) * (y2 - y1);
        if (luas > luasTerbaik) { luasTerbaik = luas; terbaik = [(x1 + x2) / 2, (y1 + y2) / 2]; }
    }
    return terbaik;
}

/** Kunci pembanding nama wilayah: "Teluk Ambon" = "TelukAmbon" = "teluk ambon". */
export function kunciNama(s) {
    return normal(s).replace(/\s+/g, '');
}
