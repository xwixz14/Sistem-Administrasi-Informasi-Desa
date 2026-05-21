<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\SuratSubmission;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. BUAT AKUN WARGA DEFAULT (Nabila - Sesuai NIK screenshot)
        $warga = User::create([
            'nik' => '1879025805000001',
            'nomor_kk' => '1801020304050608',
            'name' => 'Nabila',
            'password' => 'password', // Otomatis di-hash oleh casting Eloquent
            'jenis_kelamin' => 'Perempuan',
            'tanggal_lahir' => '2000-05-18',
            'role' => 'warga',
            'is_verified' => true,
        ]);

        // 2. BUAT AKUN ADMIN/STAF DESA (Petugas Verifikasi dengan email: admin@gmail.com & Password: admin)
        $admin = User::create([
            'nik' => 'admin',
            'email' => 'admin@gmail.com',
            'nomor_kk' => '1970010123456780',
            'name' => 'Staf Admin Desa',
            'password' => 'admin', // Otomatis di-hash oleh casting Eloquent
            'jenis_kelamin' => 'Laki-laki',
            'tanggal_lahir' => '1985-08-17',
            'role' => 'admin',
            'is_verified' => true,
        ]);

        // 3. BUAT DATA PENGASIAN SURAT SIMULASI (Untuk pengujian visual)
        
        // A. Surat Diproses (Antrean Baru)
        SuratSubmission::create([
            'user_id' => $warga->id,
            'jenis_surat' => 'domisili',
            'status' => 'diproses',
            'keperluan' => 'Pengurusan pindah domisili sementara untuk kebutuhan melamar lowongan kerja BUMN.',
            'nomor_surat' => null,
            'keterangan_penolakan' => null,
            'file_ktp' => 'surat/ktp/demo_ktp.png',
            'file_kk' => 'surat/kk/demo_kk.png',
            'file_rt_rw' => 'surat/rt_rw/demo_rt_rw.png',
            'tgl_verifikasi' => null,
        ]);

        // B. Surat Selesai (Telah Disetujui)
        SuratSubmission::create([
            'user_id' => $warga->id,
            'jenis_surat' => 'keterangan_usaha',
            'status' => 'selesai',
            'keperluan' => 'Syarat pengajuan modal tambahan KUR Bank Rakyat Indonesia (BRI) untuk perluasan warung kelontong.',
            'nomor_surat' => '140/012/KDS-HN/2026',
            'keterangan_penolakan' => null,
            'file_ktp' => 'surat/ktp/demo_ktp.png',
            'file_kk' => 'surat/kk/demo_kk.png',
            'file_rt_rw' => 'surat/rt_rw/demo_rt_rw.png',
            'tgl_verifikasi' => now()->subDay(),
        ]);

        // C. Surat Ditolak (Butuh Koreksi Berkas)
        SuratSubmission::create([
            'user_id' => $warga->id,
            'jenis_surat' => 'pengantar_rt_rw',
            'status' => 'ditolak',
            'keperluan' => 'Pengurusan surat nikah resmi di tingkat KUA Kecamatan.',
            'nomor_surat' => null,
            'keterangan_penolakan' => 'Pengajuan ditolak karena foto berkas Kartu Keluarga buram, terpotong, dan tidak terbaca dengan jelas oleh petugas. Silakan ajukan kembali dengan berkas baru.',
            'file_ktp' => 'surat/ktp/demo_ktp.png',
            'file_kk' => 'surat/kk/demo_kk.png',
            'file_rt_rw' => 'surat/rt_rw/demo_rt_rw.png',
            'tgl_verifikasi' => now()->subDays(2),
        ]);
    }
}
