<?php

namespace App\Services;

/**
 * Menyusun konfigurasi yang dikirim ke JavaScript, termasuk status
 * keberadaan tiap berkas GeoJSON di folder public/.
 */
class KonfigurasiPeta
{
    public function untukKlien(): array
    {
        $berkas = [];

        foreach (config('webgis.berkas') as $kunci => $b) {
            $lokasi = public_path($b['path']);
            $ada = is_file($lokasi);

            $berkas[$kunci] = [
                'kunci'    => $kunci,
                'label'    => $b['label'],
                'nama'     => basename($b['path']),
                'path'     => 'public/' . $b['path'],
                'url'      => asset($b['path']),
                'format'   => $b['format'],
                'ada'      => $ada,
                'ukuranKb' => $ada ? round(filesize($lokasi) / 1024, 1) : null,
            ];
        }

        $t = config('webgis.tambahan');
        $tambahan = [
            'ada'      => is_file(public_path($t['path'])),
            'url'      => asset($t['path']),
            'urlFoto'  => asset($t['folder_foto']),
        ];

        return [
            'berkas'      => $berkas,
            'tambahan'    => $tambahan,
            'bidangObjek' => config('webgis.bidang_objek'),
            'bidangBatas' => config('webgis.bidang_batas'),
            'peta'        => config('webgis.peta'),
            'warna'       => config('webgis.warna'),
            'warnaKecamatan' => config('webgis.warna_kecamatan'),
            'kategori'    => config('webgis.kategori'),
            'kategoriJudul' => config('webgis.kategori_judul'),
            'kategoriTanpa' => config('webgis.kategori_tanpa'),
            'warnaLuar'   => config('webgis.warna_luar_batas'),
        ];
    }
}
