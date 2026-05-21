<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

// Redirect otomatis dari halaman utama ke Dashboard Filament Admin Desa
Route::get('/', function () {
    return redirect('/admin');
});
