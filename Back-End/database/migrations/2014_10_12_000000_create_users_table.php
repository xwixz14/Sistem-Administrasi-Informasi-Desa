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
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('nik', 16)->unique(); /* NIK 16 digit sebagai pengenal unik login */
            $table->string('email')->nullable()->unique(); /* Kolom email opsional khusus admin */
            $table->string('nomor_kk', 16);
            $table->string('name');
            $table->string('password');
            $table->enum('jenis_kelamin', ['Laki-laki', 'Perempuan']);
            $table->date('tanggal_lahir');
            $table->enum('role', ['warga', 'admin'])->default('warga'); /* Pembagian hak akses */
            $table->boolean('is_verified')->default(true);
            $table->rememberToken();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
