import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { notifications as seedNotifications } from '@/data/mock';
import type { AppNotification } from '@/data/types';

export type NewNotificationInput = {
  title: string;
  body: string;
  kind: AppNotification['kind'];
};

type NotificationsContextValue = {
  notifications: AppNotification[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  addNotification: (input: NewNotificationInput) => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

function newId(): string {
  return `n${Date.now().toString(36)}`;
}

/** Prototype notifications store: seeded from mock data, updates live in memory. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>(seedNotifications);

  const markRead = useCallback((id: string) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);

  const addNotification = useCallback((input: NewNotificationInput) => {
    setNotifications((current) => [
      { ...input, id: newId(), createdAt: new Date().toISOString(), read: false },
      ...current,
    ]);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const value = useMemo(
    () => ({ notifications, unreadCount, markRead, markAllRead, addNotification }),
    [notifications, unreadCount, markRead, markAllRead, addNotification],
  );

  return (
    <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error('useNotifications must be used inside NotificationsProvider');
  return context;
}
