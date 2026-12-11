export type LatLng = { latitude: number; longitude: number };

export type Stop = {
  id: string;
  name: string;
  area: string;
  location: LatLng;
  /** walking distance from the user, in meters */
  distanceM: number;
  /** minutes until the next bus arrives */
  etaMin: number;
  routeIds: string[];
};

export type TransitRoute = {
  id: string;
  /** line number as printed on the bus */
  number: string;
  name: string;
  from: string;
  to: string;
  stopIds: string[];
  durationMin: number;
  fare: number;
  /** live occupancy */
  seatsTaken: number;
  capacity: number;
  polyline: LatLng[];
};

export type Bus = {
  id: string;
  routeId: string;
  plate: string;
  location: LatLng;
  etaMin: number;
  status: 'online' | 'offline';
};

export type TripStatus = 'active' | 'completed' | 'cancelled';

export type Trip = {
  id: string;
  routeId: string;
  fromStopId: string;
  toStopId: string;
  startedAt: string;
  endedAt?: string;
  fare: number;
  status: TripStatus;
  /** true when the trip is one leg of a multi-line journey */
  chainId?: string;
};

export type WalletTransactionKind = 'topup' | 'trip' | 'transfer' | 'daypass' | 'refund';

export type WalletTransaction = {
  id: string;
  kind: WalletTransactionKind;
  title: string;
  amount: number;
  createdAt: string;
};

export type ComplaintType = 'wrong_charge' | 'driver_behavior' | 'delay' | 'other';
export type ComplaintStatus = 'pending' | 'in_review' | 'resolved';

export type Complaint = {
  id: string;
  type: ComplaintType;
  tripId?: string;
  subject: string;
  details: string;
  status: ComplaintStatus;
  createdAt: string;
  resolution?: string;
};

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  kind: 'trip' | 'wallet' | 'complaint';
};

export const complaintTypeLabels: Record<ComplaintType, string> = {
  wrong_charge: 'خصم خاطئ',
  driver_behavior: 'سلوك السائق',
  delay: 'تأخير',
  other: 'أخرى',
};

export const complaintStatusLabels: Record<ComplaintStatus, string> = {
  pending: 'جديدة',
  in_review: 'قيد المراجعة',
  resolved: 'تمت المعالجة',
};
