import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logoDesa from '../assets/logo.png';
import './SplashPage.css';

export default function SplashPage() {
  const [fase, setFase] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    // Fase 0 (0-1 detik): Jeda awal layar kosong
    
    // Fase 1 (1 - 2.5 detik): Logo jatuh memantul di tengah
    const timer1 = setTimeout(() => {
      setFase(1);
    }, 1000);

    // Fase 2 (2.5 - 4.5 detik): Logo bergeser ke kiri, teks "Sistem Administrasi dan Informasi Desa" memudar muncul
    const timer2 = setTimeout(() => {
      setFase(2);
    }, 2500);

    // Fase 3 (4.5 - 5.5 detik): Teks memudar keluar, logo bergeser kembali ke tengah
    const timer3 = setTimeout(() => {
      setFase(3);
    }, 4500);

    // Fase 4 (5.5 - 6.5 detik): Logo membesar dramatis (zoom-out) dan memudar
    const timer4 = setTimeout(() => {
      setFase(4);
    }, 5500);

    // Fase 5 (6.5 - 7 detik): Lapisan overlay transisi putih menutup layar
    const timer5 = setTimeout(() => {
      setFase(5);
    }, 6500);

    // Navigasi cerdas berdasarkan status login
    const timer6 = setTimeout(() => {
      const token = localStorage.getItem('token');
      if (token) {
        navigate('/home');
      } else {
        navigate('/onboarding');
      }
    }, 7000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
      clearTimeout(timer5);
      clearTimeout(timer6);
    };
  }, [navigate]);

  // Tentukan kelas animasi logo berdasarkan state fase aktif
  const getLogoClass = () => {
    if (fase === 0) return '';
    if (fase === 1) return 'logo-bounce';
    if (fase === 2) return 'logo-shift-left';
    if (fase === 3) return 'logo-return-center';
    if (fase === 4) return 'logo-zoom-fade';
    return 'logo-zoom-fade';
  };

  return (
    <div className="splash-container">
      <div className="splash-content-wrapper">
        {/* Gambar Logo Desa Transparan */}
        {fase >= 1 && (
          <img 
            src={logoDesa} 
            alt="Logo Desa" 
            className={`splash-logo ${getLogoClass()}`} 
          />
        )}

        {/* Deteksi Teks: Muncul di fase 2, memudar di fase 3 */}
        {fase >= 2 && fase <= 3 && (
          <div className={`splash-text-container ${fase === 2 ? 'text-reveal' : 'text-fade-out'}`}>
            <div className="splash-text-line">Sistem Administrasi</div>
            <div className="splash-text-line">dan Informasi Desa</div>
          </div>
        )}
      </div>

      {/* Lapisan transisi putih bersih di fase akhir */}
      {fase === 5 && <div className="white-overlay" />}
    </div>
  );
}
