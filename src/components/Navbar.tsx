import { useState } from 'react';
import { User } from '../types';
import { Coins, LogIn, LogOut, User as UserIcon, Menu, X, Landmark, Compass, History, ShieldAlert } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
}

export default function Navbar({ user, activeTab, setActiveTab, onOpenAuth, onLogout }: NavbarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Trang Chủ', icon: Compass },
    { id: 'nap-the', label: 'Nạp Thẻ Tự Động', icon: Landmark },
    { id: 'mua-robux', label: 'Mua Robux', icon: Coins },
    { id: 'mua-acc', label: 'Cửa Hàng Acc', icon: UserIcon },
    ...(user ? [{ id: 'lich-su', label: 'Lịch Sử Giao Dịch', icon: History }] : []),
    ...(user?.isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: ShieldAlert }] : []),
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setIsMobileOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-zinc-925/90 backdrop-blur-md border-b border-zinc-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <button 
              onClick={() => handleNavClick('home')}
              className="flex items-center space-x-2 text-xl sm:text-2xl font-black tracking-tighter text-white hover:opacity-95 transition"
            >
              <div className="bg-amber-500 text-zinc-950 px-2 py-0.5 rounded font-black text-xs uppercase tracking-tight transform -rotate-2 hover:rotate-0 transition duration-305 mr-0.5">
                VDR
              </div>
              <span className="font-heading font-black tracking-tighter">
                VIETDUY<span className="text-amber-500 font-heading font-black">ROBUX.COM</span>
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition duration-200 ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* User Session Area (Desktop) */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4 bg-zinc-900/60 p-2 pl-4 pr-3 border border-zinc-850 rounded-xl">
                <div className="text-right">
                  <div className="text-sm font-semibold text-zinc-100 flex items-center justify-end space-x-1">
                    <UserIcon className="w-3.5 h-3.5 text-amber-500 mr-0.5" />
                    <span>{user.username}</span>
                    {user.isAdmin && (
                      <span className="ml-1 text-[10px] bg-red-500/20 text-red-500 border border-red-500/30 px-1.5 rounded-full uppercase font-bold">
                        Admin
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-amber-500 font-mono font-bold mt-0.5">
                    Số dư: {user.balance.toLocaleString('vi-VN')}đ
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition"
                  title="Đăng xuất"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="flex items-center space-x-1.5 px-4.5 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-sm font-semibold text-white transition duration-200"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập</span>
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="flex items-center space-x-1.5 px-5 py-2.5 rounded-lg bg-amber-500 text-zinc-950 font-semibold hover:bg-amber-400 shadow-md hover:shadow-amber-500/20 text-sm transition duration-200"
                >
                  <span>Đăng ký</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            {user && (
              <div className="mr-3 text-right bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800">
                <div className="text-xs font-bold text-zinc-200 truncate max-w-[120px]">{user.username}</div>
                <div className="text-[11px] font-mono font-bold text-amber-500">{user.balance.toLocaleString('vi-VN')}đ</div>
              </div>
            )}
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="p-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
            >
              {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="md:hidden bg-zinc-950 border-b border-zinc-900 py-4 px-3 space-y-3 absolute w-full left-0 shadow-2xl animate-fade-in">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-left text-base font-semibold transition ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10'
                      : 'text-zinc-300 hover:bg-zinc-905 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-zinc-900 pt-3">
            {user ? (
              <div className="space-y-2">
                <div className="px-4 py-2 rounded-xl bg-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-zinc-400 text-xs">Tài khoản</span>
                    <div className="font-semibold text-white">{user.username}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-400 text-xs">Số dư khả dụng</span>
                    <div className="font-mono text-sm font-bold text-amber-500">{user.balance.toLocaleString('vi-VN')}đ</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onLogout();
                    setIsMobileOpen(false);
                  }}
                  className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl bg-red-950/40 hover:bg-red-900/40 border border-red-900/30 text-red-400 text-base font-semibold transition"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Đăng xuất tài khoản</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 px-1">
                <button
                  onClick={() => {
                    onOpenAuth('login');
                    setIsMobileOpen(false);
                  }}
                  className="py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-semibold text-center text-sm transition"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => {
                    onOpenAuth('register');
                    setIsMobileOpen(false);
                  }}
                  className="py-3 rounded-xl bg-amber-500 text-zinc-950 font-bold text-center text-sm transition"
                >
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
