<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SuratSubmission extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'user_id',
        'jenis_surat',
        'status',
        'keperluan',
        'nomor_surat',
        'keterangan_penolakan',
        'file_ktp',
        'file_kk',
        'file_rt_rw',
        'tgl_verifikasi',
        'nama_usaha',
        'jenis_usaha',
        'lokasi_usaha',
        'tahun_berdiri_usaha',
        'file_lokasi_usaha',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'tgl_verifikasi' => 'datetime',
    ];

    /**
     * Get the citizen user that submitted the letter.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
