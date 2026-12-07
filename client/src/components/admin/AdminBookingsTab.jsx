import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService } from '../../services/bookingService';
import { adminService } from '../../services/adminService';
import { extractApiError, formatCurrency, formatDate, formatDateTime, BOOKING_STATUS_META } from '../../utils/formatters';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';
import ConfirmModal from '../common/ConfirmModal';

const STATUS_TRANSITIONS = {
  pending: ['pending', 'confirmed', 'cancelled'],
  confirmed: ['confirmed', 'checked_in', 'cancelled'],
  checked_in: ['checked_in', 'checked_out'],
  checked_out: ['checked_out', 'completed'],
  cancelled: ['cancelled', 'pending', 'confirmed'],
  completed: ['completed'],
};

const QUICK_NEXT_ACTION = {
  pending: { status: 'confirmed', label: 'Confirm', btnClass: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
  confirmed: { status: 'checked_in', label: 'Check In', btnClass: 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100' },
  checked_in: { status: 'checked_out', label: 'Check Out', btnClass: 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100' },
  checked_out: { status: 'completed', label: 'Complete', btnClass: 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100' },
};

const AdminBookingsTab = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingService.getAllBookings({
        search: search.trim() || undefined,
        status: statusFilter,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        limit: 50,
      });
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load bookings'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, fromDate, toDate]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleStatusChange = async (bookingId, nextStatus) => {
    try {
      const res = await adminService.updateBookingStatus(bookingId, nextStatus);
      toast.success(res.message || 'Status updated');
      await loadBookings();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update booking status'));
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setProcessing(true);
    try {
      await bookingService.cancelBooking(cancelTarget._id);
      toast.success('Reservation cancelled and locks released');
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to cancel reservation'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="card-surface grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search guest, email, room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
          aria-label="Filter by booking status"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="checked_in">Checked In</option>
          <option value="checked_out">Checked Out</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="input-field"
          aria-label="Filter from check-in date"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="input-field"
          aria-label="Filter to check-out date"
        />
      </div>

      {loading ? (
        <LoadingSpinner message="Loading reservations..." />
      ) : bookings.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          No bookings match the current search or filter criteria.
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3">Guest</th>
                  <th className="px-5 py-3">Room</th>
                  <th className="px-5 py-3">Stay</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {bookings.map((booking) => {
                  const options = STATUS_TRANSITIONS[booking.status] || [booking.status];
                  return (
                    <tr key={booking._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-navy-900">{booking.user?.name || 'Guest'}</p>
                        <p className="text-xs text-slate-500">{booking.user?.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {booking.room?.title || 'Room'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {formatDate(booking.checkIn)} &rarr; {formatDate(booking.checkOut)}
                        <span className="block text-slate-400">
                          {booking.numberOfNights} night(s), {booking.numberOfGuests} guest(s)
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-navy-900">
                        {formatCurrency(booking.totalPrice)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {QUICK_NEXT_ACTION[booking.status] && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(
                                  booking._id,
                                  QUICK_NEXT_ACTION[booking.status].status
                                )
                              }
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                                QUICK_NEXT_ACTION[booking.status].btnClass
                              }`}
                            >
                              {QUICK_NEXT_ACTION[booking.status].label}
                            </button>
                          )}
                          <select
                            aria-label={`Change status for booking ${booking._id}`}
                            value={booking.status}
                            disabled={options.length <= 1}
                            onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:bg-slate-100"
                          >
                            {options.map((st) => (
                              <option key={st} value={st}>
                                {BOOKING_STATUS_META[st]?.label || st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(booking)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            title="View booking details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {(booking.status === 'pending' || booking.status === 'confirmed') && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(booking)}
                              className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-semibold text-navy-900">
                Reservation Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking ID</span>
                <span className="font-mono text-xs text-slate-800">{selectedBooking._id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Guest</span>
                <span className="font-medium text-navy-900">
                  {selectedBooking.user?.name} ({selectedBooking.user?.email})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Room</span>
                <span className="font-medium text-navy-900">{selectedBooking.room?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Check-In / Out</span>
                <span>
                  {formatDate(selectedBooking.checkIn)} &rarr; {formatDate(selectedBooking.checkOut)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nights / Guests</span>
                <span>
                  {selectedBooking.numberOfNights} nights, {selectedBooking.numberOfGuests} guests
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Price</span>
                <span className="font-bold text-navy-900">
                  {formatCurrency(selectedBooking.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <StatusBadge status={selectedBooking.status} />
              </div>
              {selectedBooking.checkedInAt && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Checked In At</span>
                  <span className="text-slate-800">{formatDateTime(selectedBooking.checkedInAt)}</span>
                </div>
              )}
              {selectedBooking.checkedOutAt && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Checked Out At</span>
                  <span className="text-slate-800">{formatDateTime(selectedBooking.checkedOutAt)}</span>
                </div>
              )}
              {selectedBooking.specialRequests && (
                <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                  <strong className="block text-slate-900">Special Requests:</strong>
                  {selectedBooking.specialRequests}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Guest Reservation"
        message={`Cancel reservation for ${cancelTarget?.user?.name} in ${cancelTarget?.room?.title}? Reserved room nights will be released immediately.`}
        confirmLabel="Cancel Reservation"
        loading={processing}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default AdminBookingsTab;
