/* Fungsi penyajian (DOM). Semua teks pengguna melewati esc() untuk mencegah XSS dari atribut GeoJSON. */
import { esc, adaIsi } from './utils.js';

const TAK_ADA = '<span class="kosong">Belum tersedia</span>';

export function tampilkanPesan(wadah, { galat = [], catatan = [] }) {
    if (!galat.length && !catatan.length) {
        wadah.hidden = true;
        wadah.innerHTML = '';
        return;
    }
    const blokGalat = galat.map((g) => `
        <div class="galat" role="alert">
            <strong>${esc(g.judul)}</strong>
            <p>${esc(g.penyebab)}</p>
            ${g.sumber ? `<dl>
                <dt>Nama berkas</dt><dd><code>${esc(g.sumber.nama)}</code></dd>
                <dt>Lokasi</dt><dd><code>${esc(g.sumber.path)}</code></dd>
                <dt>Format</dt><dd>${esc(g.sumber.format)}</dd>
            </dl>` : ''}
            <p class="saran">${esc(g.saran)}</p>
        </div>`).join('');
    const blokCatatan = catatan.map((c) => `<p class="catatan-data">${esc(c)}</p>`).join('');
    wadah.innerHTML = blokGalat + blokCatatan;
    wadah.hidden = false;
}

export function isiPilihan(select, daftar, labelSemua) {
    select.innerHTML = `<option value="">${esc(labelSemua)}</option>`
        + daftar.map((d) => `<option value="${esc(d.nilai)}">${esc(d.label)}</option>`).join('');
}

export function renderDaftar(ul, rekaman, terpilihId) {
    if (!rekaman.length) {
        ul.innerHTML = `<li class="kosong-daftar">
            <p><strong>Tidak ada objek yang cocok.</strong></p>
            <p>Ubah kata kunci atau longgarkan filter, atau tekan tombol Atur ulang.</p></li>`;
        return;
    }
    ul.innerHTML = rekaman.map((r) => `
        <li>
            <button type="button" class="item${r.id === terpilihId ? ' item-aktif' : ''}" data-id="${esc(r.id)}">
                <span class="titik" style="background:${esc(r.warna)}"></span>
                <span class="item-teks">
                    <strong>${esc(r.nama)}</strong>
                    <small>${esc(r.kategori || r.kecamatan)}</small>
                </span>
            </button>
        </li>`).join('');
}

export function renderLegenda(ul, judulEl, judul, grup) {
    judulEl.textContent = judul;
    ul.innerHTML = grup.map((g) => `
        <li>
            <svg class="lg-pin" viewBox="0 0 28 38" aria-hidden="true"><path d="M14 1C7 1 1.5 6.4 1.5 13.2 1.5 22.5 14 37 14 37s12.5-14.5 12.5-23.8C26.5 6.4 21 1 14 1z" fill="${esc(g.warna)}" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13.5" r="4.6" fill="#fff"/></svg>
            <span class="lg-nama">${esc(g.nama)}</span>
            <span class="lg-jml">${g.tampil}/${g.total}</span>
        </li>`).join('');
}

/**
 * @param kolom  bidang mana saja yang ada di dataset (agar kolom yang tidak pernah ada tidak ditampilkan)
 */
export function renderDetail(wadah, r, kolom) {
    const isi = (v) => (adaIsi(v) ? esc(v) : TAK_ADA);
    const baris = [];

    if (kolom.kategori) baris.push(['Kategori', isi(r.kategori)]);
    if (kolom.alamat) baris.push(['Alamat / lokasi', isi(r.alamat)]);
    if (kolom.deskripsi) baris.push(['Deskripsi', isi(r.deskripsi)]);

    let kec = esc(r.kecamatan);
    if (r.kecamatanTurunan && r.luarBatas) {
        kec += '<small class="catatan">Koordinat berada di luar poligon kecamatan GADM. Periksa kembali koordinatnya.</small>';
    } else if (r.kecamatanTurunan) {
        kec += '<small class="catatan">Ditentukan dari posisi titik pada batas GADM level 3.</small>';
    }
    baris.push(['Kecamatan', kec]);

    if (kolom.tanggal) baris.push(['Tanggal survei', isi(r.tanggal.label)]);
    if (kolom.waktu) baris.push(['Waktu survei', isi(r.waktu)]);

    if (r.koordinat) {
        const [lon, lat] = r.koordinat;
        baris.push(['Koordinat', `${lat.toFixed(6)}, ${lon.toFixed(6)}`]);
    }
    for (const [label, nilai] of r.lain) baris.push([label, esc(nilai)]);

    const t = r.tambahan;
    const aman = (u) => /^https?:\/\//i.test(u);
    const foto = r.fotoUrl
        ? `<figure class="detail-foto"><img src="${esc(r.fotoUrl)}" alt="Foto ${esc(r.nama)}" loading="lazy">${adaIsi(t && t.kredit_foto) ? `<figcaption>Foto: ${esc(t.kredit_foto)}</figcaption>` : ''}</figure>`
        : '<div class="detail-foto foto-kosong"><span>Foto belum tersedia</span></div>';
    const paragraf = t && adaIsi(t.latar_belakang)
        ? String(t.latar_belakang).split(/\n{2,}/).map((p) => `<p>${esc(p.trim())}</p>`).join('') : '';
    const sumber = t && Array.isArray(t.sumber)
        ? t.sumber.filter((x) => x && aman(x.url)).map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.judul || x.url)}</a></li>`).join('') : '';
    const latar = `<section class="detail-latar">
            <h3>Latar belakang</h3>
            ${paragraf
        ? `${paragraf}<p class="catatan">Informasi tambahan dari sumber publik, bukan hasil survei lapangan.</p>${sumber ? `<ul class="sumber-daftar">${sumber}</ul>` : ''}`
        : '<p class="kosong">Latar belakang belum ditambahkan untuk objek ini.</p>'}
        </section>`;

    const peta = r.koordinat
        ? `<a class="tombol tombol-sekunder" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${r.koordinat[1]},${r.koordinat[0]}">Buka di Google Maps</a>`
        : '';

    wadah.innerHTML = `
        ${foto}
        <header class="detail-kepala">
            <span class="titik titik-besar" style="background:${esc(r.warna)}"></span>
            <div>
                <h2 id="detail-judul">${esc(r.nama)}</h2>
                ${adaIsi(r.nomor) ? `<p class="detail-sub">Objek nomor ${esc(r.nomor)}</p>` : ''}
            </div>
            <button type="button" class="tutup" data-aksi="tutup" aria-label="Tutup informasi objek">&times;</button>
        </header>
        <dl class="detail-isi">
            ${baris.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}
        </dl>
        ${latar}
        <footer class="detail-aksi">
            <button type="button" class="tombol" data-aksi="zoom">Perbesar ke lokasi</button>
            ${peta}
        </footer>`;
    wadah.hidden = false;
}

let pewaktuToast;
export function toast(el, pesan) {
    el.textContent = pesan;
    el.hidden = false;
    clearTimeout(pewaktuToast);
    pewaktuToast = setTimeout(() => { el.hidden = true; }, 4200);
}
