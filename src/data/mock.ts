import type {
  AppNotification,
  Bus,
  Complaint,
  LatLng,
  Stop,
  TransitRoute,
  Trip,
  WalletTransaction,
} from './types';

/** Currency used across the app (Syrian pound). */
export const CURRENCY = 'ل.س';

/** Homs city centre — used until the user grants location access. */
export const HOMS_CENTER: LatLng = { latitude: 34.7322, longitude: 36.7164 };

/** 2000 → "2,000" */
export function formatNumber(value: number): string {
  const rounded = Math.round(value);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 2000 → "2,000 ل.س" */
export function formatMoney(value: number): string {
  return `${formatNumber(value)} ${CURRENCY}`;
}

export const currentUser = {
  id: 'u1',
  name: 'سامر',
  phone: '0930 000 000',
};

export const walletBalance = 12000;

/** Flat price of a one-day unlimited pass. */
export const DAY_PASS_PRICE = 10000;

export const stops: Stop[] = [
  {
    id: 's_uni',
    name: 'جامعة البعث',
    area: 'الجامعة',
    location: { latitude: 34.7358, longitude: 36.756 },
    distanceM: 950,
    etaMin: 6,
    routeIds: ['r12', 'r7', 'r34'],
  },
  {
    id: 's_clock',
    name: 'ساحة الساعة',
    area: 'المركز',
    location: { latitude: 34.7315, longitude: 36.7168 },
    distanceM: 400,
    etaMin: 3,
    routeIds: ['r12', 'r3', 'r7', 'r9', 'r22'],
  },
  {
    id: 's_garages',
    name: 'الكراجات',
    area: 'جنوب المدينة',
    location: { latitude: 34.7205, longitude: 36.7045 },
    distanceM: 1200,
    etaMin: 9,
    routeIds: ['r3', 'r22'],
  },
  {
    id: 's_babtadmor',
    name: 'باب تدمر',
    area: 'شرق المدينة',
    location: { latitude: 34.733, longitude: 36.729 },
    distanceM: 800,
    etaMin: 6,
    routeIds: ['r12', 'r3', 'r9'],
  },
  {
    id: 's_waer',
    name: 'الوعر',
    area: 'غرب المدينة',
    location: { latitude: 34.7445, longitude: 36.6815 },
    distanceM: 3400,
    etaMin: 14,
    routeIds: ['r7'],
  },
  {
    id: 's_deir',
    name: 'دير بعلبة',
    area: 'شمال المدينة',
    location: { latitude: 34.761, longitude: 36.748 },
    distanceM: 4200,
    etaMin: 18,
    routeIds: ['r34'],
  },
  {
    id: 's_khalidiya',
    name: 'الخالدية',
    area: 'شمال غرب',
    location: { latitude: 34.7415, longitude: 36.699 },
    distanceM: 1900,
    etaMin: 11,
    routeIds: ['r9'],
  },
  {
    id: 's_akra',
    name: 'عكرمة',
    area: 'غرب المدينة',
    location: { latitude: 34.7385, longitude: 36.692 },
    distanceM: 2200,
    etaMin: 12,
    routeIds: ['r22'],
  },
  {
    id: 's_inshaat',
    name: 'الإنشاءات',
    area: 'شرق المدينة',
    location: { latitude: 34.734, longitude: 36.7395 },
    distanceM: 1600,
    etaMin: 8,
    routeIds: ['r12', 'r34'],
  },
];

export const routes: TransitRoute[] = [
  {
    id: 'r12',
    number: '12',
    name: 'جامعة البعث — ساحة الساعة',
    from: 'جامعة البعث',
    to: 'ساحة الساعة',
    stopIds: ['s_uni', 's_inshaat', 's_babtadmor', 's_clock'],
    durationMin: 26,
    fare: 2000,
    seatsTaken: 12,
    capacity: 45,
    polyline: [
      { latitude: 34.7358, longitude: 36.756 },
      { latitude: 34.7368, longitude: 36.747 },
      { latitude: 34.734, longitude: 36.7395 },
      { latitude: 34.7325, longitude: 36.734 },
      { latitude: 34.733, longitude: 36.729 },
      { latitude: 34.7308, longitude: 36.722 },
      { latitude: 34.7315, longitude: 36.7168 },
    ],
  },
  {
    id: 'r3',
    number: '3',
    name: 'الكراجات — باب تدمر',
    from: 'الكراجات',
    to: 'باب تدمر',
    stopIds: ['s_garages', 's_clock', 's_babtadmor'],
    durationMin: 18,
    fare: 2000,
    seatsTaken: 30,
    capacity: 40,
    polyline: [
      { latitude: 34.7205, longitude: 36.7045 },
      { latitude: 34.7262, longitude: 36.709 },
      { latitude: 34.7315, longitude: 36.7168 },
      { latitude: 34.7302, longitude: 36.7222 },
      { latitude: 34.733, longitude: 36.729 },
    ],
  },
  {
    id: 'r7',
    number: '7',
    name: 'الوعر — ساحة الساعة',
    from: 'الوعر',
    to: 'ساحة الساعة',
    stopIds: ['s_waer', 's_clock'],
    durationMin: 24,
    fare: 2000,
    seatsTaken: 8,
    capacity: 45,
    polyline: [
      { latitude: 34.7445, longitude: 36.6815 },
      { latitude: 34.7402, longitude: 36.6905 },
      { latitude: 34.737, longitude: 36.6998 },
      { latitude: 34.7348, longitude: 36.7085 },
      { latitude: 34.7315, longitude: 36.7168 },
    ],
  },
  {
    id: 'r34',
    number: '34',
    name: 'دير بعلبة — جامعة البعث',
    from: 'دير بعلبة',
    to: 'جامعة البعث',
    stopIds: ['s_deir', 's_inshaat', 's_uni'],
    durationMin: 30,
    fare: 2000,
    seatsTaken: 41,
    capacity: 45,
    polyline: [
      { latitude: 34.761, longitude: 36.748 },
      { latitude: 34.7495, longitude: 36.7462 },
      { latitude: 34.742, longitude: 36.7435 },
      { latitude: 34.734, longitude: 36.7395 },
      { latitude: 34.7368, longitude: 36.747 },
      { latitude: 34.7358, longitude: 36.756 },
    ],
  },
  {
    id: 'r9',
    number: '9',
    name: 'الخالدية — باب تدمر',
    from: 'الخالدية',
    to: 'باب تدمر',
    stopIds: ['s_khalidiya', 's_clock', 's_babtadmor'],
    durationMin: 22,
    fare: 2000,
    seatsTaken: 19,
    capacity: 40,
    polyline: [
      { latitude: 34.7415, longitude: 36.699 },
      { latitude: 34.7372, longitude: 36.7062 },
      { latitude: 34.7341, longitude: 36.7115 },
      { latitude: 34.7315, longitude: 36.7168 },
      { latitude: 34.7302, longitude: 36.7222 },
      { latitude: 34.733, longitude: 36.729 },
    ],
  },
  {
    id: 'r22',
    number: '22',
    name: 'عكرمة — الكراجات',
    from: 'عكرمة',
    to: 'الكراجات',
    stopIds: ['s_akra', 's_clock', 's_garages'],
    durationMin: 20,
    fare: 2000,
    seatsTaken: 24,
    capacity: 40,
    polyline: [
      { latitude: 34.7385, longitude: 36.692 },
      { latitude: 34.7362, longitude: 36.6998 },
      { latitude: 34.7338, longitude: 36.708 },
      { latitude: 34.7315, longitude: 36.7168 },
      { latitude: 34.7262, longitude: 36.709 },
      { latitude: 34.7205, longitude: 36.7045 },
    ],
  },
];

export const buses: Bus[] = [
  {
    id: 'b1',
    routeId: 'r12',
    plate: '12-34567',
    location: { latitude: 34.733, longitude: 36.729 },
    etaMin: 3,
    status: 'online',
  },
  {
    id: 'b2',
    routeId: 'r34',
    plate: '34-23716',
    location: { latitude: 34.734, longitude: 36.7395 },
    etaMin: 5,
    status: 'online',
  },
  {
    id: 'b3',
    routeId: 'r3',
    plate: '03-56103',
    location: { latitude: 34.7315, longitude: 36.7168 },
    etaMin: 8,
    status: 'online',
  },
  {
    id: 'b4',
    routeId: 'r7',
    plate: '07-18422',
    location: { latitude: 34.7402, longitude: 36.6905 },
    etaMin: 6,
    status: 'online',
  },
];

export const trips: Trip[] = [
  {
    id: 't1',
    routeId: 'r12',
    fromStopId: 's_uni',
    toStopId: 's_inshaat',
    startedAt: '2026-12-08T08:12:00+03:00',
    endedAt: '2026-12-08T08:31:00+03:00',
    fare: 2000,
    status: 'completed',
  },
  {
    id: 't2',
    routeId: 'r3',
    fromStopId: 's_clock',
    toStopId: 's_babtadmor',
    startedAt: '2026-12-08T08:33:00+03:00',
    endedAt: '2026-12-08T08:41:00+03:00',
    fare: 2000,
    status: 'completed',
    chainId: 'chain-0808',
  },
  {
    id: 't3',
    routeId: 'r7',
    fromStopId: 's_waer',
    toStopId: 's_clock',
    startedAt: '2026-12-09T17:02:00+03:00',
    endedAt: '2026-12-09T17:34:00+03:00',
    fare: 2000,
    status: 'completed',
  },
  {
    id: 't4',
    routeId: 'r34',
    fromStopId: 's_inshaat',
    toStopId: 's_uni',
    startedAt: '2026-12-10T07:48:00+03:00',
    endedAt: '2026-12-10T08:05:00+03:00',
    fare: 2000,
    status: 'completed',
  },
];

export const walletTransactions: WalletTransaction[] = [
  {
    id: 'w1',
    kind: 'trip',
    title: 'رحلة الخط 34 — جامعة البعث',
    amount: -2000,
    createdAt: '2026-12-10T08:05:00+03:00',
  },
  {
    id: 'w2',
    kind: 'topup',
    title: 'شحن المحفظة',
    amount: 10000,
    createdAt: '2026-12-09T20:10:00+03:00',
  },
  {
    id: 'w3',
    kind: 'daypass',
    title: 'تذكرة يومية',
    amount: -10000,
    createdAt: '2026-12-09T07:30:00+03:00',
  },
  {
    id: 'w4',
    kind: 'trip',
    title: 'رحلة الخط 3 — باب تدمر',
    amount: -2000,
    createdAt: '2026-12-08T08:41:00+03:00',
  },
  {
    id: 'w5',
    kind: 'refund',
    title: 'إرجاع مبلغ — شكوى خصم',
    amount: 2000,
    createdAt: '2026-12-07T18:22:00+03:00',
  },
];

export const complaints: Complaint[] = [
  {
    id: 'c1',
    type: 'wrong_charge',
    tripId: 't4',
    subject: 'خصم مكرر على رحلة الخط 34',
    details: 'انخصم المبلغ مرتين على نفس الرحلة، الساعة 8:05 صباحاً.',
    status: 'resolved',
    createdAt: '2026-12-10T09:10:00+03:00',
    resolution: 'تم التحقق من العملية، وإرجاع 2,000 ل.س إلى المحفظة.',
  },
  {
    id: 'c2',
    type: 'delay',
    tripId: 't3',
    subject: 'تأخير الخط 7',
    details: 'انتظرت أكثر من 20 دقيقة على محطة الوعر.',
    status: 'in_review',
    createdAt: '2026-12-09T18:00:00+03:00',
  },
];

export const notifications: AppNotification[] = [
  {
    id: 'n1',
    title: 'الباص قرّب من محطتك',
    body: 'الخط 12 على بُعد 3 دقائق من ساحة الساعة.',
    createdAt: '2026-12-10T07:55:00+03:00',
    read: false,
    kind: 'trip',
  },
  {
    id: 'n2',
    title: 'تمت معالجة شكوتك',
    body: 'تم إرجاع 2,000 ل.س إلى محفظتك.',
    createdAt: '2026-12-10T10:30:00+03:00',
    read: true,
    kind: 'complaint',
  },
];

export function getStop(id: string): Stop | undefined {
  return stops.find((stop) => stop.id === id);
}

export function getRoute(id: string): TransitRoute | undefined {
  return routes.find((route) => route.id === id);
}

export function distanceKm(a: LatLng, b: LatLng): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
