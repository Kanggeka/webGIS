<?php

namespace App\Http\Controllers;

use App\Services\KonfigurasiPeta;

class BerandaController extends Controller
{
    public function index(KonfigurasiPeta $konfigurasi)
    {
        return view('beranda', [
            'judul'       => config('webgis.judul'),
            'beranda'     => config('webgis.beranda'),
            'konfigurasi' => $konfigurasi->untukKlien(),
        ]);
    }
}
