import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService } from '../services/bookingService';
import { extractApiError, formatCurrency, formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import ImageWithFallback from '../components/common/ImageWithFallback';
import ConfirmModal from '../components/common/ConfirmModal';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingService.getMyBookings({
        status: statusFilter || undefined,
      });
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load your bookings'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingService.cancelBooking(cancelTarget._id);
      toast.success('Reservation cancelled successfully');
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not cancel reservation'));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            Guest Portal
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-navy-900">My Reservations</h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
            aria-label="Filter bookings by status"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked_in">Checked In</option>
            <option value="checked_out">Checked Out</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Link to="/rooms" className="btn-primary">
            Book New Stay
          </Link>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner message="Loading your reservation history..." />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No Reservations Found"
            description="You have not made any reservations matching this filter yet."
            action={
              <Link to="/rooms" className="btn-primary">
                Browse Available Rooms
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
              return (
                <div
                  key={booking._id}
                  className="card-surface flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <ImageWithFallback
                      src={booking.room?.images?.[0]}
                      alt={booking.room?.title || 'Room'}
                      className="h-20 w-28 shrink-0 rounded-xl object-cover bg-slate-200"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-lg font-semibold text-navy-900">
                          {booking.room?.title || 'Suite'}
                        </h2>
                        <StatusBadge status={booking.status} />
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {formatDate(booking.checkIn)} &rarr; {formatDate(booking.checkOut)} (
                        {booking.numberOfNights} {booking.numberOfNights === 1 ? 'night' : 'nights'})
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Guests: {booking.numberOfGuests} &bull; Total:{' '}
                        <strong className="text-navy-900">{formatCurrency(booking.totalPrice)}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
                    <Link to={`/bookings/${booking._id}`} className="btn-outline py-2">
                      <ExternalLink className="h-4 w-4" />
                      Details
                    </Link>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Reservation"
        message={`Are you sure you want to cancel your reservation for "${cancelTarget?.room?.title}" (${formatDate(cancelTarget?.checkIn)} to ${formatDate(cancelTarget?.checkOut)})?`}
        confirmLabel="Yes, Cancel Reservation"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default MyBookingsPage;
