<?php

namespace App\Filament\Resources\SuratSubmissionResource\Pages;

use App\Filament\Resources\SuratSubmissionResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListSuratSubmissions extends ListRecords
{
    protected static string $resource = SuratSubmissionResource::class;

    protected function getHeaderActions(): array
    {
        return [];
    }
}
