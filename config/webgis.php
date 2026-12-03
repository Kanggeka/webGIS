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
        'kategori'  => ['Kategori', 'Jenis', 'Kelompok', 'Tipe'],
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

    // Warna penanda, dipakai berurutan untuk tiap kecamatan (atau kategori jika tersedia).
    'warna'            => ['#0F766E', '#B45309', '#6D28D9', '#BE123C', '#1D4ED8', '#4D7C0F', '#0E7490', '#A16207'],
    'warna_luar_batas' => '#64748B',
];
