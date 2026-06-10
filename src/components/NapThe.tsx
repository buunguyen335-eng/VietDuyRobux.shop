import { useState, FormEvent } from 'react';
import { User, CardRecharge } from '../types';
import { AlertTriangle, Send, ShieldCheck, History, RefreshCw, HelpCircle } from 'lucide-react';

interface NapTheProps {
  user: User | null;
  onOpenAuth: () => void;
  onRefreshUser: () => void;
}

export default function NapThe({ user, onOpenAuth, onRefreshUser }: NapTheProps) {
  const [cardType, setCardType] = useState('viettel');
  const [cardAmount, setCardAmount] = useState('100000');
  const [cardSerial, setCardSerial] = useState('');
  const [cardPin, setCardPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [recentRecharges, setRecentRecharges] = useState<CardRecharge[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const cardTypes = [
    { id: 'viettel', label: 'Viettel' },
    { id: 'vinaphone', label: 'Vinaphone' },
    { id: 'mobifone', label: 'Mobifone' },
    { id: 'zing', label: 'Zing' },
    { id: 'gate', label: 'Gate' },
  ];

  const cardAmounts = [
    { value: '10000', label: '10.000đ' },
    { value: '20000', label: '20.000đ' },
    { value: '50000', label: '50.000đ' },
    { value: '100000', label: '100.000đ' },
    { value: '200000', label: '200.000đ' },
    { value: '500000', label: '500.000đ' },
  ];

  const handleRecharge = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }

    if (!cardSerial.trim() || !cardPin.trim()) {
      setMessage({ type: 'error', text: 'Vui lòng điền đầy đủ Mã Pin và Số Serial của thẻ cào.' });
      return;
    }

    if (cardSerial.length < 5 || cardPin.length < 5) {
      setMessage({ type: 'error', text: 'Mã Pin hoặc Serial có độ dài không hợp lệ.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/recharge/card', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token_${user.id}`
        },
        body: JSON.stringify({
          cardType,
          cardAmount,
          cardSerial: cardSerial.trim(),
          cardPin: cardPin.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Nạp thẻ thất bại.');
      }

      setMessage({ type: 'success', text: data.message });
      setCardSerial('');
      setCardPin('');
      
      // Refresh balance in header
      onRefreshUser();

      // Instantly add temporary entry in user's UI
      const mockRecharge: CardRecharge = {
        id: data.recharge?.id || 'rc_temp',
        userId: user.id,
        username: user.username,
        cardType,
        cardAmount: parseInt(cardAmount),
        cardSerial,
        cardPin,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      setRecentRecharges(prev => [mockRecharge, ...prev]);

      // Polling refresh in 5 seconds to get approved state
      setTimeout(() => {
        onRefreshUser();
        fetchUserHistory();
      }, 5000);

    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Đã xảy ra lỗi khi gửi nạp thẻ.' });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserHistory = async () => {
    if (!user) return;
    setIsHistoryLoading(true);
    try {
      const response = await fetch('/api/history', {
        headers: {
          'Authorization': `Bearer token_${user.id}`
        }
      });
      const data = await response.json();
      if (data.success) {
        // filter recharges transactions to render
        const recharges = data.transactions
          .filter((t: any) => t.type === 'recharge')
          .map((t: any) => ({
            id: t.id,
            userId: user.id,
            username: user.username,
            cardType: t.title.split(' ')[2] || 'VN',
            cardAmount: t.amount,
            cardSerial: '********',
            cardPin: '********',
            status: t.status,
            createdAt: t.createdAt
          }));
        setRecentRecharges(recharges);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Nạp Thẻ Cào <span className="text-amber-500">Tự Động Chiết Khấu 0%</span>
        </h2>
        <p className="text-zinc-400 mt-2 text-base">
          Hệ thống kết nối trực tiếp với API nhà mạng lớn. Nạp thẻ 100k nhận đúng 100k VND vào tài khoản VietDuyRobux.com của bạn cực tiện lợi!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Recharge Form */}
        <div className="lg:col-span-7 bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center space-x-2 border-b border-zinc-800 pb-4 mb-6">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">Cổng Gạch Thẻ Auto</h3>
              <p className="text-zinc-400 text-xs">Phê duyệt siêu tốc chỉ trong 4 - 10 giây</p>
            </div>
          </div>

          {!user ? (
            <div className="text-center py-10 bg-zinc-950/40 border border-dashed border-zinc-800 rounded-xl px-4">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
              <h4 className="font-bold text-white text-base">Bạn chưa đăng nhập</h4>
              <p className="text-zinc-400 text-sm mt-1 mb-5 max-w-md mx-auto">
                Vui lòng đăng nhập tài khoản thương hiệu VietDuyRobux.com để sử dụng dịch vụ nạp thẻ tự động cộng số dư vào ví.
              </p>
              <button
                onClick={onOpenAuth}
                className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-6 py-2.5 rounded-xl text-sm transition"
              >
                Đăng nhập ngay
              </button>
            </div>
          ) : (
            <form onSubmit={handleRecharge} className="space-y-6">
              {message && (
                <div className={`p-4 rounded-xl border flex items-start space-x-3 text-sm ${
                  message.type === 'success' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{message.text}</span>
                </div>
              )}

              {/* Card Provider Selector */}
              <div>
                <label className="block text-sm font-semibold text-zinc-300 mb-2">Loại Thẻ Cào</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {cardTypes.map((type) => (
                    <button
                      type="button"
                      key={type.id}
                      onClick={() => setCardType(type.id)}
                      className={`py-3 px-2 rounded-xl border text-sm font-bold transition duration-150 ${
                        cardType === type.id
                          ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-lg shadow-amber-500/10'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount Selector */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-semibold text-zinc-300">Mệnh Giá Thẻ</label>
                  <span className="text-[11px] text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-bold flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Chọn sai mệnh giá sẽ mất thẻ
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {cardAmounts.map((amount) => (
                    <button
                      type="button"
                      key={amount.value}
                      onClick={() => setCardAmount(amount.value)}
                      className={`py-3 px-2 rounded-xl border text-sm text-center font-mono font-bold transition duration-150 ${
                        cardAmount === amount.value
                          ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-lg shadow-amber-500/10'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      {amount.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Inputs (Serial, Pin) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="card-serial" className="block text-sm font-semibold text-zinc-300 mb-2">Mã Serial của Thẻ</label>
                  <input
                    type="text"
                    id="card-serial"
                    value={cardSerial}
                    onChange={(e) => setCardSerial(e.target.value)}
                    placeholder="Nhập số serial in trên thẻ..."
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="card-pin" className="block text-sm font-semibold text-zinc-300 mb-2">Mã Nạp (Mã PIN / Code)</label>
                  <input
                    type="text"
                    id="card-pin"
                    value={cardPin}
                    onChange={(e) => setCardPin(e.target.value)}
                    placeholder="Cào lớp bạc và nhập mã pin..."
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-mono"
                  />
                </div>
              </div>

              {/* Bottom guidelines details */}
              <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl text-xs space-y-1.5 text-zinc-400 leading-relaxed">
                <p className="font-bold text-zinc-300 flex items-center mb-1">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-500 mr-1 shrink-0" />
                  Gợi ý trải nghiệm Demo gạch thẻ nhanh:
                </p>
                <p>• Nhập mã PIN tận cùng bằng ba chữ số không (<code className="text-amber-500 font-mono">000</code>) hoặc nhập <code className="text-amber-500 font-mono">12345</code> để kiểm thử trường hợp <b className="text-red-400">giao dịch thất bại (thẻ sai)</b>.</p>
                <p>• Nhập các mã PIN ngẫu nhiên khác để nhận ngay trạng thái <b className="text-emerald-400">thành công & cộng tiền thật</b> vào ví VietDuyRobux.com sau 4 giây!</p>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold py-3.5 px-6 rounded-xl shadow-lg shadow-amber-500/15 disabled:opacity-50 transition cursor-pointer text-base"
              >
                <span>{isLoading ? 'Đang gửi thông tin thẻ...' : 'Nạp Thẻ Ngay'}</span>
                <Send className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>

        {/* Right Side: Recharge Rules & Guidelines / Live Feed */}
        <div className="lg:col-span-5 space-y-6">
          {/* Rules Card */}
          <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl">
            <h3 className="font-bold text-white text-base mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" />
              Lưu Ý Quan Trọng Khi Nạp Thẻ
            </h3>
            <ul className="text-sm text-zinc-300 space-y-3 leading-relaxed">
              <li className="flex items-start">
                <span className="font-bold text-amber-500 mr-2 mt-0.5">•</span>
                <span>Tuyệt đối chọn đúng <strong>nhà mạng</strong> và <strong>mệnh giá</strong>. Hệ thống tự động từ chối và xử lý hủy thẻ nếu chọn sai.</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-amber-500 mr-2 mt-0.5">•</span>
                <span>Nghiêm cấm nạp thẻ cào trộm cắp, vi phạm luật pháp. Hệ thống sẽ khóa tài khoản ngay lập tức nếu phát hiện gian lận.</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-amber-500 mr-2 mt-0.5">•</span>
                <span>Thời gian xử lý giao dịch tự động thông thường là <strong>4 - 10 giây</strong>. Nếu sau 5 phút thẻ vẫn chờ, hãy nâng cốc trà nóng và báo cho admin ở góc trợ giúp.</span>
              </li>
            </ul>
          </div>

          {/* User History Card */}
          {user && (
            <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl leading-relaxed">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
                <h3 className="font-bold text-white text-base flex items-center">
                  <History className="w-4 h-4 text-amber-500 mr-2" />
                  Lịch Sử Nạp Thẻ Thử Nghiệm
                </h3>
                <button
                  type="button"
                  onClick={fetchUserHistory}
                  disabled={isHistoryLoading}
                  className="text-zinc-500 hover:text-white p-1 rounded transition"
                  title="Tải lại lịch sử"
                >
                  <RefreshCw className={`w-4 h-4 ${isHistoryLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {recentRecharges.length === 0 ? (
                <div className="text-zinc-500 text-center py-8 text-sm">
                  Chưa ghi nhận thẻ cào nào được gửi từ tài khoản này.
                </div>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {recentRecharges.map((rc, i) => (
                    <div key={rc.id + i} className="bg-zinc-950 border border-zinc-850 p-3.5 rounded-xl flex justify-between items-center text-xs">
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <code className="text-amber-500 font-bold uppercase">{rc.cardType}</code>
                          <span className="text-zinc-400">·</span>
                          <span className="text-white font-mono font-bold">{rc.cardAmount.toLocaleString()}đ</span>
                        </div>
                        <div className="text-zinc-500 mt-1 font-mono text-[10px]">
                          {new Date(rc.createdAt).toLocaleTimeString('vi-VN')} {new Date(rc.createdAt).toLocaleDateString('vi-VN')}
                        </div>
                      </div>
                      <div>
                        {rc.status === 'pending' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">
                            Chờ xử lý (4s)
                          </span>
                        )}
                        {rc.status === 'success' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                            Thành công
                          </span>
                        )}
                        {rc.status === 'failed' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-red-400/10 text-red-400 font-bold border border-red-500/20">
                            Thẻ sai / Lỗi
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
