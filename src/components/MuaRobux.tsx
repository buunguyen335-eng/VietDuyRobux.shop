import { useState, FormEvent, useEffect } from 'react';
import { User, RobuxOrder } from '../types';
import { ShoppingBag, Users, Zap, ShieldCheck, AlertCircle, HelpCircle, History, CheckCircle } from 'lucide-react';

interface MuaRobuxProps {
  user: User | null;
  rates: { robuxAuto: number; robuxGroup: number };
  onOpenAuth: () => void;
  onRefreshUser: () => void;
}

export default function MuaRobux({ user, rates, onOpenAuth, onRefreshUser }: MuaRobuxProps) {
  const [orderType, setOrderType] = useState<'auto' | 'group'>('group'); // group is instant with rate 7.0; auto is 120h with rate 8.5
  const [characterName, setCharacterName] = useState('');
  const [robuxAmount, setRobuxAmount] = useState<string>('500');
  const [paymentVnd, setPaymentVnd] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [recentOrders, setRecentOrders] = useState<RobuxOrder[]>([]);

  const currentRate = orderType === 'auto' ? rates.robuxAuto : rates.robuxGroup;

  // Sync inputs on rate/amount change
  useEffect(() => {
    const robuxVal = parseFloat(robuxAmount);
    if (!isNaN(robuxVal) && robuxVal > 0) {
      const calculatedVnd = Math.ceil((robuxVal / currentRate) * 10000);
      setPaymentVnd(calculatedVnd.toString());
    } else {
      setPaymentVnd('');
    }
  }, [robuxAmount, orderType, currentRate]);

  const handleVndChange = (val: string) => {
    setPaymentVnd(val);
    const vndVal = parseFloat(val);
    if (!isNaN(vndVal) && vndVal > 0) {
      const calculatedRobux = Math.floor((vndVal / 10000) * currentRate);
      setRobuxAmount(calculatedRobux.toString());
    } else {
      setRobuxAmount('');
    }
  };

  const handleRobuxChange = (val: string) => {
    setRobuxAmount(val);
  };

  const presetPacks = [100, 500, 1000, 2000, 5000, 10000];

  const handleBuy = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }

    if (!characterName.trim()) {
      setMessage({ type: 'error', text: 'Vui lòng nhập tên nhân vật (Roblox Username) để nhận Robux.' });
      return;
    }

    const robuxVal = parseInt(robuxAmount);
    if (isNaN(robuxVal) || robuxVal < 50) {
      setMessage({ type: 'error', text: 'Số lượng mua tối thiểu là 50 Robux.' });
      return;
    }

    const costVnd = parseInt(paymentVnd);
    if (user.balance < costVnd) {
      setMessage({ 
        type: 'error', 
        text: `Số dư của bạn (${user.balance.toLocaleString()}đ) không đủ để thanh toán đơn hàng này (${costVnd.toLocaleString()}đ). Vui lòng nạp thêm thẻ.` 
      });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/robux/buy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token_${user.id}`
        },
        body: JSON.stringify({
          characterName: characterName.trim(),
          robuxAmount: robuxVal,
          orderType: orderType === 'auto' ? 'auto' : 'group' // database matches 'auto' or '120h' (Express routes mapping internally)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Đặt mua Robux thất bại.');
      }

      setMessage({ type: 'success', text: data.message });
      onRefreshUser();
      
      const newOrder: RobuxOrder = {
        id: data.order?.id || 'rb_temp',
        userId: user.id,
        username: user.username,
        characterName,
        robuxAmount: robuxVal,
        paymentVnd: costVnd,
        orderType: orderType === 'auto' ? 'auto' : '120h',
        status: orderType === 'auto' ? 'pending' : 'completed',
        createdAt: new Date().toISOString()
      };
      setRecentOrders(prev => [newOrder, ...prev]);

      // If pending 120h auto resolve, trigger refresh in 10 seconds
      if (orderType === 'auto') {
        setTimeout(() => {
          onRefreshUser();
        }, 10000);
      }

    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Hệ thống đang bận, vui lòng thử lại sau.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Thu Mua Robux <span className="text-amber-500">Chính Hãng Tự Động</span>
        </h2>
        <p className="text-zinc-400 mt-2 text-base">
          Cung cấp hai hình thức rút Robux an toàn, cam kết sạch 100% không lo bị khóa tài khoản game.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Panel */}
        <div className="lg:col-span-7 bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 sm:p-8 shadow-xl">
          {/* Order selection tabs */}
          <div className="grid grid-cols-2 gap-3 mb-6 p-1.5 bg-zinc-950 border border-zinc-850 rounded-xl">
            <button
              type="button"
              onClick={() => setOrderType('group')}
              className={`py-3.5 px-4 rounded-lg font-bold text-sm flex items-center justify-center space-x-2 transition cursor-pointer ${
                orderType === 'group'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Zap className="w-4 h-4" />
              <div className="text-left">
                <div className="font-bold">Robux Group Pay</div>
                <div className="text-[10px] opacity-80">Rút nhận ngay · Hệ 10k ={rates.robuxGroup} R$</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOrderType('auto')}
              className={`py-3.5 px-4 rounded-lg font-bold text-sm flex items-center justify-center space-x-2 transition cursor-pointer ${
                orderType === 'auto'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <div className="text-left">
                <div className="font-bold">Robux VIP (120h)</div>
                <div className="text-[10px] opacity-80">Giá cực rẻ · Hệ 10k ={rates.robuxAuto} R$</div>
              </div>
            </button>
          </div>

          {!user ? (
            <div className="text-center py-12 bg-zinc-950/40 border border-dashed border-zinc-800 rounded-xl">
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
              <h4 className="font-bold text-white text-base">Yêu cầu đăng nhập tài khoản</h4>
              <p className="text-zinc-400 text-sm mt-1 mb-5 max-w-sm mx-auto leading-relaxed">
                Vui lòng đăng nhập VietDuyRobux.com trước khi mua hàng để hệ thống quản lý ví tiền và cập nhật lịch sử.
              </p>
              <button
                onClick={onOpenAuth}
                className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-6 py-2.5 rounded-xl text-sm transition"
              >
                Đăng nhập ngay
              </button>
            </div>
          ) : (
            <form onSubmit={handleBuy} className="space-y-6">
              {message && (
                <div className={`p-4 rounded-xl border flex items-start space-x-3 text-sm ${
                  message.type === 'success' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {message.type === 'success' ? (
                    <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400 mr-1" />
                  ) : (
                    <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mr-1" />
                  )}
                  <span>{message.text}</span>
                </div>
              )}

              {/* Roblox Character username */}
              <div>
                <label htmlFor="roblox-username" className="block text-sm font-semibold text-zinc-200 mb-2">Tên Tài Khoản / Nhân Vật Roblox (Username)</label>
                <input
                  type="text"
                  id="roblox-username"
                  required
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  placeholder="Nhập chính xác Roblox Username nhận Robux..."
                  className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-4 py-3 text-white placeholder-zinc-650 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm"
                />
                <span className="text-xs text-zinc-500 mt-1.5 block leading-relaxed">
                  * Hệ thống không yêu cầu cung cấp mật khẩu Roblox. Tuyệt đối không tiết lộ mật khẩu cho bất kỳ ai!
                </span>
              </div>

              {/* Enter quantities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="robux-amount" className="block text-sm font-semibold text-zinc-200 mb-2">Số Lượng Robux Cần Mua</label>
                  <div className="relative">
                    <input
                      type="number"
                      id="robux-amount"
                      min="50"
                      value={robuxAmount}
                      onChange={(e) => handleRobuxChange(e.target.value)}
                      placeholder="Tối thiểu 50"
                      className="w-full bg-zinc-950 border border-zinc-805 rounded-xl pl-4 pr-12 py-3 text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-bold font-mono text-sm"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500">R$</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="payment-vnd" className="block text-sm font-semibold text-zinc-200 mb-2">Số Tiền Thanh Toán (VND)</label>
                  <div className="relative">
                    <input
                      type="number"
                      id="payment-vnd"
                      value={paymentVnd}
                      onChange={(e) => handleVndChange(e.target.value)}
                      placeholder="Ước lượng"
                      className="w-full bg-zinc-950 border border-zinc-805 rounded-xl pl-4 pr-12 py-3 text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-bold font-mono text-sm"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-500">VND</span>
                  </div>
                </div>
              </div>

              {/* Preset buttons */}
              <div>
                <label className="block text-sm font-semibold text-zinc-300 mb-2">Chọn nhanh gói Robux</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {presetPacks.map((pack) => (
                    <button
                      type="button"
                      key={pack}
                      onClick={() => setRobuxAmount(pack.toString())}
                      className={`py-2 px-1 rounded-lg border text-xs font-mono font-bold transition duration-150 ${
                        parseInt(robuxAmount) === pack
                          ? 'bg-amber-500 text-zinc-950 border-amber-500'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      {pack.toLocaleString()} R$
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold py-3.5 px-6 rounded-xl shadow-lg shadow-amber-500/15 disabled:opacity-50 transition cursor-pointer text-base"
              >
                <span>{isLoading ? 'Đang gửi giao dịch...' : 'Thanh Toán Đơn Mua'}</span>
                <ShoppingBag className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>

        {/* Right Info Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          {/* Guide detailed Card */}
          <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl leading-relaxed">
            <h3 className="font-bold text-white text-base mb-4 flex items-center">
              <HelpCircle className="w-5 h-5 text-amber-500 mr-2" />
              Hướng Dẫn Cấu Hình Rút Robux
            </h3>
            
            <div className="space-y-4 text-xs text-zinc-300">
              <div className="border-l-2 border-amber-500 pl-3">
                <p className="font-bold text-white mb-1">Dành Cho Robux Group Pay (Nhận Ngay):</p>
                <p className="text-zinc-400 text-[11px]">
                  Bước 1: Bấm vào link nhóm Roblox liên kết hiển thị trong đơn.<br />
                  Bước 2: Click "Join Group" tham gia nhóm.<br />
                  Bước 3: Nhập Username Roblox và đặt đơn nhận Robux về ví game ngay lập tức!
                </p>
              </div>

              <div className="border-l-2 border-amber-500 pl-3">
                <p className="font-bold text-white mb-1">Dành Cho Robux VIP 120h (Gamepass):</p>
                <p className="text-zinc-400 text-[11px]">
                  Bước 1: Tạo một Server riêng (Private Server) hoặc Gamepass trong game của bạn.<br />
                  Bước 2: Thiết lập giá Robux bán (Price) bằng đúng mức Robux hiển thị khi đặt đơn.<br />
                  Bước 3: Gửi đơn hàng mua. Hệ thống bot sẽ tự động mua Gamepass. Robux sẽ ở trạng thái Pending trong 5 ngày (120h) và cộng trực tiếp.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats banner */}
          <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl leading-relaxed">
            <h3 className="font-bold text-white text-base mb-2 flex items-center">
              <ShieldCheck className="w-5 h-5 text-emerald-500 mr-2" />
              Bảo Hành & Uy Tín
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Tất cả các sản phẩm bán ra đều được đảm bảo sạch 100%. VietDuyRobux.com chịu trách nhiệm bảo hành trọn đời đối với bất kỳ đơn hàng nào bị lỗi từ hệ thống phân phối của shop.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
