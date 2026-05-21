<?php

namespace App\Filament\Auth;

use Filament\Forms\Components\Component;
use Filament\Forms\Components\TextInput;
use Filament\Pages\Auth\Login as BaseAuth;

class Login extends BaseAuth
{
    /**
     * Membuat input form NIK / Username kustom.
     */
    protected function getLoginFormComponent(): Component
    {
        return TextInput::make('nik')
            ->label('NIK / Username')
            ->placeholder('Masukkan NIK Anda atau "admin"')
            ->required()
            ->autocomplete()
            ->autofocus();
    }

    /**
     * Memodifikasi skema form login agar menggunakan kolom NIK kustom.
     */
    protected function getForms(): array
    {
        return [
            'form' => $this->form(
                $this->makeForm()
                    ->schema([
                        $this->getLoginFormComponent(),
                        $this->getPasswordFormComponent(),
                        $this->getRememberFormComponent(),
                    ])
                    ->statePath('data'),
            ),
        ];
    }

    /**
     * Mengatur pencarian kredensial login menggunakan kolom 'nik' ke database.
     */
    protected function getCredentialsFromFormData(array $data): array
    {
        return [
            'nik' => $data['nik'],
            'password' => $data['password'],
        ];
    }

    /**
     * Memunculkan pesan error kegagalan validasi login pada input NIK.
     */
    protected function throwFailureValidationException(): never
    {
        throw \Illuminate\Validation\ValidationException::withMessages([
            'data.nik' => [__('filament-panels::pages/auth/login.messages.failed')],
        ]);
    }
}
