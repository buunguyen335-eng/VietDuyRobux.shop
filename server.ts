import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { User, RobloxAccount, CardRecharge, RobuxOrder, Transaction } from './src/types.ts';

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), 'db.json');

app.use(express.json());

// Database Seed & Initialization
function getInitialDb() {
  const adminId = 'u_admin';
  const testUserId = 'u_test';

  const initialUsers: User[] = [
    {
      id: adminId,
      username: 'admin',
      email: 'admin@vietduyrobux.com',
      balance: 10000000,
      isAdmin: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: testUserId,
      username: 'test',
      email: 'test@gmail.com',
      balance: 350000, // Preseeded with 350k VND for easy testing!
      isAdmin: false,
      createdAt: new Date().toISOString(),
    }
  ];

  const initialAccounts: RobloxAccount[] = [
    {
      id: 'acc1',
      title: 'Blox Fruits VIP Max Level 2550 - CDK & Godhuman',
      category: 'blox-fruits',
      price: 150000,
      image: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?w=600&auto=format&fit=crop&q=60',
      description: 'Acc Blox Fruits cực VIP. Level 2550 (Max Level). Đã thức tỉnh Buddha V2 và Dough V2. Sở hữu Cursed Dual Katana vạn kiếm, Soul Guitar, Godhuman đi PK cực bá đạo. Kho đồ còn dư nhiều nguyên liệu hiếm và 50M Beli.',
      level: 2550,
      items: ['Cursed Dual Katana', 'Soul Guitar', 'Godhuman', 'Buddha V2', 'Dough V2', '50M Beli', 'Dark Blade V3'],
      accountUsername: 'bloxfruits_king99',
      accountPassword: 'Password123!',
      isSold: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'acc2',
      title: 'Blox Fruits Starter Rich - Buddha Awakened & 15M Beli',
      category: 'blox-fruits',
      price: 450000, // Cần nạp thêm hoặc dùng tài khoản admin / test có 350k
      image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=60',
      description: 'Acc clone vip thích hợp cày cuốc. Level 1800, đã thức tỉnh Phật tổ Buddha để farm siêu nhanh. Sở hữu Electric Claw và 15 Triệu Beli tiêu xài thoải mái.',
      level: 1800,
      items: ['Buddha Awakened', 'Electric Claw', 'Superhuman', '15M Beli'],
      accountUsername: 'buddha_starter',
      accountPassword: 'Superbuddha99!',
      isSold: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'acc3',
      title: 'Blade Ball Acc VIP - Kiếm Infinity Song Kiếm & Hiệu Ứng Nổ',
      category: 'blade-ball',
      price: 120000,
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&auto=format&fit=crop&q=60',
      description: 'Acc Blade Ball siêu VIP dành cho bài trùng né bóng. Sở hữu kỹ năng chí mạng Infinity, Song kiếm độc quyền, hiệu ứng nổ pháo hoa rực rỡ và hơn 1500 Wins.',
      level: 110,
      items: ['Infinity Skill', 'Song kiếm bóng đêm', 'Hiệu ứng Nổ pháo hoa', '1500+ Wins', 'VIP Title'],
      accountUsername: 'bladeball_proX',
      accountPassword: 'BladeBallPass99!',
      isSold: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'acc4',
      title: 'Pet Simulator 99 VIP - 3x Huge Pets & Ghế Độc Quyền',
      category: 'pet-sim',
      price: 250000,
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=60',
      description: 'Acc Pet Simulator 99 cực đỉnh. Đã mở khóa tất cả các cổng map. Sở hữu 3 thú cưng khổng lồ (Huge Pets) cực hiếm, hơn 50 Pet độc quyền lực chiến hàng Tỷ, dư dả hàng triệu kim cương.',
      level: 95,
      items: ['3x Huge Pets', '50x Exclusive Pets', 'Hoverboard siêu tốc', '5M Kim Cương'],
      accountUsername: 'petsim_richguy',
      accountPassword: 'PetRichpass987',
      isSold: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'acc5',
      title: 'Roblox VIP Full Hóa Trang - Kho Đồ 50K Robux Cực Chất',
      category: 'vip-acc',
      price: 320000,
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=60',
      description: 'Acc thời trang nam/nữ Roblox. Đã nạp hơn 50.000 Robux vào mua đồ trang trí, quần áo, mũ phớt, animation đẹp mắt. Có sẵn Roblox Premium và nhiều phụ kiện giới hạn không còn bán trên Catalog.',
      level: 300,
      items: ['50K Robux Outfits', 'Animation Ninja', 'Animation Vampire', 'Mũ Valykrie Fake', 'Sở hữu nhiều Gamepass trong Brookhaven và Please Donate'],
      accountUsername: 'roblox_fashion_god',
      accountPassword: 'FashionPass123!',
      isSold: false,
      createdAt: new Date().toISOString(),
    }
  ];

  return {
    users: initialUsers,
    accounts: initialAccounts,
    recharges: [] as CardRecharge[],
    robuxOrders: [] as RobuxOrder[],
    transactions: [] as Transaction[],
    passwords: {
      'admin': 'admin123',
      'test': 'test123'
    } as Record<string, string>,
    rates: {
      robuxAuto: 8.5, // 10,000đ = 85 Robux
      robuxGroup: 7.0, // 10,000đ = 70 Robux
    }
  };
}

function loadDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const data = getInitialDb();
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
      return data;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error loading database, resetting...', error);
    const data = getInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return data;
  }
}

function saveDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save database:', error);
  }
}

// REST endpoints
app.get('/api/stats', (req, res) => {
  const db = loadDb();
  const totalUsers = db.users.length;
  const totalAccountsSold = db.accounts.filter((a: any) => a.isSold).length;
  const totalRobuxSold = db.robuxOrders
    .filter((o: any) => o.status === 'completed')
    .reduce((sum: number, o: any) => sum + o.robuxAmount, 0);
  const totalCardsProcessed = db.recharges.length;

  res.json({
    totalUsers,
    totalRobuxSold: totalRobuxSold || 158400, // default placeholder if 0
    totalCardsProcessed: totalCardsProcessed || 1420,
    totalAccountsSold: totalAccountsSold || 320,
    rates: db.rates || { robuxAuto: 8.5, robuxGroup: 7.0 }
  });
});

// Authentication System
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Vui lòng cung cấp đầy đủ thông tin.' });
  }

  const db = loadDb();
  const cleanUsername = username.trim().toLowerCase();
  
  const userExists = db.users.some((u: any) => u.username.toLowerCase() === cleanUsername);
  if (userExists) {
    return res.status(400).json({ error: 'Tên tài khoản này đã được sử dụng.' });
  }

  const emailExists = db.users.some((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (emailExists) {
    return res.status(400).json({ error: 'Địa chỉ Email này đã được sử dụng.' });
  }

  const newUser: User = {
    id: 'u_' + Math.random().toString(36).substring(2, 11),
    username: username.trim(),
    email: email.trim(),
    balance: 0,
    isAdmin: false,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  db.passwords[cleanUsername] = password;
  saveDb(db);

  res.json({
    success: true,
    user: newUser,
    token: `token_${newUser.id}_${Date.now()}`
  });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập tên tài khoản và mật khẩu.' });
  }

  const db = loadDb();
  const cleanUsername = username.trim().toLowerCase();
  const user = db.users.find((u: any) => u.username.toLowerCase() === cleanUsername);

  if (!user || db.passwords[cleanUsername] !== password) {
    return res.status(401).json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' });
  }

  res.json({
    success: true,
    user,
    token: `token_${user.id}_${Date.now()}`
  });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập.' });
  }

  const token = authHeader.split(' ')[1];
  const parts = token.split('_');
  if (parts.length < 2) {
    return res.status(401).json({ error: 'Token không hợp lệ.' });
  }

  const userId = parts[1];
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'Người dùng không tồn tại.' });
  }

  res.json({ success: true, user });
});

// Accounts Store Endpoints
app.get('/api/accounts', (req, res) => {
  const db = loadDb();
  const { category, showSold } = req.query;

  let list = db.accounts;
  if (category && category !== 'all') {
    list = list.filter((a: any) => a.category === category);
  }
  if (showSold !== 'true') {
    list = list.filter((a: any) => !a.isSold);
  }

  // Hide username/password for safety of sold items
  const cleanList = list.map((a: any) => {
    const { accountUsername, accountPassword, ...rest } = a;
    return rest;
  });

  res.json({ success: true, accounts: cleanList });
});

app.post('/api/accounts/buy', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập. Vui lòng đăng nhập để mua Acc.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ error: 'Không tìm thấy sản phẩm.' });
  }

  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'Người dùng không tồn tại.' });
  }

  const accountIndex = db.accounts.findIndex((a: any) => a.id === accountId);
  if (accountIndex === -1) {
    return res.status(404).json({ error: 'Tài khoản không tồn tại trên hệ thống.' });
  }

  const account = db.accounts[accountIndex];
  if (account.isSold) {
    return res.status(400).json({ error: 'Tài khoản Roblox này đã được bán thành công cho khách hàng khác.' });
  }

  if (user.balance < account.price) {
    return res.status(400).json({ error: `Số dư của bạn không đủ (${user.balance.toLocaleString()}đ đối với giá bán ${account.price.toLocaleString()}đ). Vui lòng nạp thêm thẻ.` });
  }

  // Deduct money
  user.balance -= account.price;
  account.isSold = true;
  account.soldTo = userId;

  // Add Transaction item
  const transactionId = 'tx_' + Math.random().toString(36).substring(2, 11);
  const transactionItem: Transaction = {
    id: transactionId,
    userId: user.id,
    type: 'buy_account',
    amount: account.price,
    title: `Mua thành công Acc Roblox #${account.id}`,
    details: `Tên tài khoản: ${account.accountUsername} | Mật khẩu: ${account.accountPassword} | Mô tả: ${account.title}`,
    status: 'success',
    createdAt: new Date().toISOString()
  };

  db.transactions.push(transactionItem);
  saveDb(db);

  res.json({
    success: true,
    message: 'Mua tài khoản Roblox thành công!',
    accountUsername: account.accountUsername,
    accountPassword: account.accountPassword,
    newBalance: user.balance
  });
});

// Card Recharge Endpoint (with simulated Partner auto response)
app.post('/api/recharge/card', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập. Vui lòng đăng nhập để nạp thẻ.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const { cardType, cardAmount, cardSerial, cardPin } = req.body;

  if (!cardType || !cardAmount || !cardSerial || !cardPin) {
    return res.status(400).json({ error: 'Vui lòng điền đầy đủ loại thẻ, mệnh giá, số serial và mã nạp thẻ.' });
  }

  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(444).json({ error: 'Tài khoản không tồn tại.' });
  }

  const amountInt = parseInt(cardAmount);
  if (isNaN(amountInt) || amountInt <= 0) {
    return res.status(400).json({ error: 'Mệnh giá thẻ không hợp lệ.' });
  }

  const rechargeId = 'rc_' + Math.random().toString(36).substring(2, 11);
  const rechargeItem: CardRecharge = {
    id: rechargeId,
    userId: user.id,
    username: user.username,
    cardType,
    cardAmount: amountInt,
    cardSerial,
    cardPin,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  db.recharges.push(rechargeItem);

  // also push to User transaction logs
  const transactionItem: Transaction = {
    id: 'tx_rc_' + Math.random().toString(36).substring(2, 11),
    userId: user.id,
    type: 'recharge',
    amount: amountInt,
    title: `Nạp thẻ cào ${cardType.toUpperCase()} ${amountInt.toLocaleString()}đ`,
    details: `Mã thẻ: ${cardPin} | Serial: ${cardSerial} | Đang chờ hệ thống gạch thẻ tự động phê duyệt...`,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  db.transactions.push(transactionItem);
  saveDb(db);

  // Auto processing simulation after 4 seconds (background loop)
  setTimeout(() => {
    try {
      const refreshedDb = loadDb();
      // find item
      const currentRc = refreshedDb.recharges.find((r: any) => r.id === rechargeId);
      const currentTx = refreshedDb.transactions.find((t: any) => t.id === transactionItem.id);
      const currentUser = refreshedDb.users.find((u: any) => u.id === userId);

      if (currentRc && currentUser) {
        // Simple mock check: If code ends with '00' or pin length is 5, fail it, otherwise success
        const isFailedPin = cardPin.endsWith('000') || cardPin === '12345' || cardSerial === '12345';
        
        if (isFailedPin) {
          currentRc.status = 'failed';
          currentRc.message = 'Thẻ sai mệnh giá hoặc mã thẻ đã được sử dụng trước đây.';
          if (currentTx) {
            currentTx.status = 'failed';
            currentTx.details = `Serial: ${cardSerial} | Mã pin: ${cardPin} | Lỗi: Hệ thống báo thẻ sai hoặc đã được gạch bởi tài khoản khác.`;
          }
        } else {
          // Success! Credit balance
          currentRc.status = 'success';
          if (currentUser) {
            currentUser.balance += amountInt;
          }
          if (currentTx) {
            currentTx.status = 'success';
            currentTx.details = `Nạp thành công +${amountInt.toLocaleString()}đ vào ví. Hệ thống kết nối API cardvip thành công.`;
          }
        }
        saveDb(refreshedDb);
        console.log(`[AutoCharge] Simulated recharge result for ${rechargeId}: ${currentRc.status}`);
      }
    } catch (e) {
      console.error('Error in simulation callback:', e);
    }
  }, 4000);

  res.json({
    success: true,
    message: 'Gửi thẻ cào lên hệ thống kết nối API tự động thành công! Đang chờ đối tác kiểm duyệt (Xử lý trong 4-10 giây).',
    recharge: rechargeItem
  });
});

// Buy Robux Orders
app.post('/api/robux/buy', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập. Vui lòng đăng nhập để mua Robux.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const { characterName, robuxAmount, orderType } = req.body;

  if (!characterName || !robuxAmount || !orderType) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên nhân vật, số lượng Robux và hình thức mua.' });
  }

  const robuxInt = parseInt(robuxAmount);
  if (isNaN(robuxInt) || robuxInt < 50) {
    return res.status(400).json({ error: 'Số lượng mua tối thiểu là 50 Robux.' });
  }

  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'Người dùng không tồn tại.' });
  }

  const rate = orderType === 'auto' ? db.rates.robuxAuto : db.rates.robuxGroup;
  // 10,000 VND = {rate} Robux
  // VND = (robux / rate) * 10,000
  const costVnd = Math.ceil((robuxInt / rate) * 10000);

  if (user.balance < costVnd) {
    return res.status(400).json({ error: `Số dư ví không đủ để thanh toán. Bạn cần ${costVnd.toLocaleString()}đ để nhận được ${robuxInt} Robux, ví của bạn chỉ còn ${user.balance.toLocaleString()}đ.` });
  }

  // Deduct
  user.balance -= costVnd;

  const orderId = 'rb_' + Math.random().toString(36).substring(2, 11);
  const order: RobuxOrder = {
    id: orderId,
    userId: user.id,
    username: user.username,
    characterName,
    robuxAmount: robuxInt,
    paymentVnd: costVnd,
    orderType,
    status: orderType === 'auto' ? 'pending' : 'completed', // auto is order pending checkout, group pay can be completed instantly!
    createdAt: new Date().toISOString()
  };

  db.robuxOrders.push(order);

  // Add Transaction item
  const transactionItem: Transaction = {
    id: 'tx_rb_' + Math.random().toString(36).substring(2, 11),
    userId: user.id,
    type: 'buy_robux',
    amount: costVnd,
    title: `Mua ${robuxInt} Robux (${orderType === 'auto' ? 'Robux 120h' : 'Robux Auto Group'})`,
    details: `Tên nhân vật Roblox: ${characterName} | Trạng thái: ${orderType === 'auto' ? 'Đang đợi chuyển khoản gamepass (120h)' : 'Hoàn tất cộng Robux Group Pay'}`,
    status: orderType === 'auto' ? 'pending' : 'success',
    createdAt: new Date().toISOString()
  };

  db.transactions.push(transactionItem);
  saveDb(db);

  // Auto resolve 120h pending in background simulation for demo purpose after 10 seconds
  if (orderType === 'auto') {
    setTimeout(() => {
      try {
        const refreshedDb = loadDb();
        const curOrder = refreshedDb.robuxOrders.find((r: any) => r.id === orderId);
        const curTx = refreshedDb.transactions.find((t: any) => t.id === transactionItem.id);
        if (curOrder) {
          curOrder.status = 'completed';
          if (curTx) {
            curTx.status = 'success';
            curTx.details = `Tên nhân vật Roblox: ${characterName} | Giao dịch tự động hoàn thành. Đã nhận đủ ${robuxInt} Robux gamepass!`;
          }
          saveDb(refreshedDb);
          console.log(`[RobuxOrder] Simulated completion for order ${orderId}`);
        }
      } catch (e) {
        console.error(e);
      }
    }, 10000);
  }

  res.json({
    success: true,
    message: orderType === 'auto' 
      ? 'Đăng ký cấu hình đơn hàng Robux 120h thành công! Bot Roblox sẽ tự động mua gamepass trong ít phút.' 
      : 'Đã rút Robux Group Pay thành công! Tài khoản game của bạn đã nhận được số dư mới.',
    newBalance: user.balance,
    order
  });
});

// Transaction History
app.get('/api/history', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const db = loadDb();
  
  const userTransactions = db.transactions.filter((t: any) => t.userId === userId)
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, transactions: userTransactions });
});

// Admin Panel endpoints (guard simple auth)
app.get('/api/admin/data', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user || !user.isAdmin) {
    return res.status(403).json({ error: 'Bạn không có quyền quản trị viên.' });
  }

  res.json({
    success: true,
    users: db.users,
    accounts: db.accounts,
    recharges: db.recharges,
    robuxOrders: db.robuxOrders,
    rates: db.rates
  });
});

app.post('/api/admin/rates', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user || !user.isAdmin) {
    return res.status(403).json({ error: 'Không đủ quyền truy cập.' });
  }

  const { robuxAuto, robuxGroup } = req.body;
  if (robuxAuto) db.rates.robuxAuto = parseFloat(robuxAuto);
  if (robuxGroup) db.rates.robuxGroup = parseFloat(robuxGroup);

  saveDb(db);
  res.json({ success: true, rates: db.rates });
});

app.post('/api/admin/accounts/add', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user || !user.isAdmin) {
    return res.status(403).json({ error: 'Không đủ quyền truy cập.' });
  }

  const { title, category, price, image, description, level, items, accountUsername, accountPassword } = req.body;

  if (!title || !price || !accountUsername || !accountPassword) {
    return res.status(400).json({ error: 'Cần nhập tối thiểu Tiêu đề, Giá, Tài khoản Roblox và Mật khẩu.' });
  }

  const newAcc: RobloxAccount = {
    id: 'acc' + Math.random().toString(36).substring(2, 11),
    title,
    category: category || 'blox-fruits',
    price: parseInt(price),
    image: image || 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?w=600&auto=format&fit=crop&q=60',
    description: description || 'Tài khoản cực chất có chứa nhiều item hấp dẫn.',
    level: parseInt(level) || 1,
    items: Array.isArray(items) ? items : items ? items.split(',').map((i: string) => i.trim()) : [],
    accountUsername,
    accountPassword,
    isSold: false,
    createdAt: new Date().toISOString()
  };

  db.accounts.push(newAcc);
  saveDb(db);

  res.json({ success: true, account: newAcc });
});

// Admin command: update card status manually
app.post('/api/admin/recharges/update', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Chưa đăng nhập.' });
  }

  const userId = authHeader.split(' ')[1].split('_')[1];
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user || !user.isAdmin) {
    return res.status(403).json({ error: 'Không đủ quyền.' });
  }

  const { rechargeId, status } = req.body;
  const rc = db.recharges.find((r: any) => r.id === rechargeId);
  if (!rc) {
    return res.status(404).json({ error: 'Không tìm thấy thẻ cào.' });
  }

  if (rc.status !== 'pending' && status !== 'pending') {
    return res.status(400).json({ error: 'Giao dịch thẻ đã được quyết định từ trước.' });
  }

  rc.status = status;
  if (status === 'success') {
    const targetUser = db.users.find((u: any) => u.id === rc.userId);
    if (targetUser) {
      targetUser.balance += rc.cardAmount;
    }
  }

  // synchronize transaction history
  const tx = db.transactions.find((t: any) => t.details.includes(rc.cardPin) || t.title.includes(rc.cardAmount.toLocaleString()));
  if (tx) {
    tx.status = status === 'success' ? 'success' : 'failed';
    tx.details = status === 'success' 
      ? `Nạp thành công +${rc.cardAmount.toLocaleString()}đ qua duyệt tay Admin.` 
      : `Bị từ chối bởi Admin. Lý do: Thẻ lỗi/Sai mã PIN.`;
  }

  saveDb(db);
  res.json({ success: true });
});

// Serve frontend with Vite inside Express
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[VietDuyRobux Server] running on http://localhost:${PORT}`);
  });
}

startServer();
