export interface User {
  id: string;
  username: string;
  email: string;
  balance: number;
  isAdmin?: boolean;
  createdAt: string;
}

export interface RobloxAccount {
  id: string;
  title: string;
  category: 'blox-fruits' | 'blade-ball' | 'pet-sim' | 'vip-acc';
  price: number;
  image: string;
  description: string;
  level: number;
  items: string[];
  accountUsername: string; // Hidden until bought
  accountPassword: string; // Hidden until bought
  isSold: boolean;
  soldTo?: string; // userId who bought it
  createdAt: string;
}

export interface CardRecharge {
  id: string;
  userId: string;
  username: string;
  cardType: string;
  cardAmount: number;
  cardSerial: string;
  cardPin: string;
  status: 'pending' | 'success' | 'failed';
  message?: string;
  createdAt: string;
}

export interface RobuxOrder {
  id: string;
  userId: string;
  username: string;
  characterName: string;
  robuxAmount: number;
  paymentVnd: number;
  orderType: 'auto' | '120h';
  status: 'pending' | 'completed' | 'canceled';
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'recharge' | 'buy_robux' | 'buy_account';
  amount: number; // e.g. amount of money involved or change (+ or -)
  title: string; // What happened
  details: string; // Extra descriptive text (e.g. Account username, Card code, serial)
  status: 'pending' | 'success' | 'failed';
  createdAt: string;
}

export interface SiteStats {
  totalUsers: number;
  totalRobuxSold: number;
  totalCardsProcessed: number;
  totalAccountsSold: number;
}
