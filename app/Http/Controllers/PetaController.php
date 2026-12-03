<?php

namespace App\Http\Controllers;

use App\Services\KonfigurasiPeta;

class PetaController extends Controller
{
    public function index(KonfigurasiPeta $konfigurasi)
    {
        return view('peta', [
            'judul'       => config('webgis.judul'),
            'konfigurasi' => $konfigurasi->untukKlien(),
        ]);
    }
}
