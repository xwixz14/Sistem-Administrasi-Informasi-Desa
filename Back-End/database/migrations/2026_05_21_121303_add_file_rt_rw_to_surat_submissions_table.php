<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public static ?string $file_rt_rw = 'file_rt_rw';

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('surat_submissions', function (Blueprint $table) {
            $table->string('file_rt_rw')->nullable()->after('keperluan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('surat_submissions', function (Blueprint $table) {
            $table->dropColumn('file_rt_rw');
        });
    }
};
