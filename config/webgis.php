<?php

/*
|--------------------------------------------------------------------------
| Konfigurasi WebGIS Warisan Budaya Kota Ambon
|--------------------------------------------------------------------------
| Semua nama berkas, nama kolom (atribut), dan tampilan peta diatur di sini.
| Jika GeoJSON hasil ekspor QGIS memakai nama kolom berbeda, cukup tambahkan
| nama kolom tersebut ke daftar kandidat pada 'bidang_objek'. Tidak perlu
| mengubah kode JavaScript.
*/

return [

    'judul'         => 'Pemetaan Lokasi Bangunan Bersejarah dan Wisata Budaya di Kota Ambon',
    'judul_singkat' => 'WebGIS Warisan Budaya Ambon',
    'judul_navbar'  => 'WEBGIS Pemetaan Lokasi Bangunan Bersejarah dan Wisata Budaya di Kota Ambon',

    // Kredit kelompok (ditampilkan di footer beranda).
    'kredit' => [
        'kelompok' => 'Kelompok 3 SIG',
        'anggota'  => [
            ['nama' => 'Abram Yoelando Muskita',    'nim' => '13230940**'],
            ['nama' => 'Alfian Elly',               'nim' => '1323094057'],
            ['nama' => 'Khayra Arine Septiana Yusuf', 'nim' => '1323094073'],
            ['nama' => 'Steve Imanuel Titihalawa',  'nim' => '1323094076'],
            ['nama' => 'Devi Anggraini Toiba',      'nim' => '1323094081'],
            ['nama' => 'Oktovina Aitonam',          'nim' => '1323094079'],
            ['nama' => 'Windi Lestari',             'nim' => '1323094074'],
            ['nama' => 'Sarlency Sahusilawane',     'nim' => '1323094063'],
            ['nama' => 'Fikar',                     'nim' => '1323094058'],
        ],
    ],

    // Teks beranda. Ubah sesuai kebutuhan penelitian Anda.
    'beranda' => [
        'deskripsi' => 'Peta interaktif yang memuat lokasi bangunan bersejarah dan wisata budaya '
            . 'di Kota Ambon, disusun dari titik koordinat hasil survei lapangan yang diolah di QGIS '
            . 'dan ditampilkan di atas batas wilayah kecamatan.',
        'pengantar' => [
            'Kota Ambon menyimpan banyak jejak sejarah dan budaya Maluku, mulai dari benteng, monumen, '
            . 'taman makam pahlawan, hingga rumah adat dan tempat ibadah. Lokasi-lokasi ini tersebar di '
            . 'beberapa kecamatan dan belum selalu mudah ditemukan oleh pengunjung maupun peneliti.',
            'Penelitian ini memetakan lokasi-lokasi tersebut ke dalam satu peta web. Setiap objek dicatat '
            . 'dengan nama, alamat, dan koordinatnya, lalu dapat dicari dan disaring berdasarkan wilayah.',
        ],
    ],

    // Berkas data spasial (relatif terhadap folder public/).
    'berkas' => [
        'objek' => [
            'path'   => 'data/objek_wisata_ambon.geojson',
            'label'  => 'Objek survei (hasil pengolahan QGIS)',
            'format' => 'GeoJSON FeatureCollection, sistem koordinat WGS 84 (EPSG:4326), geometri titik',
        ],
        'batas' => [
            'path'   => 'data/batas_kecamatan_ambon.geojson',
            'label'  => 'Batas administrasi kecamatan (GADM level 3)',
            'format' => 'GeoJSON FeatureCollection, WGS 84 (EPSG:4326), geometri Polygon/MultiPolygon',
        ],
    ],

    // Informasi tambahan opsional (latar belakang + foto). Boleh tidak ada; peta tetap berjalan.
    'tambahan' => [
        'path'        => 'data/info_tambahan.json',
        'folder_foto' => 'images/objek',
    ],

    /*
    | Pemetaan atribut objek survei. Setiap kunci berisi daftar nama kolom yang
    | mungkin ada di GeoJSON (huruf besar/kecil tidak dibedakan). Kolom pertama
    | yang ditemukan dan terisi akan dipakai. Kolom yang tidak ada di data akan
    | disembunyikan otomatis; atribut lain di luar daftar ini tetap ditampilkan
    | di panel informasi.
    */
    'bidang_objek' => [
        'nomor'     => ['No', 'Nomor', 'ID', 'FID'],
        'nama'      => ['Nama Tempat', 'Nama_Tempat', 'Nama', 'name', 'NAMA_OBJEK'],
        'kategori'  => ['Kategori', 'Jenis Objek', 'Jenis', 'Kelompok', 'Tipe'],
        'alamat'    => ['Alamat', 'Lokasi'],
        'deskripsi' => ['Deskripsi', 'Keterangan', 'Uraian'],
        'kecamatan' => ['Kecamatan'],
        'tanggal'   => ['Tanggal'],
        'waktu'     => ['Waktu'],
    ],

    // Kolom pada GeoJSON GADM level 3.
    'bidang_batas' => [
        'kecamatan' => ['NAME_3'],
        'kota'      => ['NAME_2'],
        'provinsi'  => ['NAME_1'],
        'jenis'     => ['TYPE_3'],
        'kode'      => ['CC_3'],
    ],

    // Dipakai oleh `php artisan webgis:siapkan` untuk menyaring GADM.
    'gadm' => [
        'kolom_kota' => 'NAME_2',
        'nilai_kota' => 'Ambon',
    ],

    'peta' => [
        'pusat'     => [-3.70, 128.18],
        'zoom'      => 12,
        'zoom_min'  => 9,
        'zoom_maks' => 19,
    ],

    /*
    | Kategori objek dan simbolnya, mengikuti legenda peta tematik QGIS (urutan = urutan legenda).
    | bentuk: kotak | segilima | lingkaran | belah-ketupat | segitiga | bintang
    | Nilai kolom Kategori pada GeoJSON dicocokkan dengan 'nama' (huruf besar/kecil dan spasi diabaikan).
    */
    'kategori_judul' => 'Jenis Objek',
    'kategori' => [
        ['nama' => 'Bangunan Bersejarah',                'warna' => '#A62226', 'bentuk' => 'kotak'],
        ['nama' => 'Situs Sejarah',                      'warna' => '#4A4A4A', 'bentuk' => 'segilima'],
        ['nama' => 'Monumen',                            'warna' => '#E8930C', 'bentuk' => 'lingkaran'],
        ['nama' => 'Tempat Adat',                        'warna' => '#2272B8', 'bentuk' => 'belah-ketupat'],
        ['nama' => 'Tempat Ibadah',                      'warna' => '#7A4EA3', 'bentuk' => 'segitiga'],
        ['nama' => 'Lainnya (Wisata Budaya & Alam)',     'warna' => '#2E8B57', 'bentuk' => 'bintang'],
    ],
    // Untuk objek yang kolom Kategorinya kosong.
    'kategori_tanpa' => ['nama' => 'Belum dikategorikan', 'warna' => '#64748B', 'bentuk' => 'lingkaran'],

    // Warna latar poligon kecamatan (terpisah dari warna kategori agar tidak tertukar).
    // Dipakai berurutan menurut nama kecamatan.
    'warna_kecamatan' => ['#2A9D8F', '#C9A227', '#6C8EBF', '#D98C9F', '#8FB35E', '#9B8BC4', '#5FB0C4', '#C98D6A'],

    // Warna penanda, dipakai berurutan untuk tiap kecamatan (atau kategori jika tersedia).
    'warna'            => ['#0F766E', '#B45309', '#6D28D9', '#BE123C', '#1D4ED8', '#4D7C0F', '#0E7490', '#A16207'],
    'warna_luar_batas' => '#64748B',
];
