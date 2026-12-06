/* Simbol penanda (bentuk + warna) yang dipakai bersama oleh peta, legenda, daftar, dan kartu informasi. */

function poligonBintang(cx, cy, luar, dalam, titik = 5) {
    const p = [];
    for (let i = 0; i < titik * 2; i++) {
        const r = i % 2 === 0 ? luar : dalam;
        const a = (-90 + (i * 180) / titik) * (Math.PI / 180);
        p.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
    return p.join(' ');
}

function poligonBeraturan(cx, cy, r, sisi) {
    const p = [];
    for (let i = 0; i < sisi; i++) {
        const a = (-90 + (i * 360) / sisi) * (Math.PI / 180);
        p.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
    return p.join(' ');
}

/** Mengembalikan string SVG. Bentuk tak dikenal diganti lingkaran. */
export function svgSimbol(bentuk, warna, ukuran = 24) {
    const gaya = `fill="${warna}" stroke="#fff" stroke-width="2" stroke-linejoin="round"`;
    let isi;
    switch (bentuk) {
    case 'kotak': isi = `<rect x="4.5" y="4.5" width="15" height="15" rx="2" ${gaya}/>`; break;
    case 'segilima': isi = `<polygon points="${poligonBeraturan(12, 12.8, 9, 5)}" ${gaya}/>`; break;
    case 'belah-ketupat': isi = `<polygon points="12,2.5 21.5,12 12,21.5 2.5,12" ${gaya}/>`; break;
    case 'segitiga': isi = `<polygon points="12,3 21.5,20.5 2.5,20.5" ${gaya}/>`; break;
    case 'bintang': isi = `<polygon points="${poligonBintang(12, 12.6, 10.5, 4.6)}" ${gaya}/>`; break;
    default: isi = `<circle cx="12" cy="12" r="8" ${gaya}/>`;
    }
    return `<svg class="simbol" viewBox="0 0 24 24" width="${ukuran}" height="${ukuran}" aria-hidden="true">${isi}</svg>`;
}
