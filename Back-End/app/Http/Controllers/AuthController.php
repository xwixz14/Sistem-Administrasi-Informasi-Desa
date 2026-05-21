<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    /**
     * Registrasi Akun Warga Baru
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nik' => 'required|string|min:10|max:20|unique:users,nik',
            'nomor_kk' => 'required|string|min:10|max:20',
            'name' => 'required|string|max:255',
            'password' => 'required|string|min:6',
            'jenis_kelamin' => 'required|in:Laki-laki,Perempuan',
            'tanggal_lahir' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal!',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([
            'nik' => $request->nik,
            'nomor_kk' => $request->nomor_kk,
            'name' => $request->name,
            'password' => $request->password, // Password otomatis di-hash oleh casting Eloquent
            'jenis_kelamin' => $request->jenis_kelamin,
            'tanggal_lahir' => $request->tanggal_lahir,
            'role' => 'warga',
            'is_verified' => true,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Registrasi warga berhasil!',
            'token' => $token,
            'user' => $user
        ], 201);
    }

    /**
     * Login Warga Menggunakan NIK & Password
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nik' => 'required|string|min:10|max:20',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Format NIK atau Password salah!',
                'errors' => $validator->errors()
            ], 422);
        }

        // Cari warga berdasarkan NIK
        $user = User::where('nik', $request->nik)->first();

        // Verifikasi keberadaan user dan kecocokan password
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'NIK atau Password Anda salah!'
            ], 401);
        }

        // Buat token baru
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Selamat datang kembali, ' . $user->name,
            'token' => $token,
            'user' => $user
        ], 200);
    }

    /**
     * Logout Warga (Revoke Token)
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Berhasil keluar, token dicabut.'
        ], 200);
    }
}
