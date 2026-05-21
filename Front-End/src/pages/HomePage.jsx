import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  HandCoins, 
  FileText, 
  MessageSquare, 
  MapPin, 
  Home, 
  ClipboardList, 
  User,
  Bell,
  Volume2,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Settings,
  PhoneCall,
  LogOut,
  ShieldCheck,
  ArrowLeft,
  UploadCloud,
  CheckCircle2,
  FileCheck,
  Zap
} from 'lucide-react';
import logoDesa from '../assets/logo-desa.png';
import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('home');
  const [notifications, setNotifications] = useState(3);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [suratTab, setSuratTab] = useState('diproses');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [esuratSlide, setEsuratSlide] = useState(0);
  const [uploadedKtp, setUploadedKtp] = useState(null);
  const [uploadedKk, setUploadedKk] = useState(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [alamat, setAlamat] = useState('');
  
  // Dynamic User Profile Initialization from Login Session
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : { name: 'Warga', nik: '-', nomor_kk: '-', jenis_kelamin: 'Laki-laki', tanggal_lahir: '-' };
  });
  
  const [formNama, setFormNama] = useState('');
  const [formNik, setFormNik] = useState('');
  const [formKk, setFormKk] = useState('');
  const [formGender, setFormGender] = useState('Laki-laki');
  const [formDob, setFormDob] = useState('');

  const [formNamaUsaha, setFormNamaUsaha] = useState('');
  const [formJenisUsaha, setFormJenisUsaha] = useState('');
  const [formLokasiUsaha, setFormLokasiUsaha] = useState('');
  const [formTahunBerdiri, setFormTahunBerdiri] = useState('');
  const [formKeperluan, setFormKeperluan] = useState(''); // also acts as Tujuan Pembuatan SKU
  const [uploadedLokasiUsaha, setUploadedLokasiUsaha] = useState(null);

  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rejectionMessage, setRejectionMessage] = useState(null);
  const [newsList, setNewsList] = useState([]);

  // Banner Slides Mock Data with premium landscapes
  const slides = [
    {
      id: 1,
      title: "Desa Hanura Digital",
      desc: "Pelayanan administrasi kependudukan desa kini lebih cepat, dekat, dan mudah langsung dari HP Anda.",
      badge: "LAYANAN MANDIRI",
      badgeColor: "#10b981",
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80"
    },
    {
      id: 2,
      title: "Pengajuan Surat Online",
      desc: "Ajukan Surat Domisili, Keterangan Usaha, & Pengantar RT/RW online dalam waktu kurang dari 5 menit!",
      badge: "FITUR UNGGULAN",
      badgeColor: "#f59e0b",
      image: "https://images.unsplash.com/photo-1450133064473-71024230f91b?w=600&auto=format&fit=crop&q=80"
    },
    {
      id: 3,
      title: "Gotong Royong Dusun 3",
      desc: "Agenda Mingguan: Aksi bersih lingkungan bersama seluruh warga Dusun 3 hari Ahad mulai pukul 07.00 WIB.",
      badge: "AGEND DESA",
      badgeColor: "#3b82f6",
      image: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=600&auto=format&fit=crop&q=80"
    }
  ];

  // Auto-advance slides every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Auto-advance E-Surat banner slides every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setEsuratSlide((prev) => (prev + 1) % 3);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  // Auto-populate form fields from logged-in user profile details
  useEffect(() => {
    if (activeTab.startsWith('form_') && currentUser) {
      setFormNama(currentUser.name || '');
      setFormNik(currentUser.nik || '');
      setFormKk(currentUser.nomor_kk || '');
      setFormGender(currentUser.jenis_kelamin || 'Laki-laki');
      if (currentUser.tanggal_lahir) {
        try {
          const dob = typeof currentUser.tanggal_lahir === 'string' 
            ? currentUser.tanggal_lahir.substring(0, 10) 
            : new Date(currentUser.tanggal_lahir).toISOString().substring(0, 10);
          setFormDob(dob);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [activeTab, currentUser]);


  // ─── Helper: API Fetch dengan Auto-Logout jika Token Tidak Valid ───────────
  // Jika server mengembalikan 401 (Unauthenticated), token sudah tidak berlaku.
  // Helper ini otomatis menghapus sesi dan mengarahkan ke halaman login —
  // tanpa user perlu manual clear localStorage.
  const apiFetch = async (url, options = {}) => {
    const token = localStorage.getItem('token');
    const defaultHeaders = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      ...options.headers,
    };
    const response = await fetch(url, { ...options, headers: defaultHeaders });
    if (response.status === 401) {
      // Token tidak valid / sudah kedaluwarsa → paksa logout
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
      throw new Error('Sesi Anda telah berakhir. Silakan login kembali.');
    }
    return response;
  };
  // ────────────────────────────────────────────────────────────────────────────

  // Fetch real-time E-Surat history list from Laravel Backend API
  useEffect(() => {
    if (activeTab === 'surat') {
      const fetchHistory = async () => {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/login'); return; }

        try {
          const response = await apiFetch('http://127.0.0.1:8000/api/surat/history');
          const result = await response.json();
          if (result.success) {
            setHistoryList(result.data);
          }
        } catch (error) {
          console.error('Error fetching history:', error);
        }
      };
      fetchHistory();
    }
  }, [activeTab, formSubmitted]);

  // Fetch Berita Desa from Laravel API
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/berita');
        const data = await response.json();
        if (Array.isArray(data)) {
          setNewsList(data);
        }
      } catch (error) {
        console.error('Error fetching berita:', error);
      }
    };
    fetchNews();
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };



  // API Submit Handler to send dynamic data to Laravel & MySQL
  const handleSubmit = async () => {
    if (!formNama) {
      alert('Harap isi Nama Lengkap!');
      return;
    }
    if (!formNik) {
      alert('Harap isi NIK!');
      return;
    }
    if (!formGender) {
      alert('Harap pilih Jenis Kelamin!');
      return;
    }
    if (!formDob) {
      alert('Harap isi Tanggal Lahir!');
      return;
    }
    if (!alamat) {
      alert('Harap isi Alamat Domisili!');
      return;
    }
    if (!uploadedFile) {
      alert('Harap unggah Surat Pengantar RT/RW!');
      return;
    }
    if (!uploadedKtp) {
      alert('Harap unggah berkas KTP!');
      return;
    }
    if (!uploadedKk) {
      alert('Harap unggah berkas Kartu Keluarga (KK)!');
      return;
    }

    if (activeTab === 'form_usaha') {
      if (!formNamaUsaha) { alert('Harap isi Nama Usaha!'); return; }
      if (!formJenisUsaha) { alert('Harap isi Jenis Usaha!'); return; }
      if (!formLokasiUsaha) { alert('Harap isi Lokasi Usaha!'); return; }
      if (!formTahunBerdiri) { alert('Harap isi Tahun Berdiri!'); return; }
      if (!formKeperluan) { alert('Harap isi Tujuan Pembuatan SKU!'); return; }
      if (!uploadedLokasiUsaha) { alert('Harap unggah Foto Lokasi Usaha!'); return; }
    }

    setLoading(true);

    // Map activeTab to jenis_surat
    let jenisSurat = 'domisili';
    let detailKeperluan = `Pengajuan Surat Keterangan Domisili warga atas nama ${formNama}, berdomisili di ${alamat}.`;

    if (activeTab === 'form_usaha') {
      jenisSurat = 'keterangan_usaha';
      detailKeperluan = `Tujuan SKU: ${formKeperluan}`;
    } else if (activeTab === 'form_pindah') {
      jenisSurat = 'pengantar_rt_rw';
      detailKeperluan = `Pengajuan Surat Keterangan Pindah warga atas nama ${formNama}, berdomisili di ${alamat}.`;
    }

    const formData = new FormData();
    formData.append('jenis_surat', jenisSurat);
    formData.append('keperluan', detailKeperluan);

    // Append real user uploaded image files; fallback to dummy PNG blob for seamless testing
    const dummyBlob = new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130])], { type: 'image/png' });
    
    if (uploadedKtp && uploadedKtp instanceof File) {
      formData.append('file_ktp', uploadedKtp);
    } else {
      formData.append('file_ktp', dummyBlob, 'ktp.png');
    }

    if (uploadedKk && uploadedKk instanceof File) {
      formData.append('file_kk', uploadedKk);
    } else {
      formData.append('file_kk', dummyBlob, 'kk.png');
    }

    if (uploadedFile && uploadedFile instanceof File) {
      formData.append('file_rt_rw', uploadedFile);
    } else {
      formData.append('file_rt_rw', dummyBlob, 'rt_rw.png');
    }

    if (activeTab === 'form_usaha') {
      formData.append('nama_usaha', formNamaUsaha);
      formData.append('jenis_usaha', formJenisUsaha);
      formData.append('lokasi_usaha', formLokasiUsaha);
      formData.append('tahun_berdiri_usaha', formTahunBerdiri);
      
      if (uploadedLokasiUsaha && uploadedLokasiUsaha instanceof File) {
        formData.append('file_lokasi_usaha', uploadedLokasiUsaha);
      } else {
        formData.append('file_lokasi_usaha', dummyBlob, 'lokasi.png');
      }
    }

    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await apiFetch('http://127.0.0.1:8000/api/surat/submit', {
        method: 'POST',
        body: formData
        // Catatan: JANGAN tambahkan 'Content-Type' di sini.
        // Browser harus set sendiri boundary untuk multipart/form-data.
      });

      const result = await response.json();
      setLoading(false);

      if (result.success) {
        setFormSubmitted(true);
      } else {
        alert('Gagal mengirim pengajuan: ' + (result.message || 'Error tidak dikenal'));
      }
    } catch (error) {
      setLoading(false);
      // Jika error adalah redirect login (dari apiFetch), tidak perlu alert lagi
      if (!error.message.includes('Sesi')) {
        alert('Gagal terhubung ke server Laravel! Pastikan server backend Anda menyala.');
      }
    }
  };

  return (
    <div className="home-container fade-in">
      
      {/* ==================== BURGER MENU DRAWER PANEL ==================== */}
      {isDrawerOpen && (
        <div className="drawer-overlay" onClick={() => setIsDrawerOpen(false)} />
      )}
      <aside className={`drawer-panel ${isDrawerOpen ? 'drawer-open' : ''}`}>
        <div className="drawer-header-row">
          <div className="drawer-logo-group">
            <span className="drawer-logo-title">SAI DESA</span>
          </div>
          <button className="drawer-close-btn" onClick={() => setIsDrawerOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Profile Card inside Drawer */}
        <div className="drawer-profile-card">
          <div className="drawer-avatar-badge-row">
            <div className="drawer-avatar-circle">N</div>
            <div className="verified-badge-pill">
              <ShieldCheck size={12} className="verified-icon" />
              <span>Verifikasi</span>
            </div>
          </div>
          <h2 className="drawer-profile-name">{currentUser?.name || 'Nama Tidak Diketahui'}</h2>
          <span className="drawer-profile-role">Warga Desa Hanura</span>
          
          <div className="drawer-profile-divider" />
          
          <div className="drawer-meta-group">
            <div className="drawer-meta-item">
              <span className="drawer-meta-label">NIK</span>
              <span className="drawer-meta-value">{currentUser?.nik || '-'}</span>
            </div>
            <div className="drawer-meta-item">
              <span className="drawer-meta-label">NO. KK</span>
              <span className="drawer-meta-value">{currentUser?.nomor_kk || '-'}</span>
            </div>
          </div>
        </div>

        {/* Navigation links inside drawer */}
        <nav className="drawer-nav-list">
          <div className="drawer-nav-item" onClick={() => { setIsDrawerOpen(false); alert('Menuju halaman Edit Profil!'); }}>
            <User size={18} className="drawer-item-icon" />
            <span>Edit Profil Saya</span>
          </div>
          <div className="drawer-nav-item" onClick={() => { setIsDrawerOpen(false); alert('Menuju Riwayat Pengajuan Surat!'); }}>
            <ClipboardList size={18} className="drawer-item-icon" />
            <span>Riwayat Surat</span>
          </div>
          <div className="drawer-nav-item" onClick={() => { setIsDrawerOpen(false); alert('Menuju Pengaturan Aplikasi!'); }}>
            <Settings size={18} className="drawer-item-icon" />
            <span>Pengaturan Akun</span>
          </div>
          <div className="drawer-nav-item" onClick={() => { setIsDrawerOpen(false); alert('Hubungi Call Center Desa: (0721) 123456'); }}>
            <PhoneCall size={18} className="drawer-item-icon" />
            <span>Hubungi Bantuan</span>
          </div>
          
          <div className="drawer-logout-divider" />
          
          <div className="drawer-nav-item drawer-item-logout" onClick={() => {
            setIsDrawerOpen(false);
            if(confirm('Apakah Anda yakin ingin keluar dari akun?')) {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              navigate('/login');
            }
          }}>
            <LogOut size={18} className="drawer-logout-icon" />
            <span>Keluar Akun</span>
          </div>
        </nav>

        <div className="drawer-footer">
          <span>Versi Aplikasi 1.0.0</span>
          <span>© Pemerintah Desa Hanura 2026</span>
        </div>
      </aside>
      {/* ==================================================================== */}

      <div className="home-scrollable-content">
        {activeTab === 'home' && (
          <>
            {/* 1. Green Premium Header Section */}
        <header className="home-header">
          
          {/* Header Bar Row (Burger Menu | Title | Bell) - Floating transparently over the slider */}
          <div className="header-welcome-row">
            <button className="header-burger-btn" onClick={() => setIsDrawerOpen(true)}>
              <Menu size={20} className="header-burger-icon" />
            </button>
            <h1 className="header-bar-center-title">SAI DESA</h1>
            <div className="header-bell-wrapper" onClick={() => {
              setNotifications(0);
              alert('Notifikasi Warga:\n1. E-surat Domisili Anda selesai ditandatangani.\n2. Jadwal Posyandu terpadu hari Rabu esok.\n3. Penyaluran bansos BLT hari Jumat.');
            }}>
              <Bell size={18} className="header-bell-icon" />
              {notifications > 0 && <span className="bell-badge-pulse">{notifications}</span>}
            </div>
          </div>

          {/* Interactive Carousel/Slider Container replacing static welcome greeting */}
          <div className="header-carousel-container">
            <div className="carousel-slide-view">
              <div 
                className="carousel-slide-card" 
                style={{ backgroundImage: `linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.8) 100%), url(${slides[currentSlide].image})` }}
              >
                <div className="carousel-text-content">
                  <span className="carousel-slide-badge" style={{ backgroundColor: slides[currentSlide].badgeColor }}>
                    {slides[currentSlide].badge}
                  </span>
                  <h2 className="carousel-slide-title">{slides[currentSlide].title}</h2>
                  <p className="carousel-slide-desc">{slides[currentSlide].desc}</p>
                </div>

                {/* Dots Indikator Melayang di Dalam Gambar Slider */}
                <div className="carousel-dots-overlay">
                  {slides.map((_, idx) => (
                    <span 
                      key={idx} 
                      className={`carousel-dot ${idx === currentSlide ? 'dot-active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSlide(idx);
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

        </header>

        {/* 2. Unified Status Bar Card (Ramping, Mewah, & Bebas Teks Patah) */}
        <section className="status-bar-container">
          <div className="status-bar-card">
            {/* Total Penduduk Column */}
            <div className="status-bar-item" onClick={() => alert('Total Penduduk: 5.245 Warga terdaftar.')}>
              <Users size={16} className="status-bar-icon color-emerald" />
              <span className="status-bar-value">5.245</span>
              <span className="status-bar-label">Penduduk</span>
            </div>

            <div className="status-bar-divider" />

            {/* Penerima Bansos Column */}
            <div className="status-bar-item" onClick={() => { setActiveTab('surat'); setSuratTab('selesai'); }}>
              <HandCoins size={16} className="status-bar-icon color-amber" />
              <span className="status-bar-value">1.230</span>
              <span className="status-bar-label">Bansos</span>
            </div>

            <div className="status-bar-divider" />

            {/* E-Surat Diproses Column */}
            <div className="status-bar-item" onClick={() => { setActiveTab('surat'); setSuratTab('diproses'); }}>
              <FileText size={16} className="status-bar-icon color-blue" />
              <span className="status-bar-value">310</span>
              <span className="status-bar-label">E-Surat</span>
            </div>
          </div>
        </section>

        {/* Main content body */}
        <main className="home-main">
          {/* Urgent Announcement Banner */}
          <div className="announcement-banner" onClick={() => alert('Pembagian Bansos PKH Tahap 3 dijadwalkan hari Jumat ini pukul 09.00 WIB di Balai Desa. Harap membawa KTP dan KK asli.')}>
            <div className="announcement-icon-bg">
              <Volume2 size={16} className="announcement-icon" />
            </div>
            <div className="announcement-text-wrapper">
              <span className="announcement-tag">PENGUMUMAN DESA</span>
              <p className="announcement-message">Bansos PKH Tahap 3 cair hari Jumat ini di Balai Desa!</p>
            </div>
          </div>

        {/* 3. Berita Terbaru Section (Premium Horizontal Scroll Grid) */}
        <section className="news-section">
          <div className="section-header-row">
            <h2 className="section-title">Berita Terbaru</h2>
            <button className="view-all-btn" onClick={() => alert('Menuju Halaman Galeri Berita Desa!')}>Lihat Semua</button>
          </div>

          {/* Baris Berita Geser Samping (Horizontal Scroll) */}
          <div className="news-scroll-row">
            {newsList.map((news) => (
              <div 
                key={news.id} 
                className="vertical-news-card"
                onClick={() => alert(`Membaca Detail Berita:\n"${news.title}"`)}
              >
                {/* Visual Cover Image on Top */}
                <div className="news-card-image-wrapper">
                  <img src={news.image} alt={news.title} className="news-card-img" />
                </div>

                {/* News Metadata & Typography Content on Bottom */}
                <div className="news-card-body">
                  <div className="news-card-top-meta">
                    <span className="news-category-pill" style={{ backgroundColor: (news.category_color || '#3b82f6') + '22', color: news.category_color || '#3b82f6' }}>
                      {news.category || 'Berita'}
                    </span>
                    <span className="news-date">
                      {new Date(news.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  
                  <h3 className="news-card-title">{news.title}</h3>
                  <p className="news-card-excerpt">{news.excerpt}</p>
                  
                  <div className="news-card-footer">
                    <span className="news-read-more-link">Baca Selengkapnya →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

          {/* 4. Layanan Cepat Section (Apple/Gojek-Style Circular Action Badges) */}
          <section className="services-section">
            <h2 className="section-title">Layanan Cepat</h2>
            
            <div className="services-scroll-row">
              {/* Service 1: Ajukan Surat */}
              <div className="service-icon-card card-theme-emerald" onClick={() => setActiveTab('surat')}>
                <div className="service-icon-circle circle-theme-emerald">
                  <FileText size={22} className="service-icon-svg icon-emerald" />
                </div>
                <span className="service-card-label">Ajukan Surat</span>
              </div>

              {/* Service 2: Status Bansos */}
              <div className="service-icon-card card-theme-amber" onClick={() => { setActiveTab('surat'); setSuratTab('selesai'); }}>
                <div className="service-icon-circle circle-theme-amber">
                  <HandCoins size={22} className="service-icon-svg icon-amber" />
                </div>
                <span className="service-card-label">Status Bansos</span>
              </div>

              {/* Service 3: Lapor Aduan */}
              <div className="service-icon-card card-theme-rose" onClick={() => alert('Fitur Lapor Pengaduan sedang dipersiapkan!')}>
                <div className="service-icon-circle circle-theme-rose">
                  <MessageSquare size={22} className="service-icon-svg icon-rose" />
                </div>
                <span className="service-card-label">Lapor Aduan</span>
              </div>

              {/* Service 4: Peta Desa */}
              <div className="service-icon-card card-theme-blue" onClick={() => alert('Fitur Peta Desa sedang dipersiapkan!')}>
                <div className="service-icon-circle circle-theme-blue">
                  <MapPin size={22} className="service-icon-svg icon-blue" />
                </div>
                <span className="service-card-label">Peta Desa</span>
              </div>
            </div>
          </section>
        </main>
          </>
        )}

        {/* ==================== 📄 E-SURAT DASHBOARD VIEW ==================== */}
        {activeTab === 'surat' && (
          <div className="esurat-dashboard-view fade-in">
            {/* Header E-Surat */}
            <header className="esurat-header">
              {/* Decorative Glass Ornaments */}
              <div className="esurat-header-shape shape-1"></div>
              <div className="esurat-header-shape shape-2"></div>
              <div className="esurat-header-shape shape-3"></div>

              <div className="esurat-header-bar">
                <button className="esurat-back-btn" onClick={() => setActiveTab('home')}>
                  <ArrowLeft size={20} />
                </button>
                <div className="esurat-header-title-group">
                  <h1 className="esurat-header-title">E-Surat</h1>
                  <span className="esurat-header-subtitle">Desa Hanura - Kabupaten Pesawaran</span>
                </div>
                <div style={{ width: 32 }} /> {/* Spacer */}
              </div>

              {/* E-Surat Banner Slider Container */}
              <div className="esurat-banner-container">
                <div className="esurat-banner-wrapper">
                  {esuratSlide === 0 && (
                    <div className="esurat-banner-card fade-in">
                      <img 
                        src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=80" 
                        alt="Layanan Mandiri" 
                        className="banner-card-img" 
                      />
                      <div className="banner-card-overlay"></div>
                      <div className="banner-text-content">
                        <span className="banner-badge-text text-emerald">LAYANAN MANDIRI</span>
                        <h4>Layanan Mandiri Digital</h4>
                        <p>Ajukan permohonan surat kapan saja & di mana saja secara instan dari rumah Anda.</p>
                      </div>
                    </div>
                  )}

                  {esuratSlide === 1 && (
                    <div className="esurat-banner-card fade-in">
                      <img 
                        src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80" 
                        alt="Proses Kilat" 
                        className="banner-card-img" 
                      />
                      <div className="banner-card-overlay"></div>
                      <div className="banner-text-content">
                        <span className="banner-badge-text text-blue">PROSES KILAT</span>
                        <h4>Proses Kilat 10 Menit</h4>
                        <p>Surat Anda langsung diverifikasi dan ditandatangani secara digital oleh Kades.</p>
                      </div>
                    </div>
                  )}

                  {esuratSlide === 2 && (
                    <div className="esurat-banner-card fade-in">
                      <img 
                        src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&auto=format&fit=crop&q=80" 
                        alt="Persyaratan Praktis" 
                        className="banner-card-img" 
                      />
                      <div className="banner-card-overlay"></div>
                      <div className="banner-text-content">
                        <span className="banner-badge-text text-amber">UNGGAH MUDAH</span>
                        <h4>Persyaratan Praktis</h4>
                        <p>Cukup ambil foto KTP & Kartu Keluarga langsung dari kamera ponsel pintar Anda.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Banner Indicators (Dinamis Kapsul) */}
                <div className="esurat-banner-dots">
                  <span 
                    className={`banner-dot ${esuratSlide === 0 ? 'dot-active' : ''}`}
                    onClick={() => setEsuratSlide(0)}
                  />
                  <span 
                    className={`banner-dot ${esuratSlide === 1 ? 'dot-active' : ''}`}
                    onClick={() => setEsuratSlide(1)}
                  />
                  <span 
                    className={`banner-dot ${esuratSlide === 2 ? 'dot-active' : ''}`}
                    onClick={() => setEsuratSlide(2)}
                  />
                </div>
              </div>
            </header>

            {/* Sub-Tabs: Diproses | Ditolak | Selesai */}
            <div className="esurat-tabs-switcher">
              <button 
                className={`esurat-tab-btn ${suratTab === 'diproses' ? 'tab-active' : ''}`}
                onClick={() => setSuratTab('diproses')}
              >
                Surat Diproses
              </button>
              <button 
                className={`esurat-tab-btn ${suratTab === 'ditolak' ? 'tab-active' : ''}`}
                onClick={() => setSuratTab('ditolak')}
              >
                Surat Ditolak
              </button>
              <button 
                className={`esurat-tab-btn ${suratTab === 'selesai' ? 'tab-active' : ''}`}
                onClick={() => setSuratTab('selesai')}
              >
                Surat Selesai
              </button>
            </div>

            {/* Citizen ID Card */}
            <section className="esurat-profile-section">
              <div className="citizen-id-card">
                <div className="id-card-header">
                  <div className="id-card-logo-group">
                    <img src={logoDesa} alt="Logo Desa" className="id-card-logo" />
                    <div>
                      <h4>DESA HANURA</h4>
                      <span>KARTU IDENTITAS WARGA DIGITAL</span>
                    </div>
                  </div>
                  <div className="id-card-status-badge">
                    <ShieldCheck size={12} className="shield-icon" />
                    <span>Terverifikasi</span>
                  </div>
                </div>

                <div className="id-card-body">
                  <div className="id-card-info">
                    <div className="info-item">
                      <span className="info-label">Nama Lengkap</span>
                      <span className="info-value">{currentUser?.name || '-'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">NIK</span>
                      <span className="info-value">{currentUser?.nik || '-'}</span>
                    </div>
                  </div>
                  <div className="id-card-avatar-wrapper">
                    <img 
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" 
                      alt="User Avatar"
                      className="id-card-avatar" 
                    />
                    <button className="id-card-action-btn" onClick={() => alert('Fitur Pembaruan Data Warga!')}>
                      Perbarui Data
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Menu Layanan Surat (Hanya Tampil Saat Surat Diproses) */}
            {suratTab === 'diproses' && (
              <section className="esurat-menu-section">
                <h2 className="esurat-section-title">Menu Layanan Surat</h2>
                <div className="esurat-menu-grid">
                  <div className="esurat-menu-card" onClick={() => setActiveTab('form_domisili')}>
                    <div className="menu-card-icon-bg bg-emerald">
                      <FileText size={20} className="menu-icon icon-emerald" />
                    </div>
                    <span className="menu-card-title">Surat Domisili</span>
                  </div>

                  <div className="esurat-menu-card" onClick={() => setActiveTab('form_usaha')}>
                    <div className="menu-card-icon-bg bg-amber">
                      <HandCoins size={20} className="menu-icon icon-amber" />
                    </div>
                    <span className="menu-card-title">Surat Keterangan Usaha</span>
                  </div>

                  <div className="esurat-menu-card" onClick={() => setActiveTab('form_pindah')}>
                    <div className="menu-card-icon-bg bg-rose">
                      <Users size={20} className="menu-icon icon-rose" />
                    </div>
                    <span className="menu-card-title">Surat Keterangan Pindah</span>
                  </div>
                </div>
              </section>
            )}

            {/* Riwayat Surat Terbaru list (Loaded dynamically from MySQL via API) */}
            <section className="esurat-history-section">
              <h2 className="esurat-section-title">Riwayat Surat Terbaru</h2>
              <div className="history-list">
                {historyList.filter(item => item.status === suratTab).length === 0 ? (
                  <div className="history-empty-state">
                    <p>Tidak ada pengajuan surat dengan status ini.</p>
                  </div>
                ) : (
                  historyList
                    .filter(item => item.status === suratTab)
                    .map((item) => {
                      let title = 'Surat Keterangan Domisili';
                      if (item.jenis_surat === 'keterangan_usaha') {
                        title = 'Surat Keterangan Usaha';
                      } else if (item.jenis_surat === 'pengantar_rt_rw') {
                        title = 'Surat Keterangan Pindah';
                      }

                      const dateFormatted = new Date(item.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      });

                      const handleItemClick = () => {
                        if (item.status === 'diproses') {
                          alert(`${title} Anda sedang ditinjau dan divalidasi oleh staf pelayanan Desa Hanura.`);
                        } else if (item.status === 'selesai') {
                          alert(`Pengajuan Selesai & Disetujui!\n\nNomor Surat Resmi: ${item.nomor_surat}\n\nSurat fisik Anda sudah dapat diambil di Kantor Desa Hanura.`);
                        }
                      };

                      return (
                        <div 
                          key={item.id} 
                          className={`history-item-new status-${item.status}`} 
                        >
                          <div className="history-details-new">
                            <h4>{title}</h4>
                            <span>{dateFormatted}</span>
                          </div>
                          <div className="history-action-new">
                            {item.status === 'selesai' && (
                              <button 
                                className="history-btn-selesai"
                                onClick={handleItemClick}
                              >
                                Download
                              </button>
                            )}
                            {item.status === 'ditolak' && (
                              <button 
                                className="history-btn-ditolak"
                                onClick={() => setRejectionMessage(item.keterangan_penolakan || 'Mohon data yang ada masukan tidak akurat')}
                              >
                                Ditolak
                              </button>
                            )}
                            {item.status === 'diproses' && (
                              <span className="history-label-diproses">Diproses</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </section>
          </div>
        )}

        {/* ==================== 📝 DYNAMIC SURAT REQUEST FORMS ==================== */}
        {activeTab.startsWith('form_') && (
          <div className="esurat-form-view fade-in">
            {/* Header Form - Flat Solid Green with ChevronLeft */}
            <header className="form-header-flat">
              <button className="form-header-back-btn" onClick={() => {
                setFormNama('');
                setFormNik('');
                setFormKk('');
                setFormGender('');
                setFormDob('');
                setAlamat('');
                setUploadedFile(null);
                setUploadedKtp(null);
                setUploadedKk(null);
                setActiveTab('surat');
              }}>
                <ChevronLeft size={24} />
              </button>
              <h1 className="form-header-title">
                {activeTab === 'form_domisili' && "Surat Keterangan Domisili"}
                {activeTab === 'form_usaha' && "Surat Keterangan Usaha"}
                {activeTab === 'form_pindah' && "Surat Keterangan Pindah"}
              </h1>
            </header>

            {/* Official Letterhead (Kop Surat Resmi Desa) - Matching the exact simple layout */}
            <section className="kop-surat-container-warga">
              <div className="kop-surat-card-warga">
                <img src={logoDesa} alt="Logo Desa Hanura" className="kop-logo-warga" />
                <div className="kop-text-warga">
                  <h3>Desa Hanura</h3>
                  <p>Jl. Jendral Ahmad yani No 27</p>
                  <p>Kecamatan Teluk Pandan Kabupaten Peswaran</p>
                  <p>Provinsi Lampung, Kode pos 35454</p>
                </div>
              </div>
              <div className="kop-divider-line-warga" />
            </section>

            {/* Form Bold Uppercase Title */}
            <div className="form-title-badge-warga">
              {activeTab === 'form_domisili' && "FORM SURAT KETERANGAN DOMISILI"}
              {activeTab === 'form_usaha' && "FORM SURAT KETERANGAN USAHA"}
              {activeTab === 'form_pindah' && "FORM SURAT KETERANGAN PINDAH"}
            </div>

            {/* Form Fields Card and Sections */}
            <main className="form-main-content-warga">
              <div className="form-section-title-warga">A. Data Pemohon</div>
              
              <div className="form-card-box-warga">
                {/* Nama Lengkap */}
                <div className="form-group-warga">
                  <label className="form-label-warga">Nama Lengkap</label>
                  <input 
                    type="text" 
                    className="form-input-warga" 
                    placeholder="Masukan Nama Lengkap"
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                  />
                </div>

                {/* NIK & Nomor KK in 2 Columns */}
                <div className="form-row-2col-warga">
                  <div className="form-group-warga">
                    <label className="form-label-warga">NIK</label>
                    <input 
                      type="text" 
                      className="form-input-warga" 
                      placeholder="Nomor KTP"
                      value={formNik}
                      onChange={(e) => setFormNik(e.target.value)}
                    />
                  </div>
                  <div className="form-group-warga">
                    <label className="form-label-warga">Nomor KK</label>
                    <input 
                      type="text" 
                      className="form-input-warga" 
                      placeholder="Nomor KK"
                      value={formKk}
                      onChange={(e) => setFormKk(e.target.value)}
                    />
                  </div>
                </div>

                {/* Jenis Kelamin & Tanggal Lahir in 2 Columns */}
                <div className="form-row-2col-warga">
                  <div className="form-group-warga">
                    <label className="form-label-warga">Jenis Kelamin</label>
                    <select 
                      className="form-select-warga" 
                      value={formGender}
                      onChange={(e) => setFormGender(e.target.value)}
                    >
                      <option value="" disabled hidden>Pilih Jenis Kelamin</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                  <div className="form-group-warga">
                    <label className="form-label-warga">Tanggal Lahir</label>
                    <input 
                      type="date" 
                      className="form-input-warga" 
                      value={formDob}
                      onChange={(e) => setFormDob(e.target.value)}
                    />
                  </div>
                </div>

                {/* Alamat Domisili */}
                <div className="form-group-warga">
                  <label className="form-label-warga">Alamat Domisili</label>
                  <input 
                    type="text" 
                    className="form-input-warga" 
                    placeholder="Masukan alamat domisili sekrang"
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                  />
                </div>

                {activeTab === 'form_pindah' && (
                  <div className="form-group-warga">
                    <label className="form-label-warga">Alamat Tujuan Pindah</label>
                    <input type="text" className="form-input-warga" placeholder="Masukan alamat lengkap daerah tujuan pindah" />
                  </div>
                )}
              </div>

              {/* B. Data Usaha Section (Khusus SKU) */}
              {activeTab === 'form_usaha' && (
                <>
                  <div className="form-section-title-warga margin-top-section">B. Data Usaha</div>
                  <div className="form-card-box-warga">
                    <div className="form-group-warga">
                      <label className="form-label-warga">Nama Usaha</label>
                      <input 
                        type="text" 
                        className="form-input-warga" 
                        placeholder="Contoh : Toko Jaya"
                        value={formNamaUsaha}
                        onChange={(e) => setFormNamaUsaha(e.target.value)}
                      />
                    </div>
                    <div className="form-group-warga">
                      <label className="form-label-warga">Jenis Usaha</label>
                      <input 
                        type="text" 
                        className="form-input-warga" 
                        placeholder="Contoh: Warung, UMKM, Jasa, Pertanian, dll"
                        value={formJenisUsaha}
                        onChange={(e) => setFormJenisUsaha(e.target.value)}
                      />
                    </div>
                    <div className="form-group-warga">
                      <label className="form-label-warga">Lokasi Usaha (Alamat Fisik)</label>
                      <input 
                        type="text" 
                        className="form-input-warga" 
                        placeholder="Masukan Alamat Lengkap Usaha"
                        value={formLokasiUsaha}
                        onChange={(e) => setFormLokasiUsaha(e.target.value)}
                      />
                    </div>
                    <div className="form-group-warga">
                      <label className="form-label-warga">Tahun Berdiri Usaha</label>
                      <input 
                        type="date" 
                        className="form-input-warga" 
                        value={formTahunBerdiri}
                        onChange={(e) => setFormTahunBerdiri(e.target.value)}
                      />
                    </div>
                    <div className="form-group-warga">
                      <label className="form-label-warga">Tujuan Pembuatan SKU</label>
                      <input 
                        type="text" 
                        className="form-input-warga" 
                        placeholder="contoh: syarat pengajuan kredit mikro, syarat perizinan, dll"
                        value={formKeperluan}
                        onChange={(e) => setFormKeperluan(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Persyaratan Section */}
              <div className="form-section-title-warga margin-top-section">
                {activeTab === 'form_usaha' ? 'C. Persyaratan' : 'B. Persyaratan'}
              </div>
              
              <div className="form-card-box-warga">
                {/* Real HTML5 Hidden File Inputs accepting PNG, JPG, JPEG, and PDF */}
                <input 
                  type="file" 
                  id="input-file-rt-rw" 
                  accept=".png,.jpg,.jpeg,.pdf"
                  style={{ display: 'none' }} 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUploadedFile(e.target.files[0]);
                    }
                  }} 
                />
                <input 
                  type="file" 
                  id="input-file-ktp" 
                  accept=".png,.jpg,.jpeg,.pdf"
                  style={{ display: 'none' }} 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUploadedKtp(e.target.files[0]);
                    }
                  }} 
                />
                <input 
                  type="file" 
                  id="input-file-kk" 
                  accept=".png,.jpg,.jpeg,.pdf"
                  style={{ display: 'none' }} 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUploadedKk(e.target.files[0]);
                    }
                  }} 
                />

                <input 
                  type="file" 
                  id="input-file-lokasi-usaha" 
                  accept=".png,.jpg,.jpeg,.pdf"
                  style={{ display: 'none' }} 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUploadedLokasiUsaha(e.target.files[0]);
                    }
                  }} 
                />

                {/* 1. Surat Pengantar RT/RW */}
                <div className="requirement-row-warga">
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className="requirement-label-warga">Surat Pengantar RT/RW</span>
                    {uploadedFile && (
                      <span style={{ fontSize: '0.7rem', color: '#10b981', marginTop: '2px', wordBreak: 'break-all' }}>
                        {uploadedFile.name}
                      </span>
                    )}
                  </div>
                  {uploadedFile ? (
                    <button className="upload-btn-warga uploaded" onClick={() => setUploadedFile(null)}>
                      Terunggah ✓
                    </button>
                  ) : (
                    <button 
                      className="upload-btn-warga" 
                      onClick={() => document.getElementById('input-file-rt-rw').click()}
                    >
                      Upload
                    </button>
                  )}
                </div>

                <div className="requirement-row-divider-warga" />

                {/* 2. Kartu Tanda Penduduk (KTP) */}
                <div className="requirement-row-warga">
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className="requirement-label-warga">Kartu Tanda Penduduk (KTP)</span>
                    {uploadedKtp && (
                      <span style={{ fontSize: '0.7rem', color: '#10b981', marginTop: '2px', wordBreak: 'break-all' }}>
                        {uploadedKtp.name}
                      </span>
                    )}
                  </div>
                  {uploadedKtp ? (
                    <button className="upload-btn-warga uploaded" onClick={() => setUploadedKtp(null)}>
                      Terunggah ✓
                    </button>
                  ) : (
                    <button 
                      className="upload-btn-warga" 
                      onClick={() => document.getElementById('input-file-ktp').click()}
                    >
                      Upload
                    </button>
                  )}
                </div>

                <div className="requirement-row-divider-warga" />

                {/* 3. Kartu Keluarga (KK) */}
                <div className="requirement-row-warga">
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className="requirement-label-warga">Kartu Keluarga (KK)</span>
                    {uploadedKk && (
                      <span style={{ fontSize: '0.7rem', color: '#10b981', marginTop: '2px', wordBreak: 'break-all' }}>
                        {uploadedKk.name}
                      </span>
                    )}
                  </div>
                  {uploadedKk ? (
                    <button className="upload-btn-warga uploaded" onClick={() => setUploadedKk(null)}>
                      Terunggah ✓
                    </button>
                  ) : (
                    <button 
                      className="upload-btn-warga" 
                      onClick={() => document.getElementById('input-file-kk').click()}
                    >
                      Upload
                    </button>
                  )}
                </div>

                {activeTab === 'form_usaha' && (
                  <>
                    <div className="requirement-row-divider-warga" />
                    
                    {/* 4. Foto Lokasi Usaha (Khusus SKU) */}
                    <div className="requirement-row-warga">
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="requirement-label-warga">Upload Foto Lokasi Usaha</span>
                        {uploadedLokasiUsaha && (
                          <span style={{ fontSize: '0.7rem', color: '#10b981', marginTop: '2px', wordBreak: 'break-all' }}>
                            {uploadedLokasiUsaha.name}
                          </span>
                        )}
                      </div>
                      {uploadedLokasiUsaha ? (
                        <button className="upload-btn-warga uploaded" onClick={() => setUploadedLokasiUsaha(null)}>
                          Terunggah ✓
                        </button>
                      ) : (
                        <button 
                          className="upload-btn-warga" 
                          onClick={() => document.getElementById('input-file-lokasi-usaha').click()}
                        >
                          Upload
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Centered Button Group: Batal (left) & Kirim (right) side by side */}
              <div className="form-buttons-row-warga">
                <button 
                  type="button"
                  className="form-warga-btn btn-secondary-warga"
                  onClick={() => {
                    setFormNama('');
                    setFormNik('');
                    setFormKk('');
                    setFormGender('');
                    setFormDob('');
                    setAlamat('');
                    setUploadedFile(null);
                    setUploadedKtp(null);
                    setUploadedKk(null);
                    setFormNamaUsaha('');
                    setFormJenisUsaha('');
                    setFormLokasiUsaha('');
                    setFormTahunBerdiri('');
                    setFormKeperluan('');
                    setUploadedLokasiUsaha(null);
                    setActiveTab('surat');
                  }}
                >
                  Batal
                </button>
                <button 
                  type="button"
                  className="form-warga-btn btn-primary-warga"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? 'Mengirim...' : 'Kirim'}
                </button>
              </div>
            </main>

            {/* Simulated Success Modal */}
            {formSubmitted && (
              <div className="success-modal-overlay">
                <div className="success-modal-card fade-in">
                  <div className="success-modal-icon-wrapper">
                    <CheckCircle2 size={42} className="modal-success-icon" />
                  </div>
                  <h2>Pengajuan Berhasil!</h2>
                  <p>Surat Anda telah berhasil dikirim ke Kantor Desa Hanura. Status surat akan segera diperbarui menjadi <strong>'Diproses'</strong>.</p>
                  <button 
                    className="modal-close-btn"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormNama('');
                      setFormNik('');
                      setFormKk('');
                      setFormGender('');
                      setFormDob('');
                      setAlamat('');
                      setUploadedFile(null);
                      setUploadedKtp(null);
                      setUploadedKk(null);
                      setActiveTab('surat');
                      setSuratTab('diproses');
                    }}
                  >
                    Kembali ke Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Alasan Penolakan */}
        {rejectionMessage && (
          <div className="rejection-modal-overlay">
            <div className="rejection-modal-card fade-in">
              <button 
                className="rejection-modal-close" 
                onClick={() => setRejectionMessage(null)}
              >
                <X size={20} color="#000" />
              </button>
              <div className="rejection-modal-content">
                <h3>{rejectionMessage}</h3>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. Bottom Navigation Bar with dynamic tabs indicator */}
      <nav className="bottom-nav">
        <button 
          className="nav-item"
          onClick={() => setActiveTab('home')}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          {activeTab === 'home' ? (
            <div className="active-pill-button">
              <Home size={18} className="pill-icon" />
              <span className="pill-text">Home</span>
            </div>
          ) : (
            <Home size={22} className="nav-icon-grey" />
          )}
        </button>

        <button 
          className="nav-item"
          onClick={() => setActiveTab('surat')}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          {activeTab === 'surat' || activeTab.startsWith('form_') ? (
            <div className="active-pill-button">
              <ClipboardList size={18} className="pill-icon" />
              <span className="pill-text">E-Surat</span>
            </div>
          ) : (
            <ClipboardList size={22} className="nav-icon-grey" />
          )}
        </button>

        <button 
          className="nav-item"
          onClick={() => setIsDrawerOpen(true)} // Open profile drawer on profile click as well! Perfect synergy!
          style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          <User size={22} className="nav-icon-grey" />
        </button>
      </nav>
    </div>
  );
}
