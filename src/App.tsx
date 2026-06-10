import { useState, useEffect } from 'react';
import { User } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import NapThe from './components/NapThe';
import MuaRobux from './components/MuaRobux';
import MuaAcc from './components/MuaAcc';
import LichSuGiaoDich from './components/LichSuGiaoDich';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import { ShieldCheck, MessageSquare, Phone, MapPin, Sparkles, Heart } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  const [stats, setStats] = useState({
    totalUsers: 148,
    totalRobuxSold: 582400,
    totalCardsProcessed: 1290,
    totalAccountsSold: 120,
    rates: { robuxAuto: 8.5, robuxGroup: 7.0 }
  });

  // Load session from localStorage on mount
  useEffect(() => {
    document.title = 'VietDuyRobux';
    const savedToken = localStorage.getItem('vdr_token');
    if (savedToken) {
      setToken(savedToken);
      fetchUserProfile(savedToken);
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      if (data) {
        setStats(data);
      }
    } catch (e) {
      console.error('Error fetching statistics:', e);
    }
  };

  const fetchUserProfile = async (authToken: string) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setUser(data.user);
      } else {
        // Token expired/invalid
        handleLogout();
      }
    } catch (e) {
      console.error('Profile load error:', e);
    }
  };

  const handleAuthSuccess = (authUser: User, authToken: string) => {
    setUser(authUser);
    setToken(authToken);
    localStorage.setItem('vdr_token', authToken);
    fetchStats(); // Update counters if registration
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('vdr_token');
    setActiveTab('home');
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleRefreshUser = () => {
    if (token) {
      fetchUserProfile(token);
    }
    fetchStats();
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-between">
      {/* Navbar segment */}
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* Main interactive viewport container */}
      <main className="flex-grow">
        {activeTab === 'home' && (
          <div className="space-y-4">
            <Hero stats={stats} onCTA={setActiveTab} />
            
            {/* Quick Service directory previews inside general Home */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="text-center mb-10">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white text-heading">
                  Chuyên Mục Dịch Vụ Nổi Bật
                </h2>
                <p className="text-zinc-500 text-xs sm:text-sm mt-1">
                  Chọn nhanh lối tắt dịch vụ hoặc kéo lên menu để trải nghiệm đầy đủ tính năng ưu việt.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Promo 1: Nạp thẻ */}
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col justify-between items-start space-y-4 vdr-card-glow text-card">
                  <div className="bg-amber-500/10 text-amber-500 px-3 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider">
                    Chiết Khấu 0%
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-lg">Gạch Thẻ Siêu Tốc</h3>
                    <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed font-light">
                      Chấp nhận các loại thẻ cào điện thoại và game phổ biến: Viettel, Vinaphone, Zing, Gate... Xử lý tự động cộng ví tức thời.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('nap-the')}
                    className="text-amber-500 hover:text-amber-400 font-bold text-xs flex items-center transition cursor-pointer"
                  >
                    <span>Nạp tiền ngay</span>
                    <span className="ml-1">➔</span>
                  </button>
                </div>

                {/* Promo 2: Mua robux */}
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col justify-between items-start space-y-4 vdr-card-glow text-card">
                  <div className="bg-amber-500/10 text-amber-500 px-3 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider">
                    Tỉ Lệ Siêu Hời
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-lg">Hệ Thống Mua Robux</h3>
                    <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed font-light">
                      Sở hữu Robux Group Pay hoặc Robux 120h an toàn 100%, bảo mật sạch từ đại lý ủy quyền Roblox tại VietDuyRobux.com.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('mua-robux')}
                    className="text-amber-500 hover:text-amber-400 font-bold text-xs flex items-center transition cursor-pointer"
                  >
                    <span>Tính phí quy đổi</span>
                    <span className="ml-1">➔</span>
                  </button>
                </div>

                {/* Promo 3: Mua Acc */}
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col justify-between items-start space-y-4 vdr-card-glow text-card">
                  <div className="bg-amber-500/10 text-amber-500 px-3 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider">
                    Kho Acc Đa Dạng
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-lg">Kho Hàng Acc Roblox VIP</h3>
                    <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed font-light">
                      Sở hữu ngay tài khoản Blox Fruits max level cực khủng có sẵn kiếm hiếm, quả ác quỷ dồi dào, Blade Ball, Pet Simulator với giá tiết kiệm nhất.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('mua-acc')}
                    className="text-amber-500 hover:text-amber-400 font-bold text-xs flex items-center transition cursor-pointer"
                  >
                    <span>Truy cập cửa hàng</span>
                    <span className="ml-1">➔</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'nap-the' && (
          <NapThe
            user={user}
            onOpenAuth={() => handleOpenAuth('login')}
            onRefreshUser={handleRefreshUser}
          />
        )}

        {activeTab === 'mua-robux' && (
          <MuaRobux
            user={user}
            rates={stats.rates}
            onOpenAuth={() => handleOpenAuth('login')}
            onRefreshUser={handleRefreshUser}
          />
        )}

        {activeTab === 'mua-acc' && (
          <MuaAcc
            user={user}
            onOpenAuth={() => handleOpenAuth('login')}
            onRefreshUser={handleRefreshUser}
          />
        )}

        {activeTab === 'lich-su' && (
          <LichSuGiaoDich
            user={user}
            onRefreshUser={handleRefreshUser}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            user={user}
            onRefreshUser={handleRefreshUser}
          />
        )}
      </main>

      {/* Footer support block */}
      <footer className="bg-zinc-925 border-t border-zinc-800 pt-12 pb-8 text-xs text-zinc-500 leading-relaxed font-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-10">
            {/* Left Col: Info */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center space-x-2 text-lg font-bold text-white">
                <div className="bg-amber-500 text-zinc-950 px-2 py-0.5 rounded uppercase font-extrabold tracking-tight">VDR</div>
                <span className="font-heading font-black tracking-tighter">VIETDUY<span className="text-amber-500 font-heading font-black">ROBUX.COM</span></span>
              </div>
              <p className="max-w-md text-zinc-400 font-light">
                VietDuyRobux.com - Thương hiệu cung cấp dịch vụ game Roblox hàng đầu, gạch thẻ tự động uy tín, bán acc giá rẻ, bảo mật tối cao và chăm sóc khách hàng chuyên nghiệp chu đáo.
              </p>
              <div className="flex items-center space-x-2 text-zinc-400">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Trụ sở chính: Hà Nội, Việt Nam</span>
              </div>
            </div>

            {/* Middle Col: Fast Menu links */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="font-bold text-white text-sm uppercase tracking-wider">Hỗ Trợ Website</h4>
              <ul className="space-y-2">
                <li><button onClick={() => setActiveTab('home')} className="hover:text-amber-500 transition cursor-pointer text-left">Trang Chủ</button></li>
                <li><button onClick={() => setActiveTab('nap-the')} className="hover:text-amber-500 transition cursor-pointer text-left">Nạp Thẻ Tự Động</button></li>
                <li><button onClick={() => setActiveTab('mua-robux')} className="hover:text-amber-500 transition cursor-pointer text-left">Mua Robux Auto</button></li>
                <li><button onClick={() => setActiveTab('mua-acc')} className="hover:text-amber-500 transition cursor-pointer text-left">Săn Tài Khoản Roblox</button></li>
              </ul>
            </div>

            {/* Right Col: Support contacts channel */}
            <div className="md:col-span-4 space-y-4">
              <h4 className="font-bold text-white text-sm uppercase tracking-wider">Kênh Chăm Sóc Khách Hàng</h4>
              <p className="text-zinc-450 font-light">Liên hệ trực tiếp với chúng tôi nếu gặp sự cố giao dịch hoặc cần tư vấn cấu hình rút Robux:</p>
              
              <div className="flex flex-col gap-2 pt-1.5">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 bg-blue-950/30 hover:bg-blue-900/40 border border-blue-900/30 px-3.5 py-2 rounded-xl text-blue-450 font-semibold transition text-left"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Duyệt Chat Facebook Messenger Support</span>
                </a>
                
                <a
                  href="tel:0987654321"
                  className="flex items-center space-x-2 bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-900/30 px-3.5 py-2 rounded-xl text-emerald-400 font-semibold transition text-left"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>Tổng Đài Hotline Zalo: Mr. Duy (0987.654.321)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Credits bottom segment with designed technical info */}
          <div className="border-t border-zinc-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-650 text-[11px] font-medium uppercase tracking-tight">
            <div className="flex items-center gap-6">
              <p className="flex items-center font-light normal-case text-zinc-500 text-xs">
                Copyright © {new Date().getFullYear()} - Bản quyền chính thức thuộc sở hữu của{' '}
                <strong className="text-zinc-450 ml-1 font-semibold">VietDuyRobux.com</strong>
              </p>
              <div className="hidden lg:flex items-center gap-4 border-l border-zinc-800 pl-6">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[10px] text-zinc-500 font-bold tracking-wider">Hệ thống: Live 24/7</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-500 font-bold tracking-wider">Người chơi trực tuyến: 1,480+</span>
                </div>
              </div>
            </div>
            <p className="flex items-center normal-case font-light text-zinc-500 text-xs">
              <span>Thiết kế bởi </span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500 mx-1" />
              <span>Chuyên Gia Full-Stack Web Developer</span>
              <Heart className="w-3 h-3 text-red-500 ml-1 fill-red-500" />
            </p>
          </div>
        </div>
      </footer>

      {/* Auth overlay popup modal */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
