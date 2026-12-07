export const FALLBACK_ROOM_IMAGE = '/room-fallback.svg';

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatDate = (dateInput) => {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

export const toDateInputValue = (date = new Date()) => {
  return new Date(date).toISOString().slice(0, 10);
};

export const addDaysToDateStr = (dateStr, days) => {
  const base = new Date(`${dateStr}T00:00:00.000Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
};

export const calculateNightsBetween = (checkInStr, checkOutStr) => {
  if (!checkInStr || !checkOutStr) return 0;
  const start = new Date(`${checkInStr}T00:00:00.000Z`);
  const end = new Date(`${checkOutStr}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
  return diff > 0 ? diff : 0;
};

export const formatDateTime = (dateInput) => {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const BOOKING_STATUS_META = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-amber-100 text-amber-800 border border-amber-200',
  },
  confirmed: {
    label: 'Confirmed',
    badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  },
  checked_in: {
    label: 'Checked In',
    badgeClass: 'bg-indigo-100 text-indigo-800 border border-indigo-200',
  },
  checked_out: {
    label: 'Checked Out',
    badgeClass: 'bg-purple-100 text-purple-800 border border-purple-200',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-rose-100 text-rose-800 border border-rose-200',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'bg-sky-100 text-sky-800 border border-sky-200',
  },
};

export const ROOM_CATEGORIES = [
  'Standard',
  'Deluxe',
  'Premium',
  'Executive',
  'Family',
  'Luxury',
  'Sea View',
  'Presidential',
];

export const COMMON_AMENITIES = [
  'High-Speed WiFi',
  'Air Conditioning',
  'Smart TV',
  'Mini Bar',
  'Room Service',
  'Bathtub',
  'Private Balcony',
  'Ocean View',
  'Spa Access',
  'Breakfast Included',
  'Work Desk',
];

export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};
