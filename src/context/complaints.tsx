import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { complaints as seedComplaints } from '@/data/mock';
import type { Complaint, ComplaintType } from '@/data/types';

export type NewComplaintInput = {
  type: ComplaintType;
  subject: string;
  details: string;
  tripId?: string;
};

type ComplaintsContextValue = {
  complaints: Complaint[];
  addComplaint: (input: NewComplaintInput) => string;
};

const ComplaintsContext = createContext<ComplaintsContextValue | null>(null);

function newId(): string {
  return `c${Date.now().toString(36)}`;
}

/** Prototype complaints store: seeded from mock data, new items live in memory. */
export function ComplaintsProvider({ children }: { children: ReactNode }) {
  const [complaints, setComplaints] = useState<Complaint[]>(seedComplaints);

  const addComplaint = useCallback((input: NewComplaintInput) => {
    const complaint: Complaint = {
      ...input,
      id: newId(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setComplaints((current) => [complaint, ...current]);
    return complaint.id;
  }, []);

  const value = useMemo(() => ({ complaints, addComplaint }), [complaints, addComplaint]);

  return <ComplaintsContext.Provider value={value}>{children}</ComplaintsContext.Provider>;
}

export function useComplaints(): ComplaintsContextValue {
  const context = useContext(ComplaintsContext);
  if (!context) throw new Error('useComplaints must be used inside ComplaintsProvider');
  return context;
}
