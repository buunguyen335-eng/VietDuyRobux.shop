import { useState, useEffect } from 'react';
import { User, Transaction } from '../types';
import { History, ShieldCheck, HelpCircle, Copy, Check, Calendar, ArrowUpRight, ArrowDownRight, RefreshCw, KeyRound } from 'lucide-react';

interface LichSuGiaoDichProps {
  user: User | null;
  onRefreshUser: () => void;
}

export default function LichSuGiaoDich({ user, onRefreshUser }: LichSuGiaoDichProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchHistory = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/history', {
        headers: {
          'Authorization': `Bearer token_${user.id}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setTransactions(data.transactions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <History className="w-16 h-16 text-zinc-600 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-white">Lịch Sử Giao Dịch Trống</h3>
        <p className="text-zinc-500 text-sm mt-1 max-w-sm mx-auto">
          Vui lòng đăng nhập để xem thông tin lịch sử giao dịch nạp thẻ, mua acc và rút Robux từ tài khoản của bạn.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 leading-relaxed">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-6 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center">
            <History className="w-7 h-7 text-amber-500 mr-2 shrink-0" />
            Lịch Sử Giao Dịch Của Bạn
          </h2>
          <p className="text-zinc-400 mt-1 text-sm">
            Hồ sơ chi tiết các lần nạp thẻ cào, mua tài khoản game Roblox và rút Robux trên VietDuyRobux.com.
          </p>
        </div>

        <button
          onClick={() => {
            fetchHistory();
            onRefreshUser();
          }}
          disabled={isLoading}
          className="flex items-center space-x-1.5 self-start sm:self-center px-4 py-2 border border-zinc-805 hover:bg-zinc-800 rounded-xl text-xs font-bold text-zinc-300 transition cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Tải Lại Lịch Sử</span>
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-20">
          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-zinc-450 text-sm">Đang tải lịch sử tài khoản...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/10 border border-zinc-900 border-dashed rounded-2xl">
          <History className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
          <h4 className="font-bold text-zinc-350 text-base">Chưa phát sinh giao dịch</h4>
          <p className="text-zinc-500 text-xs mt-1 max-w-xs mx-auto">
            Bạn chưa thực hiện bất kỳ hoạt động tài chính nào. Hãy trải nghiệm nạp thẻ cào hoặc mua hàng để ghi nhớ lịch sử!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((tx) => {
            const isAddMoney = tx.type === 'recharge' && tx.status === 'success';
            const displaySign = isAddMoney ? '+' : '-';
            const displayColor = isAddMoney ? 'text-emerald-500' : 'text-amber-500';

            return (
              <div 
                key={tx.id} 
                className="bg-zinc-900/60 border border-zinc-850 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-zinc-800 transition duration-150"
              >
                {/* Visual Title / Description */}
                <div className="flex items-start space-x-4 max-w-2xl">
                  <div className={`p-3 rounded-xl shrink-0 ${isAddMoney ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                    {isAddMoney ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] bg-zinc-950 border border-zinc-850 px-2.0 py-0.5 rounded font-mono text-zinc-550 uppercase tracking-widest leading-none">
                      MÃ: #{tx.id}
                    </span>
                    <h4 className="font-extrabold text-white text-sm sm:text-base mt-1">
                      {tx.title}
                    </h4>
                    
                    {/* Details Reveal box */}
                    <div className="text-xs text-zinc-400 mt-1 max-w-xl font-light leading-relaxed">
                      {tx.details}
                    </div>

                    {/* Reveal Credentials ONLY if of type buy account and success */}
                    {tx.type === 'buy_account' && tx.details.includes('|') && (
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-xl mt-3 max-w-md flex items-center justify-between text-xs gap-3">
                        <div className="flex items-center space-x-2">
                          <KeyRound className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="text-zinc-300 font-medium">Bấm sao chép dữ liệu Acc:</span>
                        </div>
                        <button
                          onClick={() => handleCopy(tx.details, tx.id)}
                          className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1 rounded text-[11px] text-zinc-300 font-bold flex items-center space-x-1 hover:text-white shrink-0 transition"
                        >
                          {copiedId === tx.id ? (
                            <span className="text-emerald-400">Đã Sao Chép!</span>
                          ) : (
                            <span>Sao Chép Pass</span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Area: Status and money value */}
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 border-zinc-850 pt-3 md:pt-0 shrink-0">
                  <div className="text-right">
                    <span className="text-xs text-zinc-500 hidden md:block uppercase tracking-wider">Định mức</span>
                    <div className={`font-mono text-base sm:text-lg font-black mt-0.5 ${displayColor}`}>
                      {displaySign}{tx.amount.toLocaleString('vi-VN')}đ
                    </div>
                  </div>

                  <div className="md:mt-2.5">
                    {tx.status === 'pending' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">
                        Chờ xử lý...
                      </span>
                    )}
                    {tx.status === 'success' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                        Thành công
                      </span>
                    )}
                    {tx.status === 'failed' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] bg-red-400/10 text-red-400 font-bold border border-red-500/20">
                        Thất bại
                      </span>
                    )}
                  </div>

                  <div className="hidden md:flex items-center space-x-1 text-zinc-650 mt-2 text-[10px] font-mono">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(tx.createdAt).toLocaleString('vi-VN')}</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Trust banner */}
      <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-5 mt-8 flex flex-col sm:flex-row items-center gap-4">
        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500 shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-bold text-white text-sm">Giao dịch an toàn được mã hóa SSL</h4>
          <p className="text-zinc-400 text-xs mt-0.5">
            Mọi dữ liệu trên VietDuyRobux.com được bảo mật nâng cao. Tuyệt đối không có hành vi lộ tài khoản ngoài hệ thống. Chúng tôi giám sát và hậu kiểm tự động.
          </p>
        </div>
      </div>
    </div>
  );
}
