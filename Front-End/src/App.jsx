import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SplashPage from './pages/SplashPage';
import OnboardingPage from './pages/OnboardingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';

// Komponen Proteksi Rute Sederhana (Untuk keamanan data warga)
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Rute Awal: Menampilkan Animasi Pembuka (Splash Screen) */}
        <Route path="/" element={<SplashPage />} />
        
        {/* Rute Onboarding: Perkenalan Aplikasi */}
        <Route path="/onboarding" element={<OnboardingPage />} />
        
        {/* Rute Masuk: Login NIK Warga */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Rute Daftar: Registrasi Warga Baru */}
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Rute Beranda Utama */}
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        
        {/* Fallback Rute Otomatis */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
