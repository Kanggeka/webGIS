@extends('layouts.app')

@section('judul', 'Peta interaktif')
@section('kelas_body', 'halaman-peta')

@push('head')
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
@endpush

@section('konten')
<div class="peta-halaman">

    <aside class="panel" id="panel" aria-label="Pencarian, filter, dan daftar objek">
        <div class="panel-kepala">
            <h1 class="panel-judul">Objek bersejarah dan wisata budaya</h1>

            <div role="search" class="cari">
                <label for="cari" class="sr-only">Cari nama objek</label>
                <input id="cari" type="search" placeholder="Cari nama objek" autocomplete="off">
            </div>

            <div class="filter-baris">
                <label>Kecamatan
                    <select id="filter-kecamatan"><option value="">Semua kecamatan</option></select>
                </label>
                <label id="blok-kategori" hidden>Kategori
                    <select id="filter-kategori"><option value="">Semua kategori</option></select>
                </label>
                <label>Tanggal survei
                    <select id="filter-tanggal"><option value="">Semua tanggal</option></select>
                </label>
            </div>

            <div class="hasil-baris">
                <span id="hasil-teks" aria-live="polite">Memuat data</span>
                <button id="atur-ulang" type="button" class="tautan-tombol">Atur ulang</button>
            </div>
        </div>

        <div id="pesan-data" class="pesan-data" hidden></div>
        <ul id="daftar-objek" class="daftar" aria-label="Daftar objek"></ul>
    </aside>

    <section class="peta-area" aria-label="Peta">
        <div id="peta" role="application" aria-label="Peta interaktif Kota Ambon"></div>

        <div id="memuat" class="memuat" role="status"><span class="putar"></span> Memuat peta dan data</div>

        <details id="legenda-isi" class="legenda" open>
            <summary>Legenda</summary>
            <p id="legenda-judul" class="legenda-judul"></p>
            <ul id="legenda-daftar" class="legenda-daftar"></ul>
            <p class="legenda-baris">
                <span class="lg-poligon" aria-hidden="true"></span> Batas kecamatan (GADM level 3)
            </p>
            <p class="legenda-baris legenda-catatan">Angka di kanan: objek tampil/total.</p>
        </details>

        <article id="detail" class="detail" aria-labelledby="detail-judul" hidden></article>
        <div id="toast" class="toast" role="status" hidden></div>
    </section>

    <nav class="tab-seluler" aria-label="Tampilan">
        <button type="button" data-tampil="peta" aria-pressed="true">Peta</button>
        <button type="button" data-tampil="daftar" aria-pressed="false">Daftar dan filter <span id="badge-jumlah" class="badge">0</span></button>
    </nav>
</div>
@endsection

@push('skrip')
<script type="module">
    import { mulaiPeta } from "{{ asset('js/webgis/app.js') }}";
    mulaiPeta(@json($konfigurasi));
</script>
@endpush
