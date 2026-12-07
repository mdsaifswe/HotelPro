import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService } from '../services/bookingService';
import { extractApiError, formatCurrency, formatDate, formatDateTime } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import ImageWithFallback from '../components/common/ImageWithFallback';
import ConfirmModal from '../components/common/ConfirmModal';

const BookingDetailsPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const justBooked = Boolean(location.state?.justBooked);

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.getBookingById(id);
      setBooking(data.booking);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load booking details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await bookingService.cancelBooking(id);
      setBooking(res.booking);
      setConfirmOpen(false);
      toast.success('Reservation cancelled');
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to cancel reservation'));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen message="Loading reservation details..." />;

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Reservation Unavailable"
          description={error || 'This reservation could not be found.'}
          action={
            <Link to="/my-bookings" className="btn-primary">
              Back to My Bookings
            </Link>
          }
        />
      </div>
    );
  }

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/my-bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Reservations
      </Link>

      {justBooked && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <h2 className="font-semibold">Reservation Received &amp; Dates Locked!</h2>
            <p className="mt-1 text-sm text-emerald-800">
              Your selected room nights are exclusively reserved under booking reference{' '}
              <span className="font-mono font-semibold">{booking._id}</span>.
            </p>
          </div>
        </div>
      )}

      <div className="card-surface mt-6 overflow-hidden">
        <div className="flex flex-col gap-6 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Reservation Reference: <span className="font-mono">{booking._id}</span>
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-navy-900">
              {booking.room?.title || 'HotelPro Suite'}
            </h1>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-12">
          <div className="md:col-span-5">
            <ImageWithFallback
              src={booking.room?.images?.[0]}
              alt={booking.room?.title || 'Room'}
              className="aspect-[4/3] w-full rounded-xl object-cover bg-slate-200"
            />
            {booking.room?._id && (
              <Link
                to={`/rooms/${booking.room._id}`}
                className="mt-3 inline-block text-xs font-semibold text-navy-800 hover:text-gold-600"
              >
                View Room Listing &rarr;
              </Link>
            )}
          </div>

          <div className="space-y-4 text-sm md:col-span-7">
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Check-In</p>
                <p className="mt-1 font-semibold text-navy-900">{formatDate(booking.checkIn)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Check-Out</p>
                <p className="mt-1 font-semibold text-navy-900">{formatDate(booking.checkOut)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Duration</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {booking.numberOfNights} {booking.numberOfNights === 1 ? 'Night' : 'Nights'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Guests</p>
                <p className="mt-1 font-semibold text-navy-900">{booking.numberOfGuests}</p>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <div className="flex justify-between text-slate-600">
                <span>Nightly Rate</span>
                <span>{formatCurrency(booking.pricePerNight)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-navy-900">
                <span>Total Reservation Price</span>
                <span>{formatCurrency(booking.totalPrice)}</span>
              </div>
            </div>

            {booking.specialRequests && (
              <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700">
                <strong className="block text-slate-900">Special Requests</strong>
                {booking.specialRequests}
              </div>
            )}

            {(booking.checkedInAt || booking.checkedOutAt) && (
              <div className="grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 sm:grid-cols-2">
                {booking.checkedInAt && (
                  <div>
                    <span className="font-semibold text-slate-500">Checked In:</span>{' '}
                    <span className="text-navy-900">{formatDateTime(booking.checkedInAt)}</span>
                  </div>
                )}
                {booking.checkedOutAt && (
                  <div>
                    <span className="font-semibold text-slate-500">Checked Out:</span>{' '}
                    <span className="text-navy-900">{formatDateTime(booking.checkedOutAt)}</span>
                  </div>
                )}
              </div>
            )}

            {canCancel && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Cancel This Reservation
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Cancel Reservation"
        message="Are you sure you want to cancel this reservation? The room nights will be released immediately."
        confirmLabel="Confirm Cancellation"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default BookingDetailsPage;
