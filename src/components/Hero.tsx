import { Compass, Coins, ShieldCheck, Zap, ArrowRight, UserCheck } from 'lucide-react';

interface HeroProps {
  stats: {
    totalUsers: number;
    totalRobuxSold: number;
    totalCardsProcessed: number;
    totalAccountsSold: number;
  };
  onCTA: (tab: string) => void;
}

export default function Hero({ stats, onCTA }: HeroProps) {
  const displayStats = [
    {
      label: 'Khách hàng tin dùng',
      value: (stats.totalUsers * 8 + 4820).toLocaleString('vi-VN') + '+',
      icon: UserCheck,
      color: 'text-amber-500 bg-amber-500/10'
    },
    {
      label: 'Robux đã giao dịch',
      value: (stats.totalRobuxSold + 2450000).toLocaleString('vi-VN') + '+',
      icon: Coins,
      color: 'text-amber-500 bg-amber-500/10'
    },
    {
      label: 'Tài khoản Roblox đã bán',
      value: (stats.totalAccountsSold + 870).toLocaleString('vi-VN') + '+',
      icon: ShieldCheck,
      color: 'text-amber-500 bg-amber-500/10'
    },
    {
      label: 'Thẻ cào đã xử lý',
      value: (stats.totalCardsProcessed + 5810).toLocaleString('vi-VN') + '+',
      icon: Zap,
      color: 'text-amber-500 bg-amber-500/10'
    }
  ];

  return (
    <div className="relative overflow-hidden bg-zinc-950 py-12 md:py-20 border-b border-zinc-800">
      {/* Background radial overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(245,196,35,0.04),transparent_40%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(10,10,12,0.9))]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Text Content Area */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-semibold text-amber-500 uppercase tracking-wider">Hệ Thống Roblox Tự Động 100%</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Hệ Thống Game Roblox<br />
              Đẳng Cấp Tại <span className="text-amber-500 relative inline-block decoration-amber-500">VietDuyRobux.com</span>
            </h1>

            <p className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto lg:mx-0 font-light leading-relaxed">
              Kênh cung cấp Robux giá rẻ hàng đầu Việt Nam, hỗ trợ nạp tự động, thu mua Acc Roblox VIP cực chất, bảo mật thông tin tuyệt đối và chăm sóc chuyên nghiệp 24/7.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => onCTA('mua-robux')}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold px-8 py-4 rounded-xl shadow-lg shadow-amber-500/25 transform sm:hover:-translate-y-0.5 transition duration-200 cursor-pointer text-base"
              >
                <span>Mua Robux Ngay</span>
                <Coins className="w-5 h-5" />
              </button>

              <button
                onClick={() => onCTA('mua-acc')}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-bold px-8 py-4 rounded-xl hover:text-white transition duration-200 cursor-pointer text-base"
              >
                <span>Kho Acc Blox Fruits</span>
                <ArrowRight className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
          </div>

          {/* Graphics Display Area */}
          <div className="lg:col-span-5 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-violet-500/20 rounded-3xl filter blur-xl opacity-30 animate-pulse" />
            <div className="relative bg-zinc-900 border border-zinc-850 p-3 rounded-2xl shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80"
                alt="Roblox Gaming Cover"
                referrerPolicy="no-referrer"
                className="w-full h-64 sm:h-80 object-cover rounded-xl grayscale-20 hover:grayscale-0 transition duration-500"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-zinc-950/90 backdrop-blur-md p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-zinc-400">Đơn hàng mới nhất</div>
                  <div className="text-sm font-bold text-white mt-1">user_test vừa mua 500 Robux</div>
                </div>
                <div className="text-xs bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-1 rounded">
                  Thành Công
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-16 md:mt-24">
          {displayStats.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row items-center md:items-start text-center md:text-left space-y-3 md:space-y-0 md:space-x-4 vdr-card-glow text-card">
                <div className={`p-3 rounded-xl ${item.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{item.value}</div>
                  <div className="text-xs text-zinc-400 mt-1 font-medium">{item.label}</div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
