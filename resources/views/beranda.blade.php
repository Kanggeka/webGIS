@extends('layouts.app')

@section('judul', 'Beranda')

@section('konten')
<section class="hero">
    <div class="wadah hero-isi">
        <div class="hero-teks">
            <h1>{{ $judul }}</h1>
            <p class="hero-deskripsi">{{ $beranda['deskripsi'] }}</p>
            <div class="hero-aksi">
                <a class="tombol tombol-emas" href="{{ route('peta') }}">Buka peta interaktif</a>
                <a class="tombol tombol-garis" href="#pengantar">Baca pengantar</a>
            </div>
        </div>
        <figure class="hero-gambar">
            <div id="ilustrasi-peta" class="ilustrasi-peta"></div>
            <figcaption id="keterangan-peta"></figcaption>
        </figure>
    </div>
</section>

<section class="bagian" id="pengantar">
    <div class="wadah dua-kolom">
        <h2>Pengantar</h2>
        <div class="teks-baca">
            @foreach ($beranda['pengantar'] as $paragraf)
                <p>{{ $paragraf }}</p>
            @endforeach
        </div>
    </div>
</section>

<section class="bagian bagian-terang">
    <div class="wadah dua-kolom">
        <h2>Yang dapat Anda lakukan di peta</h2>
        <dl class="fitur">
            <div><dt>Melihat sebaran objek</dt><dd>Semua titik hasil survei tampil di atas batas kecamatan, dengan warna penanda yang dijelaskan pada legenda.</dd></div>
            <div><dt>Membuka informasi objek</dt><dd>Pilih penanda atau item pada daftar untuk melihat nama, alamat, kecamatan, waktu survei, dan koordinat.</dd></div>
            <div><dt>Mencari dan menyaring</dt><dd>Cari berdasarkan nama, lalu saring menurut kecamatan atau tanggal survei. Peta dan daftar ikut berubah.</dd></div>
            <div><dt>Berganti peta dasar</dt><dd>Pilih peta jalan, peta terang, atau citra satelit, dan nyalakan atau matikan lapisan batas wilayah.</dd></div>
        </dl>
    </div>
</section>

<section class="bagian">
    <div class="wadah dua-kolom">
        <h2>Cara menggunakan</h2>
        <ol class="langkah">
            <li>Buka halaman <a href="{{ route('peta') }}">Peta</a>. Di ponsel, gunakan tab Peta dan Daftar di bagian bawah.</li>
            <li>Ketik nama objek pada kotak pencarian, atau pilih kecamatan dan tanggal survei untuk menyaring.</li>
            <li>Pilih penanda di peta atau satu item di daftar. Kartu informasi akan muncul.</li>
            <li>Tekan Atur ulang untuk kembali menampilkan seluruh objek.</li>
        </ol>
    </div>
</section>

<section class="bagian bagian-terang">
    <div class="wadah dua-kolom">
        <h2>Sumber data</h2>
        <dl class="sumber">
            @foreach ($konfigurasi['berkas'] as $b)
                <div>
                    <dt>{{ $b['label'] }}</dt>
                    <dd><code>{{ $b['path'] }}</code>
                        @if ($b['ada'])
                            <span class="status status-ada">Tersedia, {{ $b['ukuranKb'] }} KB</span>
                        @else
                            <span class="status status-hilang">Berkas belum ditemukan</span>
                        @endif
                    </dd>
                </div>
            @endforeach
        </dl>
    </div>
</section>
@endsection

@section('footer')
    @include('partials.footer')
@endsection

@push('skrip')
<script type="module">
    import { mulaiBeranda } from "{{ asset('js/webgis/beranda.js') }}";
    mulaiBeranda(@json($konfigurasi));
</script>
@endpush
