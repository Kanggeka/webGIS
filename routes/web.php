<?php

use App\Http\Controllers\BerandaController;
use App\Http\Controllers\PetaController;
use Illuminate\Support\Facades\Route;

Route::get('/', [BerandaController::class, 'index'])->name('beranda');
Route::get('/peta', [PetaController::class, 'index'])->name('peta');
