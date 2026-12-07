import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck2, CheckCircle2, Info, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { roomService } from '../../services/roomService';
import { bookingService } from '../../services/bookingService';
import {
  addDaysToDateStr,
  calculateNightsBetween,
  extractApiError,
  formatCurrency,
  toDateInputValue,
} from '../../utils/formatters';

const BookingForm = ({ room, reservedRanges = [] }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const today = toDateInputValue();
  const [checkIn, setCheckIn] = useState(addDaysToDateStr(today, 1));
  const [checkOut, setCheckOut] = useState(addDaysToDateStr(today, 3));
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [availabilityState, setAvailabilityState] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const nights = useMemo(() => calculateNightsBetween(checkIn, checkOut), [checkIn, checkOut]);
  const estimatedTotal = useMemo(() => nights * Number(room.price || 0), [nights, room.price]);

  const handleDateChange = (field, value) => {
    setAvailabilityState(null);
    if (field === 'checkIn') {
      setCheckIn(value);
      if (value >= checkOut) {
        setCheckOut(addDaysToDateStr(value, 1));
      }
    } else {
      setCheckOut(value);
    }
  };

  const handleCheckAvailability = async () => {
    if (!checkIn || !checkOut || nights < 1) {
      toast.error('Please select a valid check-in and check-out date range.');
      return;
    }

    setChecking(true);
    try {
      const res = await roomService.checkAvailability({
        roomId: room._id,
        checkIn,
        checkOut,
        guests: numberOfGuests,
      });
      setAvailabilityState(res);
      if (res.available) {
        toast.success('Great news! This room is available for your dates.');
      } else {
        toast.error(res.reason || 'Room is not available for selected dates.');
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to verify availability'));
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to complete your reservation.');
      navigate('/login');
      return;
    }

    if (nights < 1) {
      toast.error('Check-out date must be after check-in date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.createBooking({
        roomId: room._id,
        checkIn,
        checkOut,
        numberOfGuests: Number(numberOfGuests),
        specialRequests,
      });
      toast.success('Reservation submitted successfully!');
      navigate(`/bookings/${res.booking._id}`, { state: { justBooked: true } });
    } catch (err) {
      const msg = extractApiError(err, 'Could not complete reservation');
      toast.error(msg);
      setAvailabilityState({ available: false, reason: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card-surface p-6">
      <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
        <div>
          <span className="text-2xl font-bold text-navy-900">{formatCurrency(room.price)}</span>
          <span className="text-sm text-slate-500"> / night</span>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            room.isAvailable
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-rose-100 text-rose-800'
          }`}
        >
          {room.isAvailable ? 'Accepting Bookings' : 'Currently Disabled'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="book-checkin" className="mb-1 block text-xs font-semibold text-slate-700">
              Check-In
            </label>
            <input
              id="book-checkin"
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => handleDateChange('checkIn', e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label htmlFor="book-checkout" className="mb-1 block text-xs font-semibold text-slate-700">
              Check-Out
            </label>
            <input
              id="book-checkout"
              type="date"
              min={addDaysToDateStr(checkIn || today, 1)}
              value={checkOut}
              onChange={(e) => handleDateChange('checkOut', e.target.value)}
              className="input-field"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="book-guests" className="mb-1 block text-xs font-semibold text-slate-700">
            Guests (Max {room.maxGuests})
          </label>
          <select
            id="book-guests"
            value={numberOfGuests}
            onChange={(e) => {
              setNumberOfGuests(Number(e.target.value));
              setAvailabilityState(null);
            }}
            className="input-field"
          >
            {Array.from({ length: room.maxGuests }, (_, i) => i + 1).map((num) => (
              <option key={num} value={num}>
                {num} {num === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="book-requests" className="mb-1 block text-xs font-semibold text-slate-700">
            Special Requests (Optional)
          </label>
          <textarea
            id="book-requests"
            rows={2}
            maxLength={500}
            placeholder="Early check-in, high floor, hypoallergenic pillows..."
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            className="input-field"
          />
        </div>

        {/* Live Price Summary */}
        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>
              {formatCurrency(room.price)} &times; {nights} {nights === 1 ? 'night' : 'nights'}
            </span>
            <span className="font-medium text-slate-900">{formatCurrency(estimatedTotal)}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-navy-900">
            <span>Total Estimate</span>
            <span>{formatCurrency(estimatedTotal)}</span>
          </div>
        </div>

        {/* Availability Feedback */}
        {availabilityState && (
          <div
            className={`flex items-start gap-2.5 rounded-xl p-3 text-xs font-medium ${
              availabilityState.available
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {availabilityState.available ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{availabilityState.reason}</span>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleCheckAvailability}
            disabled={checking || !room.isAvailable}
            className="btn-outline w-full"
          >
            {checking ? 'Checking Availability...' : 'Check Live Availability'}
          </button>

          {isAuthenticated ? (
            <button
              type="submit"
              disabled={submitting || !room.isAvailable || nights < 1}
              className="btn-gold w-full py-3"
            >
              <CalendarCheck2 className="h-4 w-4" />
              {submitting ? 'Confirming Reservation...' : 'Reserve Now'}
            </button>
          ) : (
            <Link to="/login" className="btn-primary w-full py-3 text-center">
              Sign In to Reserve
            </Link>
          )}
        </div>
      </form>

      {reservedRanges.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Info className="h-3.5 w-3.5 text-gold-600" />
            Upcoming Reserved Dates
          </p>
          <ul className="mt-2 space-y-1 text-xs text-slate-500">
            {reservedRanges.slice(0, 5).map((range, idx) => (
              <li key={`${range.checkIn}-${idx}`}>
                {range.checkIn} to {range.checkOut}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BookingForm;
