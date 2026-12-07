import { useEffect, useState } from 'react';
import {
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  DoorOpen,
  Users,
  XCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError, formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';
import toast from 'react-hot-toast';

const AdminOverviewTab = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const data = await adminService.getDashboardStats();
        if (active) {
          setStats(data.stats);
          setRecentBookings(data.recentBookings || []);
        }
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load dashboard statistics'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner message="Loading live analytics..." />;
  if (!stats) return null;

  const cards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      sub: 'Excludes cancelled bookings',
      icon: DollarSign,
      accent: 'bg-gold-50 text-gold-700',
    },
    {
      label: 'Total Rooms',
      value: stats.totalRooms,
      sub: `${stats.availableRooms} active & available`,
      icon: BedDouble,
      accent: 'bg-navy-50 text-navy-800',
    },
    {
      label: 'Registered Users',
      value: stats.totalUsers,
      sub: `${stats.activeUsers} active accounts`,
      icon: Users,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      sub: `${stats.completedBookings} completed stays`,
      icon: CalendarCheck,
      accent: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Confirmed Bookings',
      value: stats.confirmedBookings,
      sub: 'Ready for check-in',
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Checked-In Guests',
      value: stats.checkedInBookings ?? 0,
      sub: `${stats.occupancyRate ?? 0}% room occupancy`,
      icon: DoorOpen,
      accent: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Pending Bookings',
      value: stats.pendingBookings,
      sub: 'Awaiting confirmation',
      icon: Clock,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Cancelled Bookings',
      value: stats.cancelledBookings,
      sub: 'Locks safely released',
      icon: XCircle,
      accent: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-navy-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Bookings */}
      <div className="card-surface overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-lg font-semibold text-navy-900">
            Recent Reservations
          </h3>
        </div>
        {recentBookings.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No reservations recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-6 py-3">Guest</th>
                  <th className="px-6 py-3">Room</th>
                  <th className="px-6 py-3">Dates</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {recentBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-navy-900">{booking.user?.name || 'Guest'}</p>
                      <p className="text-xs text-slate-500">{booking.user?.email}</p>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{booking.room?.title || 'Room'}</td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      {formatDate(booking.checkIn)} &rarr; {formatDate(booking.checkOut)}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-navy-900">
                      {formatCurrency(booking.totalPrice)}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOverviewTab;
