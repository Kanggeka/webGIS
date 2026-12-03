<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>@yield('judul', config('webgis.judul_singkat')) | {{ config('webgis.judul_singkat') }}</title>
    <meta name="description" content="@yield('deskripsi', config('webgis.beranda.deskripsi'))">
    <meta name="theme-color" content="#0A2F3A">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Figtree:wght@400;500;600&display=swap">
    <link rel="stylesheet" href="{{ asset('css/webgis.css') }}">
    @stack('head')
</head>
<body class="@yield('kelas_body')">
    <a class="lompat" href="#isi">Lewati ke konten utama</a>
    @include('partials.navbar')

    <main id="isi">
        @yield('konten')
    </main>

    @yield('footer')
    @stack('skrip')
</body>
</html>
