import { useState, useEffect, FormEvent } from 'react';
import { User, RobloxAccount, CardRecharge, RobuxOrder } from '../types';
import { User as UserIcon, Coins, ShieldAlert, KeyRound, PlusCircle, Settings, Landmark, ShieldCheck, RefreshCw, AlertCircle, Trash2 } from 'lucide-react';

interface AdminPanelProps {
  user: User | null;
  onRefreshUser: () => void;
}

export default function AdminPanel({ user, onRefreshUser }: AdminPanelProps) {
  const [adminData, setAdminData] = useState<{
    users: User[];
    accounts: RobloxAccount[];
    recharges: CardRecharge[];
    robuxOrders: RobuxOrder[];
    rates: { robuxAuto: number; robuxGroup: number };
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Add Account form state
  const [accTitle, setAccTitle] = useState('');
  const [accCategory, setAccCategory] = useState<'blox-fruits' | 'blade-ball' | 'pet-sim' | 'vip-acc'>('blox-fruits');
  const [accPrice, setAccPrice] = useState('');
  const [accImage, setAccImage] = useState('');
  const [accDescription, setAccDescription] = useState('');
  const [accLevel, setAccLevel] = useState('');
  const [accItems, setAccItems] = useState('');
  const [accUsername, setAccUsername] = useState('');
  const [accPassword, setAccPassword] = useState('');

  // Edit rates state
  const [rateAuto, setRateAuto] = useState('');
  const [rateGroup, setRateGroup] = useState('');

  const fetchAdminData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/data', {
        headers: {
          'Authorization': `Bearer token_${user.id}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAdminData(data);
        setRateAuto(data.rates.robuxAuto.toString());
        setRateGroup(data.rates.robuxGroup.toString());
      } else {
        setError(data.error || 'Lỗi tải dữ liệu quản trị.');
      }
    } catch (e) {
      console.error(e);
      setError('Lỗi kết nối tới endpoint admin API.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [user]);

  const handleUpdateRates = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch('/api/admin/rates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token_${user.id}`
        },
        body: JSON.stringify({
          robuxAuto: parseFloat(rateAuto),
          robuxGroup: parseFloat(rateGroup)
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSuccessMsg('Cấu hình tỉ giá quy đổi Robux mới thành công!');
        fetchAdminData();
        onRefreshUser();
      } else {
        setError(data.error || 'Cập nhật tỉ giá thất bại.');
      }
    } catch (err: any) {
      setError('Lỗi kết nối cổng API.');
    }
  };

  const handleAddAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccessMsg(null);

    if (!accTitle || !accPrice || !accUsername || !accPassword) {
      setError('Vui lòng hoàn điền đầy đủ Tiêu đề, Giá, Username và Password của Acc.');
      return;
    }

    try {
      const response = await fetch('/api/admin/accounts/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token_${user.id}`
        },
        body: JSON.stringify({
          title: accTitle,
          category: accCategory,
          price: accPrice,
          image: accImage,
          description: accDescription,
          level: accLevel,
          items: accItems,
          accountUsername: accUsername,
          accountPassword: accPassword
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSuccessMsg(`Thêm thành công Acc mới mã số #${data.account.id}!`);
        // reset form
        setAccTitle('');
        setAccPrice('');
        setAccImage('');
        setAccDescription('');
        setAccLevel('');
        setAccItems('');
        setAccUsername('');
        setAccPassword('');
        fetchAdminData();
      } else {
        setError(data.error || 'Thêm tài khoản lỗi.');
      }
    } catch (err) {
      setError('Không thể kết nối API máy chủ.');
    }
  };

  const handleValidateCard = async (rechargeId: string, status: 'success' | 'failed') => {
    if (!user) return;
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch('/api/admin/recharges/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token_${user.id}`
        },
        body: JSON.stringify({ rechargeId, status })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSuccessMsg(`Đã duyệt trạng thái thẻ cào thành: ${status === 'success' ? 'Thành công (Cộng tiền)' : 'Thất bại (Hủy bỏ)'}`);
        fetchAdminData();
        onRefreshUser();
      } else {
        setError(data.error || 'Lỗi xử lý duyệt thẻ cào.');
      }
    } catch (err) {
      setError('Gặp sự cố kết nối máy chủ.');
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-zinc-900 border border-zinc-800 rounded-3xl text-center leading-relaxed">
        <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-xl font-extrabold text-white">Lỗi Quyền Truy Cập</h3>
        <p className="text-zinc-500 text-sm mt-1 mb-5">
          Bạn không sở hữu vai trò Quản Trị Viên (Admin) của hệ thống thương hiệu VietDuyRobux.com. Vui lòng đăng nhập tài khoản có thẩm quyền.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 leading-relaxed text-sm">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-6 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center">
            <ShieldAlert className="w-7 h-7 text-red-500 mr-2 shrink-0 animate-pulse" />
            Hệ Thống Quản Trị Dashboard VietDuyRobux.com
          </h2>
          <p className="text-zinc-450 mt-1">
            Bảng điều khiển tối mật dành riêng cho kiểm sóat doanh thu, duyệt gạch thẻ thủ công, thay đổi tỉ giá và treo thêm sản phẩm mới lên sàn kinh doanh.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={isLoading}
          className="flex items-center space-x-1 px-4 py-2 bg-red-950/20 hover:bg-red-900/40 border border-red-900/30 text-red-400 rounded-xl text-xs font-bold transition cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Tải Lại Số Liệu Admin</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Controls */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Card Manual Charging Management (Simulator approval queue) */}
          <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center space-x-2 border-b border-zinc-800 pb-4 mb-6">
              <Landmark className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="font-bold text-white text-base">Hàng Đợi Duyệt Thẻ Cào Thủ Công</h3>
                <p className="text-zinc-500 text-xs text-light">Nhận dữ liệu từ cổng người dùng gửi dạng test hoặc gạch lỗi</p>
              </div>
            </div>

            {!adminData || adminData.recharges.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-xs">
                Chưa có yêu cầu gạch thẻ cào nào được ghi nhận trên hệ thống.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider">
                      <th className="py-3 px-3">Tài khoản</th>
                      <th className="py-3 px-3">Nhà mạng</th>
                      <th className="py-3 px-3">Mệnh giá</th>
                      <th className="py-3 px-3">PIN / Serial</th>
                      <th className="py-3 px-3 text-center">Trạng Thái</th>
                      <th className="py-3 px-3 text-right">Hành Động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-850">
                    {adminData.recharges.slice().reverse().map((rc) => (
                      <tr key={rc.id} className="hover:bg-zinc-950/40">
                        <td className="py-3.5 px-3 font-semibold text-white">{rc.username}</td>
                        <td className="py-3.5 px-3 uppercase font-mono font-bold text-amber-500">{rc.cardType}</td>
                        <td className="py-3.5 px-3 font-bold font-mono">{rc.cardAmount.toLocaleString()}đ</td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-zinc-400">
                          P: {rc.cardPin}<br />S: {rc.cardSerial}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          {rc.status === 'pending' && <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-bold border border-amber-500/20">Chờ duyệt</span>}
                          {rc.status === 'success' && <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold border border-emerald-500/20">Thành công</span>}
                          {rc.status === 'failed' && <span className="bg-red-500/10 text-red-500 px-2 py-0.5 rounded font-bold border border-red-500/20">Hủy bỏ</span>}
                        </td>
                        <td className="py-3.5 px-3 text-right space-x-1.5">
                          {rc.status === 'pending' ? (
                            <div className="inline-flex gap-1">
                              <button
                                onClick={() => handleValidateCard(rc.id, 'success')}
                                className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-[10px] font-bold px-2 py-1 rounded transition"
                              >
                                Duyệt Nhận
                              </button>
                              <button
                                onClick={() => handleValidateCard(rc.id, 'failed')}
                                className="bg-red-500/20 hover:bg-red-500/30 text-red-400 text-[10px] font-bold px-2 py-1 rounded border border-red-500/30 transition"
                              >
                                Từ chối
                              </button>
                            </div>
                          ) : (
                            <span className="text-zinc-600 font-medium">Hoàn tất</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Core Roblox Account upload system */}
          <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl leading-relaxed">
            <div className="flex items-center space-x-2 border-b border-zinc-800 pb-4 mb-6">
              <PlusCircle className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="font-bold text-white text-base">Tải Lên Acc Roblox Mới</h3>
                <p className="text-zinc-500 text-xs">Cấu hình thông số và đẩy acc sạch lên sàn shop</p>
              </div>
            </div>

            <form onSubmit={handleAddAccount} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-400">Tiêu đề Acc (*)</label>
                  <input
                    type="text"
                    required
                    value={accTitle}
                    onChange={(e) => setAccTitle(e.target.value)}
                    placeholder="Ví dụ: Acc Blox Fruits Max Level VIP độc quyền..."
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white placeholder-zinc-700 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-400">Chuyên mục (*)</label>
                  <select
                    value={accCategory}
                    onChange={(e) => setAccCategory(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white text-xs focus:ring-0"
                  >
                    <option value="blox-fruits">Blox Fruits VIP</option>
                    <option value="blade-ball">Blade Ball</option>
                    <option value="pet-sim">Pet Simulator</option>
                    <option value="vip-acc">Acc VIP Rich</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-400">Giá VND bán (*)</label>
                  <input
                    type="number"
                    required
                    value={accPrice}
                    onChange={(e) => setAccPrice(e.target.value)}
                    placeholder="Ví dụ: 100000"
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white placeholder-zinc-700 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-400">Đơn vị Level nhân vật</label>
                  <input
                    type="number"
                    value={accLevel}
                    onChange={(e) => setAccLevel(e.target.value)}
                    placeholder="Ví dụ: 2550"
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white placeholder-zinc-700 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-400">Ảnh bìa minh họa (Đường dẫn URL)</label>
                  <input
                    type="text"
                    value={accImage}
                    onChange={(e) => setAccImage(e.target.value)}
                    placeholder="Bỏ trống dùng ảnh mặc định..."
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white placeholder-zinc-700 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-400">Tài khoản Roblox (User đăng nhập *)</label>
                  <input
                    type="text"
                    required
                    value={accUsername}
                    onChange={(e) => setAccUsername(e.target.value)}
                    placeholder="Roblox login username..."
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white placeholder-zinc-700 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-400">Mật khẩu Roblox (Pass đăng nhập *)</label>
                  <input
                    type="text"
                    required
                    value={accPassword}
                    onChange={(e) => setAccPassword(e.target.value)}
                    placeholder="Roblox login password..."
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white placeholder-zinc-700 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-400">Vật phẩm hiếm nổi bật (Ngăn cách bằng dấu phẩy ",")</label>
                <input
                  type="text"
                  value={accItems}
                  onChange={(e) => setAccItems(e.target.value)}
                  placeholder="Ví dụ: Buddha v2, Godhuman, Soul Guitar, Cursed Dual Katana..."
                  className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-3 py-2.5 text-white placeholder-zinc-700 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-400">Mô tả tóm tắt Acc</label>
                <textarea
                  value={accDescription}
                  onChange={(e) => setAccDescription(e.target.value)}
                  placeholder="Nhập kho đồ hoặc thông tin chi tiết của skin..."
                  rows={2}
                  className="w-full bg-zinc-950 border border-zinc-805 rounded-xl p-3 text-white placeholder-zinc-700 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold rounded-xl text-xs transition cursor-pointer"
              >
                + Đăng Bán Acc Ngay
              </button>
            </form>
          </div>

        </div>

        {/* Right column: Stats and Exchange configurations */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Robux rate control */}
          <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl leading-relaxed">
            <h3 className="font-bold text-white text-base mb-4 flex items-center">
              <Settings className="w-4.5 h-4.5 text-amber-500 mr-2" />
              Cấu Hình Tỉ Lệ Quy Đổi Robux
            </h3>

            <form onSubmit={handleUpdateRates} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 font-bold mb-1.5">Tỉ lệ sạc Robux VIP-120h (10k VND = ?)</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={rateAuto}
                    onChange={(e) => setRateAuto(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl pl-4 pr-12 py-2 text-white font-extrabold text-xs"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-zinc-500 font-black">R$</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 font-bold mb-1.5">Tỉ lệ sạc Robux Group-Pay (10k VND = ?)</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={rateGroup}
                    onChange={(e) => setRateGroup(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl pl-4 pr-12 py-2 text-white font-extrabold text-xs"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-zinc-500 font-black">R$</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-amber-500 text-zinc-950 font-bold rounded-lg text-xs hover:bg-amber-400 transition"
              >
                Cập Nhật Tỉ Lệ
              </button>
            </form>
          </div>

          {/* Users List block for inspect */}
          <div className="bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 shadow-xl leading-relaxed">
            <h3 className="font-bold text-white text-base mb-4 flex items-center">
              <UserIcon className="w-4.5 h-4.5 text-amber-500 mr-2" />
              Thống Kê Thành Viên Đăng Ký
            </h3>

            {!adminData ? (
              <div className="text-zinc-500 text-xs text-center py-4">Đang tải...</div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {adminData.users.map((u) => (
                  <div key={u.id} className="bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-white flex items-center">
                        <span className="truncate max-w-[100px]">{u.username}</span>
                        {u.isAdmin && <label className="ml-1 text-[8px] bg-red-500/15 border border-red-500/30 text-red-500 px-1 rounded">Admin</label>}
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-0.5 truncate max-w-[140px]">{u.email}</div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-emerald-400 font-bold">{u.balance.toLocaleString('vi-VN')}đ</div>
                      <div className="text-[9px] text-zinc-600 mt-0.5 font-mono">ID: {u.id}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
