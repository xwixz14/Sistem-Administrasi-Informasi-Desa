import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import logoDesa from '../assets/logo.png';
import './RegisterPage.css';

export default function RegisterPage() {
  const navigate = useNavigate();

  // Form States
  const [formData, setFormData] = useState({
    nik: '',
    nomor_kk: '',
    name: '',
    jenis_kelamin: 'Laki-laki',
    tanggal_lahir: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    // Cuma izinkan angka untuk NIK dan KK
    if (id === 'nik' || id === 'nomor_kk') {
      const numericValue = value.replace(/\D/g, '').slice(0, 16);
      setFormData(prev => ({ ...prev, [id]: numericValue }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  // Logika Pemecah & Validasi NIK Indonesia
  const validateNikMatch = () => {
    const { nik, tanggal_lahir, jenis_kelamin } = formData;
    
    if (nik.length !== 16) {
      setError('NIK harus berjumlah tepat 16 digit angka.');
      return false;
    }

    if (!tanggal_lahir) {
      setError('Pilih tanggal lahir terlebih dahulu.');
      return false;
    }

    // Ambil string DOB dari form (Format YYYY-MM-DD)
    const formDate = new Date(tanggal_lahir);
    const formDay = formDate.getDate();
    const formMonth = formDate.getMonth() + 1; // 0-indexed
    const formYearStr = formDate.getFullYear().toString().slice(-2); // Ambil 2 digit terakhir

    // Ambil string DOB dari NIK
    // Posisi: Tanggal = 7-8, Bulan = 9-10, Tahun = 11-12
    let nikDay = parseInt(nik.substring(6, 8));
    const nikMonth = parseInt(nik.substring(8, 10));
    const nikYearStr = nik.substring(10, 12);

    // Cek Jenis Kelamin berdasarkan NIK (Perempuan tanggal + 40)
    let nikGender = 'Laki-laki';
    if (nikDay > 40) {
      nikGender = 'Perempuan';
      nikDay -= 40;
    }

    // Bandingkan Data NIK dengan Form Input
    if (nikGender !== jenis_kelamin) {
      setError(`Validasi NIK Gagal: Jenis kelamin di NIK terdeteksi sebagai ${nikGender}, tetapi Anda memilih ${jenis_kelamin}.`);
      return false;
    }

    if (nikDay !== formDay || nikMonth !== formMonth || nikYearStr !== formYearStr) {
      setError(`Validasi NIK Gagal: Tanggal lahir di NIK tidak cocok dengan tanggal lahir yang Anda pilih.`);
      return false;
    }

    return true; // Lolos Validasi NIK Asli!
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.nomor_kk.length < 10) {
      setError('Nomor KK tidak valid (minimal 10 digit).');
      return;
    }

    if (formData.password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    // Lakukan Pengecekan Rumus NIK sebelum tembak API
    if (!validateNikMatch()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      setLoading(false);

      if (result.success) {
        // Registrasi berhasil, arahkan ke halaman login agar warga mencoba masuk dengan akun barunya
        alert('Registrasi berhasil! Silakan login menggunakan NIK dan Password Anda.');
        navigate('/login');
      } else {
        // Handle Laravel validation errors (seperti NIK sudah terdaftar)
        if (result.errors && result.errors.nik) {
          setError('NIK ini sudah terdaftar di sistem. Silakan login.');
        } else {
          setError(result.message || 'Registrasi gagal. Silakan coba lagi.');
        }
      }
    } catch (err) {
      setLoading(false);
      setError('Gagal terhubung ke server. Pastikan server backend sedang aktif.');
    }
  };

  return (
    <div className="register-container fade-in">
      {/* 1. Top Branding Header Row */}
      <div className="register-brand-header">
        <img src={logoDesa} alt="Logo Desa" className="register-brand-logo" />
        <div className="register-brand-text">
          <h1 className="register-brand-title">SAI DESA</h1>
          <p className="register-brand-subtitle">Pendaftaran Akun Warga Baru</p>
        </div>
      </div>

      {/* 2. Main Heading Left Aligned */}
      <div className="register-heading-section">
        <h2 className="register-main-title">
          <span>Daftar Akun</span>
          <span>Anda</span>
        </h2>
        <p className="register-main-subtitle">
          Masukan data diri kependudukan Anda untuk mendaftar
        </p>
      </div>

      {/* 3. Form Section */}
      <form className="register-form" onSubmit={handleRegister}>
        {error && (
          <div className="register-error-card">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="nik">Nomor Induk Kependudukan (NIK)</label>
          <div className="input-wrapper">
            <span className="input-icon">💳</span>
            <input
              type="text"
              id="nik"
              placeholder="16 Digit Angka KTP"
              value={formData.nik}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="nomor_kk">Nomor Kartu Keluarga (KK)</label>
          <div className="input-wrapper">
            <span className="input-icon">📑</span>
            <input
              type="text"
              id="nomor_kk"
              placeholder="16 Digit Angka KK"
              value={formData.nomor_kk}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="name">Nama Lengkap (Sesuai KTP)</label>
          <div className="input-wrapper">
            <span className="input-icon">👤</span>
            <input
              type="text"
              id="name"
              placeholder="Nama Lengkap Anda"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="jenis_kelamin">Jenis Kelamin</label>
            <div className="input-wrapper">
              <span className="input-icon">⚧️</span>
              <select
                id="jenis_kelamin"
                value={formData.jenis_kelamin}
                onChange={handleInputChange}
                required
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tanggal_lahir">Tanggal Lahir</label>
            <div className="input-wrapper">
              <span className="input-icon">📅</span>
              <input
                type="date"
                id="tanggal_lahir"
                value={formData.tanggal_lahir}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Kata Sandi Baru</label>
          <div className="input-wrapper">
            <span className="input-icon">🔒</span>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="Minimal 6 Karakter"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
            <button 
              type="button" 
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button type="submit" className="register-submit-btn" disabled={loading}>
          {loading ? 'Memvalidasi NIK...' : 'Daftar Sekarang'}
        </button>
      </form>

      {/* 4. Footer Section */}
      <div className="register-footer">
        <span>Sudah memiliki akun? </span>
        <button 
          type="button" 
          className="login-link-btn" 
          onClick={() => navigate('/login')}
        >
          Masuk di sini
        </button>
      </div>
    </div>
  );
}
