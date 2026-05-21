import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import logoDesa from '../assets/logo.png';
import './LoginPage.css';

export default function LoginPage() {
  const [nik, setNik] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();



  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (nik.length !== 16) {
      setError('NIK harus berisi tepat 16 digit!');
      return;
    }

    if (!password) {
      setError('Password wajib diisi!');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ nik, password })
      });
      const result = await response.json();
      setLoading(false);

      if (result.success) {
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('token', result.token);
        navigate('/home');
      } else {
        setError(result.message || 'NIK atau Password salah!');
      }
    } catch (err) {
      setLoading(false);
      setError('Gagal terhubung ke server. Pastikan koneksi internet stabil atau server backend aktif.');
    }
  };

  return (
    <div className="login-container fade-in">
      {/* 1. Top Branding Header Row */}
      <div className="login-brand-header">
        <img src={logoDesa} alt="Logo Desa" className="login-brand-logo" />
        <div className="login-brand-text">
          <h1 className="login-brand-title">SAI DESA</h1>
          <p className="login-brand-subtitle">Pelayanan desa kini lebih dekat dan mudah.</p>
        </div>
      </div>

      {/* 2. Main Heading Left Aligned */}
      <div className="login-heading-section">
        <h2 className="login-main-title">
          <span>Masuk Ke Akun</span>
          <span>Anda</span>
        </h2>
        <p className="login-main-subtitle">
          Masukan nik dan kata sandi untuk masuk ke akun anda
        </p>
      </div>

      {/* 3. Form Section */}
      <form className="login-form" onSubmit={handleLogin}>
        {error && <div className="login-error-card">{error}</div>}

        <div className="form-group">
          <label htmlFor="nik">Masukan NIK anda</label>
          <div className="input-wrapper">
            <span className="input-icon">💳</span>
            <input
              type="text"
              id="nik"
              placeholder="Masukkan 16 digit NIK Anda"
              value={nik}
              onChange={(e) => setNik(e.target.value.replace(/\D/g, '').slice(0, 16))}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Masukan password</label>
          <div className="input-wrapper">
            <span className="input-icon">🔒</span>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="Masukkan password Anda"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {/* Password Toggle Eye Icon */}
            <button 
              type="button" 
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {/* Lupa Password Link Right-Aligned */}
          <div className="forgot-password-wrapper">
            <button 
              type="button" 
              className="forgot-password-btn"
              onClick={() => alert('Fitur Lupa Password sedang dipersiapkan!')}
            >
              Lupa password
            </button>
          </div>
        </div>

        {/* Centered Outlined Button */}
        <button type="submit" className="login-submit-btn" disabled={loading}>
          {loading ? 'Menghubungkan...' : 'Login'}
        </button>
      </form>

      {/* 4. Footer Section */}
      <div className="login-footer">
        <span>Belum memiliki akun? </span>
        <button 
          type="button" 
          className="register-link-btn" 
          onClick={() => navigate('/register')}
        >
          Buat akun
        </button>
      </div>
    </div>
  );
}
