<header class="bar">
    <a class="bar-merek" href="{{ route('beranda') }}">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>
        </svg>
        <span>{{ config('webgis.judul_singkat') }}</span>
    </a>
    <nav class="bar-nav" aria-label="Navigasi utama">
        <a href="{{ route('beranda') }}" @if (request()->routeIs('beranda')) aria-current="page" @endif>Beranda</a>
        <a href="{{ route('peta') }}" @if (request()->routeIs('peta')) aria-current="page" @endif>Peta</a>
    </nav>
</header>
