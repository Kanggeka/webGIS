<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

/**
 * Menyiapkan berkas GeoJSON untuk WebGIS.
 *
 *  php artisan webgis:siapkan --csv=storage/app/titik.csv
 *  php artisan webgis:siapkan --gadm=storage/app/gadm41_IDN_3.json
 *
 * --csv  : mengubah CSV titik (kolom Latitude & Longitude) menjadi GeoJSON titik.
 * --gadm : menyaring GADM level 3 seluruh Indonesia menjadi kecamatan satu kota.
 * Keduanya boleh dipakai sekaligus. Berkas keluaran mengikuti config/webgis.php.
 */
class SiapkanDataWebgis extends Command
{
    protected $signature = 'webgis:siapkan
        {--csv= : Jalur berkas CSV titik objek}
        {--gadm= : Jalur berkas GeoJSON GADM level 3}
        {--kota= : Nilai kolom kota GADM yang diambil (bawaan dari config)}
        {--lat=Latitude : Nama kolom lintang pada CSV}
        {--lon=Longitude : Nama kolom bujur pada CSV}';

    protected $description = 'Ubah CSV titik menjadi GeoJSON dan/atau saring batas kecamatan dari GADM level 3';

    public function handle(): int
    {
        $csv  = $this->option('csv');
        $gadm = $this->option('gadm');

        if (!$csv && !$gadm) {
            $this->error('Berikan setidaknya salah satu opsi: --csv=... atau --gadm=...');
            return self::FAILURE;
        }

        $status = self::SUCCESS;

        if ($csv && $this->siapkanObjek($csv) === self::FAILURE) {
            $status = self::FAILURE;
        }
        if ($gadm && $this->siapkanBatas($gadm) === self::FAILURE) {
            $status = self::FAILURE;
        }

        return $status;
    }

    private function siapkanObjek(string $jalur): int
    {
        if (!is_file($jalur)) {
            $this->error("Berkas CSV tidak ditemukan: {$jalur}");
            return self::FAILURE;
        }

        $kolomLat = $this->option('lat');
        $kolomLon = $this->option('lon');

        $isi = file_get_contents($jalur);
        $isi = preg_replace('/^\xEF\xBB\xBF/', '', $isi); // buang BOM UTF-8
        $baris = preg_split('/\r\n|\n|\r/', trim($isi));
        $pemisah = substr_count($baris[0], ';') > substr_count($baris[0], ',') ? ';' : ',';

        $kepala = array_map('trim', str_getcsv(array_shift($baris), $pemisah));

        $idxLat = array_search($kolomLat, $kepala, true);
        $idxLon = array_search($kolomLon, $kepala, true);

        if ($idxLat === false || $idxLon === false) {
            $this->error("Kolom '{$kolomLat}' dan/atau '{$kolomLon}' tidak ada. Kolom tersedia: " . implode(', ', $kepala));
            $this->line('Gunakan --lat=NamaKolom --lon=NamaKolom jika nama kolom berbeda.');
            return self::FAILURE;
        }

        $fitur = [];
        $dilewati = 0;

        foreach ($baris as $no => $teks) {
            if (trim($teks) === '') {
                continue;
            }
            $sel = str_getcsv($teks, $pemisah);
            $lat = isset($sel[$idxLat]) ? str_replace(',', '.', trim($sel[$idxLat])) : '';
            $lon = isset($sel[$idxLon]) ? str_replace(',', '.', trim($sel[$idxLon])) : '';

            if (!is_numeric($lat) || !is_numeric($lon) || abs((float) $lat) > 90 || abs((float) $lon) > 180) {
                $dilewati++;
                $this->warn('Baris data ke-' . ($no + 1) . ' dilewati: koordinat tidak valid.');
                continue;
            }

            $sifat = [];
            foreach ($kepala as $i => $nama) {
                if ($i === $idxLat || $i === $idxLon || $nama === '') {
                    continue;
                }
                $nilai = isset($sel[$i]) ? trim($sel[$i]) : '';
                $sifat[$nama] = $nilai === '' ? null : $nilai;
            }

            $fitur[] = [
                'type'       => 'Feature',
                'properties' => $sifat,
                'geometry'   => ['type' => 'Point', 'coordinates' => [(float) $lon, (float) $lat]],
            ];
        }

        $keluaran = public_path(config('webgis.berkas.objek.path'));
        $this->tulis($keluaran, 'objek_wisata_ambon', $fitur);
        $this->info(count($fitur) . " objek ditulis ke {$keluaran}" . ($dilewati ? " ({$dilewati} baris dilewati)" : ''));

        return self::SUCCESS;
    }

    private function siapkanBatas(string $jalur): int
    {
        if (!is_file($jalur)) {
            $this->error("Berkas GADM tidak ditemukan: {$jalur}");
            return self::FAILURE;
        }

        ini_set('memory_limit', '1G'); // GADM level 3 seluruh Indonesia sekitar 13 MB

        $data = json_decode(file_get_contents($jalur), true);
        if (!is_array($data) || ($data['type'] ?? null) !== 'FeatureCollection') {
            $this->error('Berkas GADM bukan GeoJSON FeatureCollection yang valid.');
            return self::FAILURE;
        }

        $kolom  = config('webgis.gadm.kolom_kota');
        $nilai  = $this->option('kota') ?: config('webgis.gadm.nilai_kota');
        $normal = fn ($s) => strtolower(preg_replace('/\s+/', '', (string) $s));

        $terpilih = array_values(array_filter(
            $data['features'] ?? [],
            fn ($f) => $normal($f['properties'][$kolom] ?? '') === $normal($nilai)
        ));

        if (!$terpilih) {
            $this->error("Tidak ada fitur dengan {$kolom} = '{$nilai}'. Periksa ejaan atau gunakan --kota=.");
            return self::FAILURE;
        }

        $keluaran = public_path(config('webgis.berkas.batas.path'));
        $this->tulis($keluaran, 'batas_kecamatan_ambon', $terpilih);
        $this->info(count($terpilih) . " kecamatan ditulis ke {$keluaran}");

        return self::SUCCESS;
    }

    private function tulis(string $jalur, string $nama, array $fitur): void
    {
        if (!is_dir(dirname($jalur))) {
            mkdir(dirname($jalur), 0755, true);
        }

        file_put_contents($jalur, json_encode([
            'type'     => 'FeatureCollection',
            'name'     => $nama,
            'features' => $fitur,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
    }
}
