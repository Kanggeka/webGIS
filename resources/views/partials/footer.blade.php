<footer class="kaki">
    <div class="wadah">
        <h2>{{ config('webgis.kredit.kelompok') }}</h2>
        <p>Dibuat oleh anggota kelompok berikut:</p>
        <table class="anggota">
            <caption class="sr-only">Daftar anggota {{ config('webgis.kredit.kelompok') }}</caption>
            <thead>
                <tr><th scope="col">No</th><th scope="col">Nama</th><th scope="col">NIM</th></tr>
            </thead>
            <tbody>
                @foreach (config('webgis.kredit.anggota') as $i => $anggota)
                    <tr>
                        <td>{{ $i + 1 }}</td>
                        <td>{{ $anggota['nama'] }}</td>
                        <td>{{ $anggota['nim'] }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</footer>
