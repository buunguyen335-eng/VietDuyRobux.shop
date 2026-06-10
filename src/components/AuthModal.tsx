import { useState, FormEvent } from 'react';
import { User } from '../types';
import { ShieldCheck, Info, AlertOctagon, HelpCircle, UserPlus, LogIn, Mail } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  onClose: () => void;
  onAuthSuccess: (user: User, token: string) => void;
}

export default function AuthModal({ isOpen, initialMode, onClose, onAuthSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (!email.includes('@')) {
        setError('Địa chỉ Email không đúng định dạng.');
        return;
      }
      if (password.length < 6) {
        setError('Mật khẩu tối thiểu phải từ 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Nhập lại mật khẩu không khớp.');
        return;
      }
    }

    setIsLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' 
        ? { username, password } 
        : { username, email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Xác thực tài khoản thất bại.');
      }

      // Success
      onAuthSuccess(data.user, data.token);
      onClose();

    } catch (err: any) {
      setError(err.message || 'Hệ thống xác thực bận, vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Demo shortcut helper
  const handleQuickDemo = (role: 'test' | 'admin') => {
    setUsername(role);
    setPassword(role === 'admin' ? 'admin123' : 'test123');
    setMode('login');
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-sm animate-fade-in leading-relaxed">
      <div className="relative bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 sm:p-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
        >
          ✕
        </button>

        {/* Brand visual header */}
        <div className="text-center mb-6">
          <div className="inline-flex bg-amber-500 text-zinc-950 p-2.5 rounded-2xl font-black text-lg transform -rotate-3 mb-3">
            VDR
          </div>
          <h3 className="text-2xl font-extrabold text-white font-heading tracking-tight">
            VietDuy<span className="text-amber-500 font-heading">Robux.com</span>
          </h3>
          <p className="text-zinc-500 text-xs mt-1">Cổng đăng nhập hệ thống dịch vụ game Roblox bảo mật</p>
        </div>

        {/* Tab options switcher */}
        <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-zinc-950 border border-zinc-850 rounded-xl">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === 'login'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Đăng Nhập</span>
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === 'register'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Đăng Ký</span>
          </button>
        </div>

        {/* Form area */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center space-x-2">
              <AlertOctagon className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Username */}
          <div className="space-y-1.5">
            <label htmlFor="auth-username" className="block text-xs font-bold text-zinc-450 uppercase tracking-wider">Tên tài khoản (Username)</label>
            <input
              type="text"
              id="auth-username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập tên tài khoản..."
              className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-4 py-3 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-semibold"
            />
          </div>

          {/* Email input for register */}
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-bold text-zinc-450 uppercase tracking-wider">Hòm thư Electronic Mail (Email)</label>
              <div className="relative">
                <input
                  type="email"
                  id="auth-email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vi_du@gmail.com..."
                  className="w-full bg-zinc-950 border border-zinc-805 rounded-xl pl-10 pr-4 py-3 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-semibold animate-fade-in"
                />
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              </div>
            </div>
          )}

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-xs font-bold text-zinc-450 uppercase tracking-wider">Mật khẩu bảo vệ</label>
            <input
              type="password"
              id="auth-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
              className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-4 py-3 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-semibold font-mono"
            />
          </div>

          {/* Confirm Password input for register */}
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-confirm" className="block text-xs font-bold text-zinc-450 uppercase tracking-wider">Xác nhận lại mật khẩu</label>
              <input
                type="password"
                id="auth-confirm"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại chính xác mật khẩu..."
                className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-4 py-3 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-semibold font-mono animate-fade-in"
              />
            </div>
          )}

          {/* Remember me & Forgot Password Row */}
          {mode === 'login' && (
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center space-x-2 text-xs text-zinc-400 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-zinc-950 border-zinc-800 text-amber-500 focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                />
                <span>Ghi nhớ đăng nhập</span>
              </label>

              <button
                type="button"
                className="text-xs text-zinc-500 hover:text-amber-500 transition"
                onClick={() => alert('Dịch vụ khôi phục mật khẩu qua Email đang được bảo trì. Vui lòng thử dùng phím Đăng Nhập Nhanh ở dưới hoặc tạo tài khoản mới.')}
              >
                Quên mật khẩu?
              </button>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold py-3.5 px-6 rounded-xl shadow-lg border-0 shadow-amber-500/15 disabled:opacity-50 transition cursor-pointer text-sm mt-3"
          >
            <span>{isLoading ? 'Đang xác minh dữ liệu...' : mode === 'login' ? 'Đăng Nhập Hệ Thống' : 'Đăng Ký Tài Khoản'}</span>
          </button>
        </form>

        {/* Quick Demo Assist Panel for testing */}
        <div className="border-t border-zinc-850 mt-6 pt-5 bg-zinc-950/40 p-3 rounded-xl">
          <div className="text-center font-bold text-zinc-400 text-xs flex items-center justify-center space-x-1.5 mb-2">
            <HelpCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>Trải nghiệm nhanh tài khoản Demo:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickDemo('test')}
              className="py-2 px-1 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-[11px] text-zinc-300 font-bold transition flex items-center justify-center space-x-1 hover:text-white"
            >
              <span>👤 Khách: test (350Kđ)</span>
            </button>
            <button
              onClick={() => handleQuickDemo('admin')}
              className="py-2 px-1 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-[11px] text-zinc-300 font-bold transition flex items-center justify-center space-x-1 hover:text-white"
            >
              <span>🔑 Quản Trị: admin</span>
            </button>
          </div>
        </div>

        {/* Bottom Switch text */}
        <div className="text-center mt-5 text-xs text-zinc-500">
          {mode === 'login' ? (
            <span>
              Chưa có tài khoản VietDuyRobux.com?{' '}
              <button onClick={() => { setMode('register'); setError(null); }} className="text-amber-500 font-bold hover:underline">
                Đăng ký ngay
              </button>
            </span>
          ) : (
            <span>
              Đã sở hữu tài khoản thương hiệu?{' '}
              <button onClick={() => { setMode('login'); setError(null); }} className="text-amber-500 font-bold hover:underline">
                Đăng nhập
              </button>
            </span>
          )}
        </div>

      </div>
    </div>
  );
}
