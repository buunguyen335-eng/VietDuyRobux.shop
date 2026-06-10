import { useState, useEffect } from 'react';
import { User, RobloxAccount } from '../types';
import { ShoppingCart, Compass, Star, Eye, ShieldCheck, Bookmark, Lock, Copy, Check, Info, RefreshCw } from 'lucide-react';

interface MuaAccProps {
  user: User | null;
  onOpenAuth: () => void;
  onRefreshUser: () => void;
}

export default function MuaAcc({ user, onOpenAuth, onRefreshUser }: MuaAccProps) {
  const [accounts, setAccounts] = useState<RobloxAccount[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAcc, setSelectedAcc] = useState<RobloxAccount | null>(null);
  const [isBuying, setIsBuying] = useState(false);
  
  // Checkout outcomes
  const [buySuccess, setBuySuccess] = useState<{ username: string; pass: string } | null>(null);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'username' | 'password' | null>(null);

  const categories = [
    { id: 'all', label: 'Tất Cả Acc' },
    { id: 'blox-fruits', label: 'Blox Fruits VIP' },
    { id: 'blade-ball', label: 'Blade Ball' },
    { id: 'pet-sim', label: 'Pet Simulator' },
    { id: 'vip-acc', label: 'Acc VIP Rich' },
  ];

  const fetchAccounts = async (cat: string = 'all') => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/accounts?category=${cat}&showSold=false`);
      const data = await response.json();
      if (data.success) {
        setAccounts(data.accounts);
      }
    } catch (e) {
      console.error('Error fetching accounts:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts(category);
  }, [category]);

  const handleBuy = async (account: RobloxAccount) => {
    if (!user) {
      onOpenAuth();
      return;
    }

    if (user.balance < account.price) {
      setBuyError(`Số dư ví không đủ (${user.balance.toLocaleString()}đ đối với giá bán ${account.price.toLocaleString()}đ). Vui lòng nạp thêm thẻ cào để thanh toán.`);
      return;
    }

    setIsBuying(true);
    setBuySuccess(null);
    setBuyError(null);

    try {
      const response = await fetch('/api/accounts/buy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token_${user.id}`
        },
        body: JSON.stringify({ accountId: account.id })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Giao dịch mua thất bại');
      }

      setBuySuccess({
        username: data.accountUsername,
        pass: data.accountPassword
      });

      // Refresh balance & listing stock
      onRefreshUser();
      fetchAccounts(category);

    } catch (err: any) {
      setBuyError(err.message || 'Lỗi hệ thống khi xử lý thanh toán.');
    } finally {
      setIsBuying(false);
    }
  };

  const handleCopy = (text: string, type: 'username' | 'password') => {
    navigator.clipboard.writeText(text);
    setCopiedField(type);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const closeBuyModal = () => {
    setSelectedAcc(null);
    setBuySuccess(null);
    setBuyError(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Title block */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Cửa Hàng Tài Khoản <span className="text-amber-500">Roblox Tự Động</span>
        </h2>
        <p className="text-zinc-400 mt-2 text-base leading-relaxed">
          Tìm kiếm những accounts Blox Fruits max level, Pet Simulator khủng hoặc skin Roblox thời trang độc lạ. Đã sàng lọc mật khẩu an toàn, đổi thông tin ngay lập tức.
        </p>
      </div>

      {/* Category Navigation Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8 border-b border-zinc-900 pb-6">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-150 cursor-pointer ${
              category === cat.id
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10'
                : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-850 hover:text-white border border-zinc-850'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Loading state / Grid stock cards */}
      {isLoading ? (
        <div className="text-center py-20">
          <RefreshCw className="w-10 h-10 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-zinc-400 font-medium">Đang kết nối tải kho dữ liệu tài khoản...</p>
        </div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900/20 rounded-2xl border border-zinc-900 border-dashed">
          <Compass className="w-12 h-12 text-zinc-650 mx-auto mb-4" />
          <h4 className="font-bold text-white text-base">Hết hàng tạm thời</h4>
          <p className="text-zinc-500 text-sm mt-1">Các Acc thuộc chuyên mục này đã bán hết. Admin đang cập nhật thêm hàng mới!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((acc) => (
            <div key={acc.id} className="relative bg-zinc-900/60 border border-zinc-850 rounded-2xl overflow-hidden hover:border-zinc-800 transition duration-300 group flex flex-col h-full shadow-lg">
              {/* Image with Level tag overlay */}
              <div className="relative h-48 overflow-hidden bg-zinc-950 shrink-0">
                <img
                  src={acc.image}
                  alt={acc.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute top-4 left-4 bg-zinc-950/90 backdrop-blur border border-zinc-800 text-amber-500 font-mono font-bold text-xs px-2.5 py-1 rounded">
                  LV. {acc.level}
                </div>
                <div className="absolute top-4 right-4 bg-amber-500 text-zinc-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded shadow">
                  {acc.category.replace('-', ' ')}
                </div>
              </div>

              {/* Information & detail items */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="font-bold text-white text-base sm:text-lg line-clamp-1 group-hover:text-amber-500 transition duration-200">
                    {acc.title}
                  </h3>
                  <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed">
                    {acc.description}
                  </p>

                  {/* Highlights Grid */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {acc.items.slice(0, 3).map((item, idx) => (
                      <span key={idx} className="bg-zinc-950 border border-zinc-850 text-zinc-350 text-[10px] sm:text-xs px-2 py-0.5 rounded-lg flex items-center">
                        <Star className="w-3 h-3 text-amber-500 mr-1" />
                        {item}
                      </span>
                    ))}
                    {acc.items.length > 3 && (
                      <span className="bg-zinc-950 border border-zinc-850 text-zinc-500 text-[10px] sm:text-xs px-2 rounded-lg py-0.5 font-bold">
                        +{acc.items.length - 3} khác
                      </span>
                    )}
                  </div>
                </div>

                {/* Pricing and trigger */}
                <div className="border-t border-zinc-850 mt-5 pt-4 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Mã số: #{acc.id}</div>
                    <div className="text-lg font-mono font-black text-amber-500 mt-0.5">{acc.price.toLocaleString('vi-VN')} đ</div>
                  </div>

                  <button
                    onClick={() => setSelectedAcc(acc)}
                    className="flex items-center space-x-1.5 bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-white font-bold py-2 px-3 sm:px-4 rounded-xl text-xs transition cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-zinc-400" />
                    <span>Xem Chi Tiết</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Absolute Overlay Details Dialog */}
      {selectedAcc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/85 backdrop-blur-sm animate-fade-in leading-relaxed">
          <div className="relative bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8">
            
            {/* Header close cross */}
            <button
              onClick={closeBuyModal}
              className="absolute top-4 right-4 p-2 rounded-lg bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              ✕
            </button>

            {!buySuccess ? (
              <div className="space-y-6">
                {/* Visual Image Header */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-5 h-36 bg-zinc-950 rounded-xl overflow-hidden border border-zinc-800">
                    <img 
                      src={selectedAcc.image} 
                      alt={selectedAcc.title} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="md:col-span-7">
                    <span className="text-[11px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded uppercase">
                      Mã: #{selectedAcc.id}
                    </span>
                    <h3 className="font-extrabold text-white text-lg sm:text-xl mt-2 leading-tight">
                      {selectedAcc.title}
                    </h3>
                    <div className="text-xl font-mono font-black text-amber-500 mt-2">
                       Giá: {selectedAcc.price.toLocaleString('vi-VN')} đ
                    </div>
                  </div>
                </div>

                {/* Specifications details */}
                <div className="space-y-4">
                  <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl">
                    <h4 className="font-bold text-white text-sm mb-2">Mô tả thông số chi tiết:</h4>
                    <p className="text-zinc-400 text-xs leading-relaxed">{selectedAcc.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-850 text-center">
                      <div className="text-zinc-500 text-[10px]">Cấp độ nhân vật</div>
                      <div className="text-base font-bold text-white mt-1">Level {selectedAcc.level}</div>
                    </div>
                    <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-850 text-center">
                      <div className="text-zinc-500 text-[10px]">Hình Thức</div>
                      <div className="text-base font-bold text-emerald-400 mt-1">Tự Động 100%</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-white text-sm mb-2">Vật phẩm hiếm nổi bật:</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAcc.items.map((it, idx) => (
                        <span key={idx} className="bg-zinc-950 border border-zinc-850 text-zinc-300 text-xs px-3 py-1 rounded-lg font-medium">
                          💎 {it}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Error Banner */}
                {buyError && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start space-x-2">
                    <Info className="w-5 h-5 shrink-0" />
                    <span>{buyError}</span>
                  </div>
                )}

                {/* CTA Action button */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={closeBuyModal}
                    className="w-full sm:w-1/3 py-3 rounded-xl border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-sm font-bold transition"
                  >
                    Hủy Bỏ
                  </button>

                  <button
                    onClick={() => handleBuy(selectedAcc)}
                    disabled={isBuying}
                    className="w-full sm:w-2/3 flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold py-3.5 px-6 rounded-xl shadow-lg shadow-amber-500/15 disabled:opacity-50 transition cursor-pointer text-sm"
                  >
                    <ShoppingCart className="w-4 h-4 shrink-0" />
                    <span>{isBuying ? 'Đang xử lý giao dịch...' : 'Xác Nhận Mua Ngay'}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Success Account credential reveal block */
              <div className="text-center space-y-6 py-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-2xl">
                  ✓
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-400">Mua Tài Khoản Thành Công!</h3>
                  <p className="text-zinc-400 text-xs mt-1">Dữ liệu tài khoản đã được giải mã từ hệ thống bảo mật VietDuyRobux.com</p>
                </div>

                {/* Login Detail boxes */}
                <div className="bg-zinc-950 border border-zinc-850 p-5 rounded-2xl space-y-4 max-w-md mx-auto">
                  <div className="space-y-1.5 text-left">
                    <label className="block text-[10px] text-zinc-500 font-extrabold uppercase tracking-wider">Tài khoản Roblox (Username):</label>
                    <div className="flex justify-between items-center bg-zinc-900 border border-zinc-800 p-3 rounded-xl font-mono text-sm font-bold text-white">
                      <span>{buySuccess.username}</span>
                      <button
                        onClick={() => handleCopy(buySuccess.username, 'username')}
                        className="text-zinc-400 hover:text-amber-500 p-1 rounded"
                        title="Sao chép tên tài khoản"
                      >
                        {copiedField === 'username' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="block text-[10px] text-zinc-500 font-extrabold uppercase tracking-wider">Mật khẩu (Password):</label>
                    <div className="flex justify-between items-center bg-zinc-900 border border-zinc-800 p-3 rounded-xl font-mono text-sm font-bold text-white">
                      <span>{buySuccess.pass}</span>
                      <button
                        onClick={() => handleCopy(buySuccess.pass, 'password')}
                        className="text-zinc-400 hover:text-amber-500 p-1 rounded"
                        title="Sao chép mật khẩu"
                      >
                        {copiedField === 'password' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Warning message change details */}
                <div className="bg-amber-500/10 border border-amber-500/20 max-w-md mx-auto p-4 rounded-xl text-xs text-left text-zinc-400 leading-relaxed font-light flex items-start space-x-2">
                  <Lock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Khuyến nghị:</strong> Bạn hãy tiến hành đăng nhập trực tiếp tại trang chủ Roblox để kiểm tra, sau đó thêm email/số điện thoại liên kết để đổi mật khẩu mới để bảo mật tài khoản tuyệt đối.
                  </span>
                </div>

                <button
                  onClick={closeBuyModal}
                  className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-8 py-3 rounded-xl text-sm transition"
                >
                  Hoàn Tất Trải Nghiệm
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
