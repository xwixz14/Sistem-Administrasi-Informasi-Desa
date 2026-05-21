<?php

namespace App\Filament\Resources;

use App\Filament\Resources\SuratSubmissionResource\Pages;
use App\Models\SuratSubmission;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Forms\Get;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Notifications\Notification;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\HtmlString;

class SuratSubmissionResource extends Resource
{
    protected static ?string $model = SuratSubmission::class;

    protected static ?string $navigationIcon = 'heroicon-o-document-check';

    protected static ?string $navigationLabel = 'Verifikasi E-Surat';

    protected static ?string $modelLabel = 'Pengajuan Surat';

    protected static ?string $pluralModelLabel = 'Pengajuan Surat';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Grid::make(3)
                    ->schema([
                        // Kolom Kiri & Tengah (Span 2) - Informasi & Dokumen Persyaratan
                        Forms\Components\Group::make([
                            // Section 1: Informasi Pemohon & Surat
                            Forms\Components\Section::make('Informasi Pemohon & Detail Pengajuan')
                                ->description('Detail data kependudukan dan keperluan warga yang mengajukan surat.')
                                ->schema([
                                    Forms\Components\Grid::make(2)
                                        ->schema([
                                            Forms\Components\Placeholder::make('nama_warga')
                                                ->label('Nama Lengkap Warga')
                                                ->content(fn (?SuratSubmission $record) => $record?->user?->name ?? '-'),
                                            Forms\Components\Placeholder::make('nik_warga')
                                                ->label('NIK Kependudukan')
                                                ->content(fn (?SuratSubmission $record) => $record?->user?->nik ?? '-'),
                                            Forms\Components\Placeholder::make('kk_warga')
                                                ->label('Nomor Kartu Keluarga (KK)')
                                                ->content(fn (?SuratSubmission $record) => $record?->user?->nomor_kk ?? '-'),
                                            Forms\Components\Placeholder::make('jenis_surat_label')
                                                ->label('Jenis Surat Yang Diajukan')
                                                ->content(fn (?SuratSubmission $record) => match($record?->jenis_surat) {
                                                    'domisili' => 'Surat Keterangan Domisili',
                                                    'keterangan_usaha' => 'Surat Keterangan Usaha',
                                                    'pengantar_rt_rw' => 'Surat Pengantar RT/RW',
                                                    default => ucfirst(str_replace('_', ' ', $record?->jenis_surat ?? ''))
                                                }),
                                        ]),
                                    Forms\Components\Placeholder::make('keperluan')
                                        ->label('Tujuan / Keperluan / Keterangan Tambahan')
                                        ->content(fn (?SuratSubmission $record) => $record?->keperluan ?? '-'),
                                ])->collapsible(),

                            // Section 1.5: Data Usaha (Khusus SKU)
                            Forms\Components\Section::make('Data Usaha')
                                ->description('Informasi usaha warga untuk Surat Keterangan Usaha.')
                                ->visible(fn (?SuratSubmission $record) => $record?->jenis_surat === 'keterangan_usaha')
                                ->schema([
                                    Forms\Components\Grid::make(2)
                                        ->schema([
                                            Forms\Components\Placeholder::make('nama_usaha')
                                                ->label('Nama Usaha')
                                                ->content(fn (?SuratSubmission $record) => $record?->nama_usaha ?? '-'),
                                            Forms\Components\Placeholder::make('jenis_usaha')
                                                ->label('Jenis Usaha')
                                                ->content(fn (?SuratSubmission $record) => $record?->jenis_usaha ?? '-'),
                                            Forms\Components\Placeholder::make('tahun_berdiri_usaha')
                                                ->label('Tahun Berdiri')
                                                ->content(fn (?SuratSubmission $record) => $record?->tahun_berdiri_usaha ? date('d M Y', strtotime($record->tahun_berdiri_usaha)) : '-'),
                                        ]),
                                    Forms\Components\Placeholder::make('lokasi_usaha')
                                        ->label('Lokasi Usaha (Alamat Fisik)')
                                        ->content(fn (?SuratSubmission $record) => $record?->lokasi_usaha ?? '-'),
                                ])->collapsible(),

                            // Section 2: Peninjauan Berkas dengan Checklist Kelengkapan
                            Forms\Components\Section::make('Pratampilan Berkas & Ceklist Kelengkapan')
                                ->description('Tinjau berkas secara visual dan tandai dokumen yang sah/sesuai.')
                                ->schema([
                                    Forms\Components\Grid::make(4)
                                        ->schema([
                                            // 1. Surat Pengantar RT/RW
                                            Forms\Components\Group::make([
                                                Forms\Components\Placeholder::make('file_rt_rw_preview')
                                                    ->label('1. Pengantar RT/RW')
                                                    ->content(function (SuratSubmission $record) {
                                                        if (!$record->file_rt_rw) {
                                                            return new HtmlString('
                                                                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px dashed rgba(148, 163, 184, 0.25); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.02); color: #64748b; padding: 1rem; text-align: center; transition: all 0.3s ease;">
                                                                    <div style="width: 3rem; height: 3rem; border-radius: 50%; background: rgba(148, 163, 184, 0.05); display: flex; align-items: center; justify-content: center; color: #64748b; margin-bottom: 0.5rem; border: 1px solid rgba(148, 163, 184, 0.1);">
                                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                        </svg>
                                                                    </div>
                                                                    <span style="font-size: 0.8rem; font-weight: 600; color: #64748b; letter-spacing: 0.02em;">Belum Ada Berkas</span>
                                                                </div>
                                                            ');
                                                        }
                                                        $url = asset('storage/' . $record->file_rt_rw);
                                                        $isPdf = str_ends_with(strtolower($record->file_rt_rw), '.pdf');
                                                        $iconColor = $isPdf ? '#f87171' : '#60a5fa';
                                                        $bgGlow = $isPdf ? 'rgba(239, 68, 68, 0.08)' : 'rgba(59, 130, 246, 0.08)';
                                                        $borderGlow = $isPdf ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)';
                                                        $shadowGlow = $isPdf ? 'rgba(239, 68, 68, 0.05)' : 'rgba(59, 130, 246, 0.05)';
                                                        $docType = $isPdf ? 'Dokumen PDF' : 'Gambar / Foto';
                                                        return new HtmlString("
                                                            <div style='display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px solid rgba(148, 163, 184, 0.15); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.03); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); padding: 1.25rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05); text-align: center; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);'
                                                                 onmouseover='this.style.transform=\"translateY(-4px)\"; this.style.borderColor=\"rgba(99, 102, 241, 0.45)\"; this.style.background=\"rgba(99, 102, 241, 0.04)\"; this.style.boxShadow=\"0 10px 20px rgba(99, 102, 241, 0.08)\";'
                                                                 onmouseout='this.style.transform=\"translateY(0)\"; this.style.borderColor=\"rgba(148, 163, 184, 0.15)\"; this.style.background=\"rgba(148, 163, 184, 0.03)\"; this.style.boxShadow=\"0 4px 12px rgba(0,0,0,0.05)\";'>
                                                                
                                                                <div style='width: 3.25rem; height: 3.25rem; border-radius: 0.75rem; background-color: {$bgGlow}; border: 1px solid {$borderGlow}; display: flex; align-items: center; justify-content: center; color: {$iconColor}; margin-bottom: 0.75rem; box-shadow: 0 0 12px {$shadowGlow};'>
                                                                    " . ($isPdf ? '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                    </svg>
                                                                    ' : '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                                                    </svg>
                                                                    ') . "
                                                                </div>
                                                                
                                                                <span style='font-size: 0.7rem; color: #94a3b8; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 0.75rem;'>{$docType}</span>
                                                                
                                                                <button type='button' onclick='window.open(\"{$url}\", \"_blank\")' 
                                                                        style='cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 0.375rem; width: 100%; padding: 0.45rem 0.75rem; background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: #ffffff; font-size: 0.75rem; font-weight: 700; border-radius: 0.5rem; border: none; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25); transition: all 0.2s ease-in-out;' 
                                                                        onmouseover='this.style.transform=\"translateY(-1px)\"; this.style.boxShadow=\"0 6px 14px rgba(79, 70, 229, 0.4)\";' 
                                                                        onmouseout='this.style.transform=\"translateY(0)\"; this.style.boxShadow=\"0 4px 10px rgba(79, 70, 229, 0.25)\";'>
                                                                    <span>📄 Buka Dokumen</span>
                                                                </button>
                                                            </div>
                                                        ");
                                                    }),
                                                Forms\Components\Toggle::make('is_rt_rw_valid')
                                                    ->label('Surat RT/RW Sesuai')
                                                    ->default(true)
                                                    ->dehydrated(false)
                                                    ->helperText('Tandai jika surat RT/RW valid.'),
                                            ]),

                                            // 2. KTP
                                            Forms\Components\Group::make([
                                                Forms\Components\Placeholder::make('file_ktp_preview')
                                                    ->label('2. Foto KTP')
                                                    ->content(function (SuratSubmission $record) {
                                                        if (!$record->file_ktp) {
                                                            return new HtmlString('
                                                                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px dashed rgba(148, 163, 184, 0.25); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.02); color: #64748b; padding: 1rem; text-align: center; transition: all 0.3s ease;">
                                                                    <div style="width: 3rem; height: 3rem; border-radius: 50%; background: rgba(148, 163, 184, 0.05); display: flex; align-items: center; justify-content: center; color: #64748b; margin-bottom: 0.5rem; border: 1px solid rgba(148, 163, 184, 0.1);">
                                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                        </svg>
                                                                    </div>
                                                                    <span style="font-size: 0.8rem; font-weight: 600; color: #64748b; letter-spacing: 0.02em;">Belum Ada Berkas</span>
                                                                </div>
                                                            ');
                                                        }
                                                        $url = asset('storage/' . $record->file_ktp);
                                                        $isPdf = str_ends_with(strtolower($record->file_ktp), '.pdf');
                                                        $iconColor = $isPdf ? '#f87171' : '#60a5fa';
                                                        $bgGlow = $isPdf ? 'rgba(239, 68, 68, 0.08)' : 'rgba(59, 130, 246, 0.08)';
                                                        $borderGlow = $isPdf ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)';
                                                        $shadowGlow = $isPdf ? 'rgba(239, 68, 68, 0.05)' : 'rgba(59, 130, 246, 0.05)';
                                                        $docType = $isPdf ? 'Dokumen PDF' : 'Gambar / Foto';
                                                        return new HtmlString("
                                                            <div style='display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px solid rgba(148, 163, 184, 0.15); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.03); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); padding: 1.25rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05); text-align: center; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);'
                                                                 onmouseover='this.style.transform=\"translateY(-4px)\"; this.style.borderColor=\"rgba(99, 102, 241, 0.45)\"; this.style.background=\"rgba(99, 102, 241, 0.04)\"; this.style.boxShadow=\"0 10px 20px rgba(99, 102, 241, 0.08)\";'
                                                                 onmouseout='this.style.transform=\"translateY(0)\"; this.style.borderColor=\"rgba(148, 163, 184, 0.15)\"; this.style.background=\"rgba(148, 163, 184, 0.03)\"; this.style.boxShadow=\"0 4px 12px rgba(0,0,0,0.05)\";'>
                                                                
                                                                <div style='width: 3.25rem; height: 3.25rem; border-radius: 0.75rem; background-color: {$bgGlow}; border: 1px solid {$borderGlow}; display: flex; align-items: center; justify-content: center; color: {$iconColor}; margin-bottom: 0.75rem; box-shadow: 0 0 12px {$shadowGlow};'>
                                                                    " . ($isPdf ? '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                    </svg>
                                                                    ' : '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                                                    </svg>
                                                                    ') . "
                                                                </div>
                                                                
                                                                <span style='font-size: 0.7rem; color: #94a3b8; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 0.75rem;'>{$docType}</span>
                                                                
                                                                <button type='button' onclick='window.open(\"{$url}\", \"_blank\")' 
                                                                        style='cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 0.375rem; width: 100%; padding: 0.45rem 0.75rem; background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: #ffffff; font-size: 0.75rem; font-weight: 700; border-radius: 0.5rem; border: none; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25); transition: all 0.2s ease-in-out;' 
                                                                        onmouseover='this.style.transform=\"translateY(-1px)\"; this.style.boxShadow=\"0 6px 14px rgba(79, 70, 229, 0.4)\";' 
                                                                        onmouseout='this.style.transform=\"translateY(0)\"; this.style.boxShadow=\"0 4px 10px rgba(79, 70, 229, 0.25)\";'>
                                                                    <span>📄 Buka Dokumen</span>
                                                                </button>
                                                            </div>
                                                        ");
                                                    }),
                                                Forms\Components\Toggle::make('is_ktp_valid')
                                                    ->label('Scan KTP Sesuai')
                                                    ->default(true)
                                                    ->dehydrated(false)
                                                    ->helperText('Tandai jika identitas KTP valid.'),
                                            ]),

                                            // 3. KK
                                            Forms\Components\Group::make([
                                                Forms\Components\Placeholder::make('file_kk_preview')
                                                    ->label('3. Foto KK')
                                                    ->content(function (SuratSubmission $record) {
                                                        if (!$record->file_kk) {
                                                            return new HtmlString('
                                                                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px dashed rgba(148, 163, 184, 0.25); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.02); color: #64748b; padding: 1rem; text-align: center; transition: all 0.3s ease;">
                                                                    <div style="width: 3rem; height: 3rem; border-radius: 50%; background: rgba(148, 163, 184, 0.05); display: flex; align-items: center; justify-content: center; color: #64748b; margin-bottom: 0.5rem; border: 1px solid rgba(148, 163, 184, 0.1);">
                                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                        </svg>
                                                                    </div>
                                                                    <span style="font-size: 0.8rem; font-weight: 600; color: #64748b; letter-spacing: 0.02em;">Belum Ada Berkas</span>
                                                                </div>
                                                            ');
                                                        }
                                                        $url = asset('storage/' . $record->file_kk);
                                                        $isPdf = str_ends_with(strtolower($record->file_kk), '.pdf');
                                                        $iconColor = $isPdf ? '#f87171' : '#60a5fa';
                                                        $bgGlow = $isPdf ? 'rgba(239, 68, 68, 0.08)' : 'rgba(59, 130, 246, 0.08)';
                                                        $borderGlow = $isPdf ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)';
                                                        $shadowGlow = $isPdf ? 'rgba(239, 68, 68, 0.05)' : 'rgba(59, 130, 246, 0.05)';
                                                        $docType = $isPdf ? 'Dokumen PDF' : 'Gambar / Foto';
                                                        return new HtmlString("
                                                            <div style='display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px solid rgba(148, 163, 184, 0.15); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.03); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); padding: 1.25rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05); text-align: center; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);'
                                                                 onmouseover='this.style.transform=\"translateY(-4px)\"; this.style.borderColor=\"rgba(99, 102, 241, 0.45)\"; this.style.background=\"rgba(99, 102, 241, 0.04)\"; this.style.boxShadow=\"0 10px 20px rgba(99, 102, 241, 0.08)\";'
                                                                 onmouseout='this.style.transform=\"translateY(0)\"; this.style.borderColor=\"rgba(148, 163, 184, 0.15)\"; this.style.background=\"rgba(148, 163, 184, 0.03)\"; this.style.boxShadow=\"0 4px 12px rgba(0,0,0,0.05)\";'>
                                                                
                                                                <div style='width: 3.25rem; height: 3.25rem; border-radius: 0.75rem; background-color: {$bgGlow}; border: 1px solid {$borderGlow}; display: flex; align-items: center; justify-content: center; color: {$iconColor}; margin-bottom: 0.75rem; box-shadow: 0 0 12px {$shadowGlow};'>
                                                                    " . ($isPdf ? '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                    </svg>
                                                                    ' : '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                                                    </svg>
                                                                    ') . "
                                                                </div>
                                                                
                                                                <span style='font-size: 0.7rem; color: #94a3b8; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 0.75rem;'>{$docType}</span>
                                                                
                                                                <button type='button' onclick='window.open(\"{$url}\", \"_blank\")' 
                                                                        style='cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 0.375rem; width: 100%; padding: 0.45rem 0.75rem; background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: #ffffff; font-size: 0.75rem; font-weight: 700; border-radius: 0.5rem; border: none; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25); transition: all 0.2s ease-in-out;' 
                                                                        onmouseover='this.style.transform=\"translateY(-1px)\"; this.style.boxShadow=\"0 6px 14px rgba(79, 70, 229, 0.4)\";' 
                                                                        onmouseout='this.style.transform=\"translateY(0)\"; this.style.boxShadow=\"0 4px 10px rgba(79, 70, 229, 0.25)\";'>
                                                                    <span>📄 Buka Dokumen</span>
                                                                </button>
                                                            </div>
                                                        ");
                                                    }),
                                                Forms\Components\Toggle::make('is_kk_valid')
                                                    ->label('Scan KK Sesuai')
                                                    ->default(true)
                                                    ->dehydrated(false)
                                                    ->helperText('Tandai jika KK valid.'),
                                            ]),

                                            // 4. Foto Lokasi Usaha (Khusus SKU)
                                            Forms\Components\Group::make([
                                                Forms\Components\Placeholder::make('file_lokasi_usaha_preview')
                                                    ->label('4. Foto Lokasi Usaha')
                                                    ->content(function (SuratSubmission $record) {
                                                        if (!$record->file_lokasi_usaha) {
                                                            return new HtmlString('
                                                                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px dashed rgba(148, 163, 184, 0.25); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.02); color: #64748b; padding: 1rem; text-align: center; transition: all 0.3s ease;">
                                                                    <div style="width: 3rem; height: 3rem; border-radius: 50%; background: rgba(148, 163, 184, 0.05); display: flex; align-items: center; justify-content: center; color: #64748b; margin-bottom: 0.5rem; border: 1px solid rgba(148, 163, 184, 0.1);">
                                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                        </svg>
                                                                    </div>
                                                                    <span style="font-size: 0.8rem; font-weight: 600; color: #64748b; letter-spacing: 0.02em;">Belum Ada Berkas</span>
                                                                </div>
                                                            ');
                                                        }
                                                        $url = asset('storage/' . $record->file_lokasi_usaha);
                                                        $isPdf = str_ends_with(strtolower($record->file_lokasi_usaha), '.pdf');
                                                        $iconColor = $isPdf ? '#f87171' : '#60a5fa';
                                                        $bgGlow = $isPdf ? 'rgba(239, 68, 68, 0.08)' : 'rgba(59, 130, 246, 0.08)';
                                                        $borderGlow = $isPdf ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)';
                                                        $shadowGlow = $isPdf ? 'rgba(239, 68, 68, 0.05)' : 'rgba(59, 130, 246, 0.05)';
                                                        $docType = $isPdf ? 'Dokumen PDF' : 'Gambar / Foto';
                                                        return new HtmlString("
                                                            <div style='display: flex; flex-direction: column; align-items: center; justify-content: center; height: 170px; border: 1px solid rgba(148, 163, 184, 0.15); border-radius: 0.75rem; background: rgba(148, 163, 184, 0.03); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); padding: 1.25rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05); text-align: center; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);'
                                                                 onmouseover='this.style.transform=\"translateY(-4px)\"; this.style.borderColor=\"rgba(99, 102, 241, 0.45)\"; this.style.background=\"rgba(99, 102, 241, 0.04)\"; this.style.boxShadow=\"0 10px 20px rgba(99, 102, 241, 0.08)\";'
                                                                 onmouseout='this.style.transform=\"translateY(0)\"; this.style.borderColor=\"rgba(148, 163, 184, 0.15)\"; this.style.background=\"rgba(148, 163, 184, 0.03)\"; this.style.boxShadow=\"0 4px 12px rgba(0,0,0,0.05)\";'>
                                                                
                                                                <div style='width: 3.25rem; height: 3.25rem; border-radius: 0.75rem; background-color: {$bgGlow}; border: 1px solid {$borderGlow}; display: flex; align-items: center; justify-content: center; color: {$iconColor}; margin-bottom: 0.75rem; box-shadow: 0 0 12px {$shadowGlow};'>
                                                                    " . ($isPdf ? '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                                                    </svg>
                                                                    ' : '
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.75rem; height: 1.75rem;">
                                                                        <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                                                    </svg>
                                                                    ') . "
                                                                </div>
                                                                
                                                                <span style='font-size: 0.7rem; color: #94a3b8; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 0.75rem;'>{$docType}</span>
                                                                
                                                                <button type='button' onclick='window.open(\"{$url}\", \"_blank\")' 
                                                                        style='cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 0.375rem; width: 100%; padding: 0.45rem 0.75rem; background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: #ffffff; font-size: 0.75rem; font-weight: 700; border-radius: 0.5rem; border: none; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25); transition: all 0.2s ease-in-out;' 
                                                                        onmouseover='this.style.transform=\"translateY(-1px)\"; this.style.boxShadow=\"0 6px 14px rgba(79, 70, 229, 0.4)\";' 
                                                                        onmouseout='this.style.transform=\"translateY(0)\"; this.style.boxShadow=\"0 4px 10px rgba(79, 70, 229, 0.25)\";'>
                                                                    <span>📄 Buka Dokumen</span>
                                                                </button>
                                                            </div>
                                                        ");
                                                    }),
                                                Forms\Components\Toggle::make('is_lokasi_usaha_valid')
                                                    ->label('Lokasi Usaha Sesuai')
                                                    ->default(true)
                                                    ->dehydrated(false)
                                                    ->helperText('Tandai jika foto lokasi valid.'),
                                            ])->visible(fn (?SuratSubmission $record) => $record?->jenis_surat === 'keterangan_usaha'),
                                        ])
                                ])
                        ])->columnSpan(2),

                        // Kolom Kanan (Span 1) - Keputusan Staf Desa
                        Forms\Components\Group::make([
                            Forms\Components\Section::make('Keputusan Staf Desa')
                                ->description('Tentukan status akhir pengajuan surat kependudukan ini.')
                                ->schema([
                                    Forms\Components\Select::make('status')
                                        ->label('Status Pengajuan')
                                        ->options([
                                            'diproses' => 'Diproses (Pending)',
                                            'selesai' => 'Setujui Pengajuan (Selesai)',
                                            'ditolak' => 'Tolak Pengajuan',
                                        ])
                                        ->live()
                                        ->native(false)
                                        ->required(),

                                    Forms\Components\TextInput::make('nomor_surat')
                                        ->label('Nomor Surat Resmi')
                                        ->placeholder('Contoh: 140/023/KDS-HN/2026')
                                        ->default(fn () => '140/' . sprintf('%03d', rand(1, 999)) . '/KDS-HN/' . date('Y'))
                                        ->visible(fn (Get $get) => $get('status') === 'selesai')
                                        ->required(fn (Get $get) => $get('status') === 'selesai'),

                                    Forms\Components\Textarea::make('keterangan_penolakan')
                                        ->label('Alasan Penolakan')
                                        ->placeholder('Jelaskan secara detail alasan penolakan berkas...')
                                        ->rows(4)
                                        ->visible(fn (Get $get) => $get('status') === 'ditolak')
                                        ->required(fn (Get $get) => $get('status') === 'ditolak'),
                                ])
                        ])->columnSpan(1)
                    ])
            ])->columns(1);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('user.name')
                    ->label('Warga Pemohon')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user.nik')
                    ->label('NIK Pemohon')
                    ->searchable(),
                Tables\Columns\TextColumn::make('jenis_surat')
                    ->label('Jenis Surat')
                    ->badge()
                    ->color('gray')
                    ->formatStateUsing(fn (string $state): string => match($state) {
                        'domisili' => 'Surat Domisili',
                        'keterangan_usaha' => 'Surat Keterangan Usaha',
                        'pengantar_rt_rw' => 'Surat Pengantar RT/RW',
                        default => ucfirst(str_replace('_', ' ', $state))
                    }),
                Tables\Columns\TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'diproses' => 'warning',
                        'ditolak' => 'danger',
                        'selesai' => 'success',
                    })
                    ->formatStateUsing(fn (string $state): string => match($state) {
                        'diproses' => 'Diproses',
                        'ditolak' => 'Ditolak',
                        'selesai' => 'Disetujui',
                    })
                    ->sortable(),
                Tables\Columns\TextColumn::make('nomor_surat')
                    ->label('No. Surat')
                    ->placeholder('-')
                    ->searchable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Tanggal Pengajuan')
                    ->dateTime('d M Y H:i')
                    ->sortable(),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->options([
                        'diproses' => 'Diproses',
                        'ditolak' => 'Ditolak',
                        'selesai' => 'Disetujui',
                    ]),
            ])
            ->actions([
                // Satu-satunya tombol aksi terpadu untuk membuka halaman verifikasi berkas khusus
                Tables\Actions\EditAction::make()
                    ->label('Berkas')
                    ->icon('heroicon-m-paper-clip')
                    ->color('info')
                    ->button(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListSuratSubmissions::route('/'),
            'edit' => Pages\EditSuratSubmission::route('/{record}/edit'),
        ];
    }
}
