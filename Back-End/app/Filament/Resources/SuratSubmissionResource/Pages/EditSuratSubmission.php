<?php

namespace App\Filament\Resources\SuratSubmissionResource\Pages;

use App\Filament\Resources\SuratSubmissionResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditSuratSubmission extends EditRecord
{
    protected static string $resource = SuratSubmissionResource::class;

    public function getTitle(): string
    {
        return 'Verifikasi Berkas Kependudukan';
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        if (in_array($data['status'], ['selesai', 'ditolak'])) {
            $data['tgl_verifikasi'] = now();
        } else {
            $data['tgl_verifikasi'] = null;
        }

        // Jika status bukan selesai, kosongkan nomor surat
        if ($data['status'] !== 'selesai') {
            $data['nomor_surat'] = null;
        }

        // Jika status bukan ditolak, kosongkan keterangan penolakan
        if ($data['status'] !== 'ditolak') {
            $data['keterangan_penolakan'] = null;
        }

        return $data;
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
