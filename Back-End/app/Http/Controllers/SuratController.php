<?php

namespace App\Http\Controllers;

use App\Models\SuratSubmission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class SuratController extends Controller
{
    /**
     * Mengajukan Surat Kependudukan Baru (Warga)
     */
    public function submit(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'jenis_surat' => 'required|string|in:domisili,keterangan_usaha,pengantar_rt_rw',
            'keperluan' => 'required|string|min:10',
            'file_ktp' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048',
            'file_kk' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048',
            'file_rt_rw' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048',
            'nama_usaha' => 'nullable|string|max:255',
            'jenis_usaha' => 'nullable|string|max:255',
            'lokasi_usaha' => 'nullable|string',
            'tahun_berdiri_usaha' => 'nullable|date',
            'file_lokasi_usaha' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Format pengisian salah atau berkas terlalu besar!',
                'errors' => $validator->errors()
            ], 422);
        }

        $fileKtpPath = null;
        $fileKkPath = null;
        $fileRtRwPath = null;

        // Simpan File KTP jika ada
        if ($request->hasFile('file_ktp')) {
            $fileKtpPath = $request->file('file_ktp')->store('surat/ktp', 'public');
        }

        // Simpan File KK jika ada
        if ($request->hasFile('file_kk')) {
            $fileKkPath = $request->file('file_kk')->store('surat/kk', 'public');
        }

        // Simpan File RT/RW jika ada
        if ($request->hasFile('file_rt_rw')) {
            $fileRtRwPath = $request->file('file_rt_rw')->store('surat/rt_rw', 'public');
        }

        // Simpan File Lokasi Usaha jika ada
        $fileLokasiUsahaPath = null;
        if ($request->hasFile('file_lokasi_usaha')) {
            $fileLokasiUsahaPath = $request->file('file_lokasi_usaha')->store('surat/lokasi_usaha', 'public');
        }

        // Simpan data pengajuan surat ke database
        $submission = SuratSubmission::create([
            'user_id' => $request->user()->id,
            'jenis_surat' => $request->jenis_surat,
            'keperluan' => $request->keperluan,
            'status' => 'diproses',
            'file_ktp' => $fileKtpPath,
            'file_kk' => $fileKkPath,
            'file_rt_rw' => $fileRtRwPath,
            'nama_usaha' => $request->nama_usaha,
            'jenis_usaha' => $request->jenis_usaha,
            'lokasi_usaha' => $request->lokasi_usaha,
            'tahun_berdiri_usaha' => $request->tahun_berdiri_usaha,
            'file_lokasi_usaha' => $fileLokasiUsahaPath,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pengajuan surat berhasil dikirim! Silakan tunggu verifikasi admin.',
            'data' => $submission
        ], 201);
    }

    /**
     * Melihat Riwayat Pengajuan Surat Milik Warga yang Login
     */
    public function history(Request $request)
    {
        $submissions = SuratSubmission::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Tambahkan URL gambar penuh untuk mempermudah frontend merender file
        $submissions->map(function ($item) {
            $item->file_ktp_url = $item->file_ktp ? asset('storage/' . $item->file_ktp) : null;
            $item->file_kk_url = $item->file_kk ? asset('storage/' . $item->file_kk) : null;
            $item->file_rt_rw_url = $item->file_rt_rw ? asset('storage/' . $item->file_rt_rw) : null;
            $item->file_lokasi_usaha_url = $item->file_lokasi_usaha ? asset('storage/' . $item->file_lokasi_usaha) : null;
            return $item;
        });

        return response()->json([
            'success' => true,
            'data' => $submissions
        ], 200);
    }

    /**
     * Melihat Detail Satu Pengajuan Surat
     */
    public function detail(Request $request, $id)
    {
        $submission = SuratSubmission::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->first();

        if (!$submission) {
            return response()->json([
                'success' => false,
                'message' => 'Data pengajuan surat tidak ditemukan!'
            ], 404);
        }

        $submission->file_ktp_url = $submission->file_ktp ? asset('storage/' . $submission->file_ktp) : null;
        $submission->file_kk_url = $submission->file_kk ? asset('storage/' . $submission->file_kk) : null;
        $submission->file_rt_rw_url = $submission->file_rt_rw ? asset('storage/' . $submission->file_rt_rw) : null;
        $submission->file_lokasi_usaha_url = $submission->file_lokasi_usaha ? asset('storage/' . $submission->file_lokasi_usaha) : null;

        return response()->json([
            'success' => true,
            'data' => $submission
        ], 200);
    }
}
