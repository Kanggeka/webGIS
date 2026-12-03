/* Memuat GeoJSON dan menyusun pesan galat yang informatif. */

export class GalatData extends Error {
    constructor(kode, judul, penyebab, sumber, saran) {
        super(penyebab);
        this.kode = kode;
        this.judul = judul;
        this.penyebab = penyebab;
        this.sumber = sumber;
        this.saran = saran;
    }
}

/**
 * @param {{label:string,nama:string,path:string,url:string,format:string,ada:boolean}} sumber
 * @returns {Promise<{data:object, dilewati:number}>}
 */
export async function muatGeoJSON(sumber) {
    const judul = `${sumber.label} tidak dapat ditampilkan`;

    if (sumber.ada === false) {
        throw new GalatData('tidak-ditemukan', judul,
            `Berkas ${sumber.nama} tidak ditemukan di server.`, sumber,
            'Simpan berkas GeoJSON hasil ekspor QGIS di lokasi tersebut, atau ubah nama berkas pada config/webgis.php.');
    }

    let respons;
    try {
        respons = await fetch(sumber.url, { cache: 'no-cache' });
    } catch (e) {
        throw new GalatData('jaringan', judul,
            'Permintaan ke server gagal. Periksa koneksi atau pastikan server Laravel masih berjalan.', sumber,
            'Muat ulang halaman setelah server aktif.');
    }

    if (!respons.ok) {
        throw new GalatData(respons.status === 404 ? 'tidak-ditemukan' : 'http', judul,
            respons.status === 404
                ? `Berkas ${sumber.nama} tidak ditemukan (HTTP 404).`
                : `Server menjawab dengan kode HTTP ${respons.status}.`, sumber,
            'Pastikan berkas berada di folder public/data/ dan dapat dibuka dari peramban.');
    }

    let data;
    try {
        data = JSON.parse(await respons.text());
    } catch (e) {
        throw new GalatData('json-rusak', judul,
            `Isi ${sumber.nama} bukan JSON yang valid (${e.message}).`, sumber,
            'Ekspor ulang dari QGIS dengan format GeoJSON, lalu periksa berkas di geojson.io.');
    }

    if (data && data.type === 'Feature') {
        data = { type: 'FeatureCollection', features: [data] };
    }
    if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
        throw new GalatData('bukan-geojson', judul,
            `${sumber.nama} adalah JSON, tetapi bukan GeoJSON FeatureCollection.`, sumber,
            'Di QGIS gunakan Ekspor > Simpan Fitur Sebagai > format GeoJSON.');
    }

    const fitur = data.features.filter((f) => f && f.geometry && f.geometry.coordinates !== undefined
        || (f && f.geometry && f.geometry.type === 'GeometryCollection'));
    const dilewati = data.features.length - fitur.length;

    if (!fitur.length) {
        throw new GalatData('kosong', judul,
            `${sumber.nama} tidak memiliki fitur dengan geometri.`, sumber,
            'Periksa apakah layer yang diekspor berisi data dan memiliki geometri.');
    }

    return { data: { ...data, features: fitur }, dilewati };
}

/** Informasi tambahan bersifat opsional: kegagalan memuat tidak boleh mengganggu peta. */
export async function muatTambahan(tambahan) {
    if (!tambahan || !tambahan.ada) return [];
    try {
        const respons = await fetch(tambahan.url, { cache: 'no-cache' });
        if (!respons.ok) return [];
        const data = await respons.json();
        return Array.isArray(data.objek) ? data.objek : [];
    } catch (e) {
        return [];
    }
}
