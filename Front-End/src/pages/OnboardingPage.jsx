import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoDesa from '../assets/logo.png';
import onboarding1 from '../assets/onboarding1.png';
import onboarding2 from '../assets/onboarding2.png';
import onboarding3 from '../assets/onboarding3.png';
import './OnboardingPage.css';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      image: onboarding1,
      title: 'E-Surat Mandiri',
      subtitle: 'Ajukan surat keterangan domisili, surat keterangan usaha, dan lainnya secara mandiri langsung dari genggaman Anda.'
    },
    {
      image: onboarding2,
      title: 'Informasi Terpercaya',
      subtitle: 'Selalu terupdate dengan berita resmi, transparansi dana desa, dan agenda kemasyarakatan terbaru.'
    },
    {
      image: onboarding3,
      title: 'Aspirasi & Laporan',
      subtitle: 'Sampaikan pengaduan warga, laporan keadaan darurat, dan usulan pembangunan secara aman dan cepat.'
    }
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="onboarding-container fade-in">
      {/* Decorative background glow */}
      <div className="onboarding-glow" />

      {/* App Header (Logo & Name) */}
      <header className="onboarding-header-nav">
        <img src={logoDesa} alt="Logo Desa" className="onboarding-mini-logo" />
        <span className="onboarding-header-title">SAI DESA HANURA</span>
      </header>

      <div className="onboarding-content">
        {/* Slide Illustration Container */}
        <div className="onboarding-illustration-container">
          <img 
            src={slides[currentSlide].image} 
            alt={slides[currentSlide].title} 
            className="onboarding-slide-img" 
          />
        </div>

        {/* Text Area */}
        <div className="onboarding-info-wrapper">
          <h1 className="onboarding-title-slide">
            {slides[currentSlide].title}
          </h1>
          <p className="onboarding-subtitle-slide">
            {slides[currentSlide].subtitle}
          </p>
        </div>

        {/* Pagination Dots */}
        <div className="onboarding-dots">
          {slides.map((_, index) => (
            <span 
              key={index} 
              className={`dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>

        {/* Action Button */}
        <button className="onboarding-btn-slide" onClick={handleNext}>
          {currentSlide === slides.length - 1 ? 'Mulai Sekarang' : 'Lanjut'}
          <span className="btn-arrow">→</span>
        </button>
      </div>
    </div>
  );
}
