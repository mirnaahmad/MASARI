import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { walletBalance, walletTransactions } from '@/data/mock';
import type { WalletTransaction } from '@/data/types';

type WalletContextValue = {
  balance: number;
  transactions: WalletTransaction[];
  /** Active day pass expiry (ISO) or null. */
  dayPassExpiresAt: string | null;
  topUp: (amount: number) => void;
  transfer: (amount: number, phone: string) => boolean;
  payFare: (amount: number, title: string) => boolean;
  buyDayPass: (price: number) => boolean;
};

const WalletContext = createContext<WalletContextValue | null>(null);

function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}`;
}

/** Prototype wallet: in-memory balance and ledger, no backend. */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(walletBalance);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(walletTransactions);
  const [dayPassExpiresAt, setDayPassExpiresAt] = useState<string | null>(null);

  const addTransaction = useCallback((txn: Omit<WalletTransaction, 'id' | 'createdAt'>) => {
    setTransactions((current) => [
      { ...txn, id: newId('w'), createdAt: new Date().toISOString() },
      ...current,
    ]);
  }, []);

  const topUp = useCallback(
    (amount: number) => {
      setBalance((current) => current + amount);
      addTransaction({ kind: 'topup', title: 'شحن المحفظة', amount });
    },
    [addTransaction],
  );

  const transfer = useCallback(
    (amount: number, phone: string) => {
      if (amount <= 0 || amount > balance) return false;
      setBalance((current) => current - amount);
      addTransaction({ kind: 'transfer', title: `تحويل إلى ${phone}`, amount: -amount });
      return true;
    },
    [addTransaction, balance],
  );

  const payFare = useCallback(
    (amount: number, title: string) => {
      if (amount > balance) return false;
      setBalance((current) => current - amount);
      addTransaction({ kind: 'trip', title, amount: -amount });
      return true;
    },
    [addTransaction, balance],
  );

  const buyDayPass = useCallback(
    (price: number) => {
      if (price > balance) return false;
      const expires = new Date();
      expires.setHours(23, 59, 59, 999);
      setBalance((current) => current - price);
      setDayPassExpiresAt(expires.toISOString());
      addTransaction({ kind: 'daypass', title: 'تذكرة يومية', amount: -price });
      return true;
    },
    [addTransaction, balance],
  );

  const value = useMemo(
    () => ({
      balance,
      transactions,
      dayPassExpiresAt,
      topUp,
      transfer,
      payFare,
      buyDayPass,
    }),
    [balance, transactions, dayPassExpiresAt, topUp, transfer, payFare, buyDayPass],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used inside WalletProvider');
  return context;
}
