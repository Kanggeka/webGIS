/* Orkestrasi halaman peta: memuat data, membangun layer, filter, daftar, legenda, dan detail. */
import { GalatData, muatGeoJSON, muatTambahan } from './data-loader.js';
import { buatPeta, tombolKontrol, ikonPenanda, IKON_RUMAH, IKON_LOKASI } from './map.js';
import {
    adaIsi, debounce, esc, formatNamaGadm, formatTanggal, kunciNama, labelDariKunci, LUAR_BATAS,
    normal, petakanBidang, titikDalamGeometri, titikLabel, titikPusat,
} from './utils.js';
import {
    isiPilihan, renderDaftar, renderDetail, renderLegenda, tampilkanPesan, toast,
} from './ui.js';

export async function mulaiPeta(cfg) {
    const $ = (id) => document.getElementById(id);
    if (typeof L === 'undefined') {
        $('memuat').innerHTML = 'Pustaka peta (Leaflet) gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman.';
        return;
    }
    const el = {
        peta: $('peta'), muat: $('memuat'), pesan: $('pesan-data'), daftar: $('daftar-objek'),
        cari: $('cari'), fKec: $('filter-kecamatan'), fKat: $('filter-kategori'), blokKat: $('blok-kategori'),
        fTgl: $('filter-tanggal'), hasil: $('hasil-teks'), reset: $('atur-ulang'), detail: $('detail'),
        legUl: $('legenda-daftar'), legJudul: $('legenda-judul'), legDetails: $('legenda-isi'),
        badge: $('badge-jumlah'), toast: $('toast'),
    };

    const { peta, dasar } = buatPeta(el.peta, cfg);
    const kelompokBatas = L.featureGroup();
    const kelompokObjek = L.featureGroup().addTo(peta);
    const seluler = () => window.matchMedia('(max-width: 899px)').matches;

    const state = {
        batas: [], rekaman: [], kolom: {}, grupBidang: 'kecamatan', grup: [],
        filter: { cari: '', kecamatan: '', kategori: '', tanggal: '' }, terpilih: null,
    };
    const galat = [];
    const catatan = [];

    /* ---------- 1. Muat data ---------- */
    const [rBatas, rObjek, daftarTambahan] = await Promise.all([
        Promise.allSettled([muatGeoJSON(cfg.berkas.batas)]).then((x) => x[0]),
        Promise.allSettled([muatGeoJSON(cfg.berkas.objek)]).then((x) => x[0]),
        muatTambahan(cfg.tambahan),
    ]);
    const jadikanGalat = (r) => (r.reason instanceof GalatData ? r.reason
        : new GalatData('tak-terduga', 'Terjadi kesalahan tak terduga', String(r.reason && r.reason.message || r.reason), null, 'Muat ulang halaman.'));

    if (rBatas.status === 'fulfilled') {
        try { bangunBatas(rBatas.value); } catch (e) {
            galat.push(new GalatData('batas-rusak', 'Batas wilayah gagal diproses', e.message, cfg.berkas.batas,
                'Periksa struktur GeoJSON GADM dan kolom NAME_3.'));
        }
    } else galat.push(jadikanGalat(rBatas));

    if (rObjek.status === 'fulfilled') {
        try { bangunObjek(rObjek.value); } catch (e) {
            galat.push(new GalatData('objek-rusak', 'Objek survei gagal diproses', e.message, cfg.berkas.objek,
                'Periksa struktur GeoJSON hasil ekspor QGIS.'));
        }
    } else galat.push(jadikanGalat(rObjek));

    /* ---------- 2. Batas kecamatan ---------- */
    function bangunBatas({ data, dilewati }) {
        if (dilewati) catatan.push(`${dilewati} fitur batas tanpa geometri dilewati.`);
        data.features.forEach((f) => {
            const { nilai } = petakanBidang(f.properties, cfg.bidangBatas);
            const nama = formatNamaGadm(nilai.kecamatan) || 'Tanpa nama';
            state.batas.push({ nama, kunci: kunciNama(nama), feature: f, nilai, layer: null });
        });
    }

    /* ---------- 3. Objek survei ---------- */
    function bangunObjek({ data, dilewati }) {
        if (dilewati) catatan.push(`${dilewati} fitur objek tanpa geometri dilewati.`);

        const semuaAda = new Set();
        data.features.forEach((f, i) => {
            const p = f.properties || {};
            const { nilai, terpakai, ada } = petakanBidang(p, cfg.bidangObjek);
            ada.forEach((b) => semuaAda.add(b));
            const titik = titikPusat(f.geometry);

            const lain = Object.keys(p)
                .filter((k) => !terpakai.has(k) && adaIsi(p[k]))
                .map((k) => [labelDariKunci(k), String(p[k]).trim()]);

            let kecamatan = nilai.kecamatan;
            let turunan = false;
            let luarBatas = false;
            if (kecamatan) {
                const cocok = state.batas.find((b) => b.kunci === kunciNama(kecamatan));
                if (cocok) kecamatan = cocok.nama;
            } else {
                turunan = true;
                const cocok = titik && state.batas.find((b) => titikDalamGeometri(titik, b.feature.geometry));
                kecamatan = cocok ? cocok.nama : LUAR_BATAS;
                luarBatas = !cocok;
            }

            state.rekaman.push({
                id: String(i), feature: f, koordinat: titik, tampil: true,
                nomor: nilai.nomor, nama: nilai.nama || `Objek ${i + 1}`, namaKosong: !nilai.nama,
                kategori: nilai.kategori, alamat: nilai.alamat, deskripsi: nilai.deskripsi,
                waktu: nilai.waktu, tanggal: formatTanggal(nilai.tanggal),
                kecamatan, kecamatanTurunan: turunan, luarBatas, lain,
                grup: null, warna: null, layer: null,
                tambahan: null, fotoUrl: null,
            });
        });

        state.rekaman.forEach((r) => {
            const e = daftarTambahan.find((x) => (x.nomor && r.nomor && String(x.nomor) === String(r.nomor))
                || (x.nama && kunciNama(x.nama) === kunciNama(r.nama)));
            if (!e) return;
            r.tambahan = e;
            if (adaIsi(e.foto)) {
                r.fotoUrl = /^https?:\/\//i.test(e.foto) ? e.foto : `${cfg.tambahan.urlFoto}/${encodeURIComponent(e.foto)}`;
            }
        });

        state.kolom = {};
        ['kategori', 'alamat', 'deskripsi', 'tanggal', 'waktu'].forEach((b) => {
            state.kolom[b] = state.rekaman.some((r) => (b === 'tanggal' ? r.tanggal.label : r[b]));
        });

        if (state.rekaman.every((r) => r.namaKosong)) {
            catatan.push('Kolom nama objek tidak ditemukan, sehingga objek diberi nama "Objek 1", "Objek 2", dst. '
                + 'Tambahkan nama kolom Anda ke bidang_objek.nama di config/webgis.php.');
        }
        const nLuar = state.rekaman.filter((r) => r.luarBatas).length;
        if (nLuar) {
            catatan.push(`${nLuar} objek berada di luar poligon kecamatan GADM (kemungkinan di pesisir atau koordinat kurang tepat).`);
        }
    }

    /* ---------- 4. Pengelompokan warna & layer ---------- */
    function susunGrup() {
        state.grupBidang = state.rekaman.some((r) => r.kategori) ? 'kategori' : 'kecamatan';
        const nama = new Set();
        if (state.grupBidang === 'kecamatan') {
            state.batas.map((b) => b.nama).sort((a, b) => a.localeCompare(b, 'id')).forEach((n) => nama.add(n));
            state.rekaman.forEach((r) => nama.add(r.kecamatan));
        } else {
            [...new Set(state.rekaman.map((r) => r.kategori || 'Tanpa kategori'))]
                .sort((a, b) => a.localeCompare(b, 'id')).forEach((n) => nama.add(n));
        }
        let urut = 0;
        state.grup = [...nama].map((n) => ({
            nama: n, total: 0, tampil: 0,
            warna: n === LUAR_BATAS ? cfg.warnaLuar : cfg.warna[urut++ % cfg.warna.length],
        }));
        const peta2 = new Map(state.grup.map((g) => [g.nama, g]));
        state.rekaman.forEach((r) => {
            r.grup = state.grupBidang === 'kecamatan' ? r.kecamatan : (r.kategori || 'Tanpa kategori');
            r.warna = peta2.get(r.grup).warna;
        });
        state.grup.forEach((g) => { g.total = state.rekaman.filter((r) => r.grup === g.nama).length; });
        state.petaGrup = peta2;
    }

    function gayaBatas(b, sorot) {
        const g = state.grupBidang === 'kecamatan' && state.petaGrup && state.petaGrup.get(b.nama);
        const warna = g ? g.warna : '#0F4C5C';
        return { pane: 'batas', color: warna, weight: sorot ? 3.5 : 1.6, opacity: sorot ? 1 : 0.8,
            fillColor: warna, fillOpacity: sorot ? 0.22 : 0.09, dashArray: sorot ? null : '5 4' };
    }

    function buatLayerBatas() {
        state.batas.forEach((b) => {
            b.layer = L.geoJSON(b.feature, { pane: 'batas', style: () => gayaBatas(b, false) });
            b.layer.bindTooltip(b.nama, { sticky: true, className: 'tip-batas' });
            b.layer.on('click', (e) => {
                const jml = state.rekaman.filter((r) => r.kecamatan === b.nama && r.tampil).length;
                const baris = [
                    ['Kecamatan', b.nama], ['Jenis wilayah', b.nilai.jenis],
                    ['Kota', formatNamaGadm(b.nilai.kota)], ['Provinsi', formatNamaGadm(b.nilai.provinsi)],
                    ['Kode wilayah', b.nilai.kode], ['Objek ditampilkan', String(jml)],
                ].filter(([, v]) => adaIsi(v));
                L.popup({ className: 'popup-batas' }).setLatLng(e.latlng).setContent(
                    `<h3>${esc(b.nama)}</h3><dl>${baris.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
                     <p class="catatan">Sumber: GADM level 3</p>`).openOn(peta);
            });
            kelompokBatas.addLayer(b.layer);

            const c = titikLabel(b.feature.geometry);
            if (c) {
                kelompokBatas.addLayer(L.marker([c[1], c[0]], {
                    pane: 'batas', interactive: false, keyboard: false,
                    icon: L.divIcon({ className: 'label-kec', html: `<span>${esc(b.nama)}</span>`, iconSize: [0, 0] }),
                }));
            }
        });
        kelompokBatas.addTo(peta);
    }

    function buatLayerObjek() {
        state.rekaman.forEach((r) => {
            r.layer = L.geoJSON(r.feature, {
                pointToLayer: (f, ll) => L.marker(ll, { icon: ikonPenanda(r.warna), title: r.nama, riseOnHover: true }),
                style: () => ({ color: r.warna, weight: 3, fillColor: r.warna, fillOpacity: 0.3 }),
            });
            r.layer.bindTooltip(r.nama, { direction: 'top', className: 'tip-objek' });
            r.layer.on('click', (e) => { L.DomEvent.stopPropagation(e); pilih(r.id, { dariPeta: true }); });
            kelompokObjek.addLayer(r.layer);
        });
    }

    /* ---------- 5. Filter ---------- */
    function terapkan({ fit = false } = {}) {
        const f = state.filter;
        const q = normal(f.cari);
        state.rekaman.forEach((r) => {
            r.tampil = (!q || normal(r.nama).includes(q))
                && (!f.kecamatan || r.kecamatan === f.kecamatan)
                && (!f.kategori || r.kategori === f.kategori)
                && (!f.tanggal || r.tanggal.kunci === f.tanggal);
            const ada = kelompokObjek.hasLayer(r.layer);
            if (r.tampil && !ada) kelompokObjek.addLayer(r.layer);
            if (!r.tampil && ada) kelompokObjek.removeLayer(r.layer);
        });

        const terlihat = state.rekaman.filter((r) => r.tampil)
            .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
        state.grup.forEach((g) => { g.tampil = terlihat.filter((r) => r.grup === g.nama).length; });

        if (state.terpilih && !terlihat.some((r) => r.id === state.terpilih)) tutupDetail();

        renderDaftar(el.daftar, terlihat, state.terpilih);
        renderLegenda(el.legUl, el.legJudul,
            state.grupBidang === 'kecamatan' ? 'Penanda menurut kecamatan' : 'Penanda menurut kategori', state.grup);
        el.hasil.textContent = `${terlihat.length} dari ${state.rekaman.length} objek ditampilkan`;
        el.badge.textContent = String(terlihat.length);
        state.batas.forEach((b) => b.layer && b.layer.setStyle(gayaBatas(b, !!f.kecamatan && b.nama === f.kecamatan)));

        if (fit && terlihat.length) {
            const batasPeta = L.latLngBounds([]);
            terlihat.forEach((r) => batasPeta.extend(r.layer.getBounds()));
            peta.fitBounds(batasPeta, { padding: [60, 60], maxZoom: 16 });
        }
    }

    /* ---------- 6. Pilih objek & detail ---------- */
    function setAktif(r, aktif) {
        if (!r) return;
        r.layer.eachLayer((l) => {
            if (l.setIcon) { l.setIcon(ikonPenanda(r.warna, aktif)); l.setZIndexOffset(aktif ? 1000 : 0); }
            else if (l.setStyle) l.setStyle({ weight: aktif ? 5 : 3, fillOpacity: aktif ? 0.5 : 0.3 });
        });
    }

    function pilih(id, { dariPeta = false } = {}) {
        const r = state.rekaman.find((x) => x.id === id);
        if (!r) return;
        setAktif(state.rekaman.find((x) => x.id === state.terpilih), false);
        state.terpilih = id;
        setAktif(r, true);
        renderDetail(el.detail, r, state.kolom);
        document.body.classList.add('detail-terbuka');
        renderDaftar(el.daftar, state.rekaman.filter((x) => x.tampil).sort((a, b) => a.nama.localeCompare(b.nama, 'id')), id);
        if (!dariPeta) document.body.classList.remove('tampil-daftar');
        zoomKe(r);
    }

    function zoomKe(r) {
        if (!r.koordinat) return;
        const ll = L.latLng(r.koordinat[1], r.koordinat[0]);
        const z = Math.max(peta.getZoom(), 15);
        let pt = peta.project(ll, z);
        if (seluler()) pt = pt.add([0, Math.round(window.innerHeight * 0.16)]);
        peta.flyTo(peta.unproject(pt, z), z, { duration: 0.6 });
    }

    function tutupDetail() {
        setAktif(state.rekaman.find((x) => x.id === state.terpilih), false);
        state.terpilih = null;
        el.detail.hidden = true;
        document.body.classList.remove('detail-terbuka');
        document.querySelectorAll('.item-aktif').forEach((n) => n.classList.remove('item-aktif'));
    }

    /* ---------- 7. Kontrol & peristiwa ---------- */
    function tampilanAwal() {
        const b = L.latLngBounds([]);
        state.batas.forEach((x) => b.extend(x.layer.getBounds()));
        if (!b.isValid()) state.rekaman.forEach((r) => b.extend(r.layer.getBounds()));
        if (b.isValid()) peta.fitBounds(b, { padding: [30, 30] });
        else peta.setView(cfg.peta.pusat, cfg.peta.zoom);
    }

    function aturKontrol() {
        const overlay = {};
        if (state.batas.length) overlay['Batas kecamatan (GADM level 3)'] = kelompokBatas;
        if (state.rekaman.length) overlay['Objek survei'] = kelompokObjek;
        L.control.layers(dasar, overlay, { position: 'topright' }).addTo(peta);
        tombolKontrol({ judul: 'Kembali ke seluruh Kota Ambon', ikon: IKON_RUMAH, aksi: tampilanAwal }).addTo(peta);
        tombolKontrol({
            judul: 'Tampilkan lokasi saya', ikon: IKON_LOKASI,
            aksi: () => peta.locate({ setView: true, maxZoom: 16 }),
        }).addTo(peta);

        let penandaSaya;
        peta.on('locationfound', (e) => {
            if (penandaSaya) penandaSaya.remove();
            penandaSaya = L.circleMarker(e.latlng, { radius: 8, color: '#fff', weight: 3, fillColor: '#1D4ED8', fillOpacity: 1 })
                .addTo(peta).bindTooltip('Lokasi Anda');
        });
        peta.on('locationerror', () => toast(el.toast, 'Lokasi tidak dapat ditemukan. Izinkan akses lokasi pada peramban.'));
    }

    function pasangPeristiwa() {
        el.cari.addEventListener('input', debounce(() => { state.filter.cari = el.cari.value; terapkan({ fit: true }); }));
        el.cari.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
        const ubah = (sel, kunci) => sel.addEventListener('change', () => { state.filter[kunci] = sel.value; terapkan({ fit: true }); });
        ubah(el.fKec, 'kecamatan'); ubah(el.fKat, 'kategori'); ubah(el.fTgl, 'tanggal');

        el.reset.addEventListener('click', () => {
            state.filter = { cari: '', kecamatan: '', kategori: '', tanggal: '' };
            el.cari.value = ''; el.fKec.value = ''; el.fKat.value = ''; el.fTgl.value = '';
            tutupDetail();
            terapkan();
            tampilanAwal();
        });

        el.daftar.addEventListener('click', (e) => {
            const tbl = e.target.closest('[data-id]');
            if (tbl) pilih(tbl.dataset.id);
        });
        el.detail.addEventListener('click', (e) => {
            const aksi = e.target.closest('[data-aksi]');
            if (!aksi) return;
            if (aksi.dataset.aksi === 'tutup') tutupDetail();
            if (aksi.dataset.aksi === 'zoom') zoomKe(state.rekaman.find((x) => x.id === state.terpilih));
        });
        el.detail.addEventListener('error', (e) => {
            const gambar = e.target;
            if (gambar.tagName !== 'IMG') return;
            const bingkai = gambar.closest('.detail-foto');
            if (bingkai) { bingkai.classList.add('foto-kosong'); bingkai.innerHTML = '<span>Foto tidak dapat dimuat</span>'; }
        }, true);
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.terpilih) tutupDetail(); });
        peta.on('click', () => { if (state.terpilih) tutupDetail(); });

        document.querySelectorAll('[data-tampil]').forEach((b) => b.addEventListener('click', () => {
            const daftar = b.dataset.tampil === 'daftar';
            document.body.classList.toggle('tampil-daftar', daftar);
            document.querySelectorAll('[data-tampil]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        }));
    }

    /* ---------- 8. Rangkai ---------- */
    if (state.rekaman.length) {
        susunGrup();
        if (state.batas.length) buatLayerBatas();
        buatLayerObjek();

        const kec = state.grup.filter((g) => g.total > 0).map((g) => g.nama);
        const dariKec = state.grupBidang === 'kecamatan'
            ? kec : [...new Set(state.rekaman.map((r) => r.kecamatan))].sort((a, b) => a.localeCompare(b, 'id'));
        isiPilihan(el.fKec, dariKec.map((n) => ({ nilai: n, label: n })), 'Semua kecamatan');

        const kategori = [...new Set(state.rekaman.map((r) => r.kategori).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id'));
        el.blokKat.hidden = !kategori.length;
        isiPilihan(el.fKat, kategori.map((n) => ({ nilai: n, label: n })), 'Semua kategori');

        const tanggal = new Map();
        state.rekaman.forEach((r) => { if (r.tanggal.kunci) tanggal.set(r.tanggal.kunci, r.tanggal.label); });
        const tglUrut = [...tanggal.entries()].sort((a, b) => a[0].localeCompare(b[0]));
        el.fTgl.closest('label').hidden = !tglUrut.length;
        isiPilihan(el.fTgl, tglUrut.map(([k, l]) => ({ nilai: k, label: l })), 'Semua tanggal');
    } else {
        if (state.batas.length) buatLayerBatas();
        el.daftar.innerHTML = '<li class="kosong-daftar"><p><strong>Belum ada objek untuk ditampilkan.</strong></p>'
            + '<p>Lihat pesan di atas untuk memperbaiki berkas data.</p></li>';
        el.hasil.textContent = '0 objek';
        document.querySelectorAll('.filter-baris input, .filter-baris select, #cari').forEach((n) => { n.disabled = true; });
    }

    aturKontrol();
    pasangPeristiwa();
    if (seluler()) el.legDetails.open = false;
    state.rekaman.length ? terapkan() : null;
    tampilanAwal();
    tampilkanPesan(el.pesan, { galat, catatan });
    if (galat.length) document.body.classList.add('tampil-daftar'); // pada ponsel, pesan galat langsung terlihat
    el.muat.hidden = true;
    window.addEventListener('resize', debounce(() => peta.invalidateSize(), 200));
}
