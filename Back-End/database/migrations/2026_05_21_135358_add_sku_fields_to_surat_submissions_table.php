<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('surat_submissions', function (Blueprint $table) {
            $table->string('nama_usaha')->nullable();
            $table->string('jenis_usaha')->nullable();
            $table->text('lokasi_usaha')->nullable();
            $table->date('tahun_berdiri_usaha')->nullable();
            $table->string('file_lokasi_usaha')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('surat_submissions', function (Blueprint $table) {
            $table->dropColumn([
                'nama_usaha',
                'jenis_usaha',
                'lokasi_usaha',
                'tahun_berdiri_usaha',
                'file_lokasi_usaha'
            ]);
        });
    }
};
