<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\SuratController;
use App\Http\Controllers\BeritaController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Rute Publik (Berita)
Route::get('/berita', [BeritaController::class, 'index']);

// Rute Autentikasi Publik (Warga)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Rute Terproteksi Laravel Sanctum (Warga Terotentikasi)
Route::middleware('auth:sanctum')->group(function () {
    
    // Profil Akun Aktif Warga
    Route::get('/user/profile', function (Request $request) {
        return response()->json([
            'success' => true,
            'user' => $request->user()
        ]);
    });

    // Pengajuan & Pelacakan E-Surat Warga
    Route::post('/surat/submit', [SuratController::class, 'submit']);
    Route::get('/surat/history', [SuratController::class, 'history']);
    Route::get('/surat/{id}/detail', [SuratController::class, 'detail']);

    // Logout Sesi
    Route::post('/logout', [AuthController::class, 'logout']);
});
