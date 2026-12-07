import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { roomService } from '../services/roomService';
import { extractApiError } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ImageWithFallback from '../components/common/ImageWithFallback';
import BookingForm from '../components/booking/BookingForm';

const RoomDetailsPage = () => {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [reservedRanges, setReservedRanges] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadRoom = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await roomService.getRoomById(id);
        if (active) {
          setRoom(data.room);
          setReservedRanges(data.reservedRanges || []);
          setActiveImageIdx(0);
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Room not found'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadRoom();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen message="Loading room details..." />;

  if (error || !room) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Room Not Found"
          description={error || 'The room you requested could not be located.'}
          action={
            <Link to="/rooms" className="btn-primary">
              Back to Rooms
            </Link>
          }
        />
      </div>
    );
  }

  const images = room.images?.length ? room.images : ['/room-fallback.svg'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/rooms"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Rooms
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left: Gallery & Info */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <ImageWithFallback
                key={images[activeImageIdx]}
                src={images[activeImageIdx]}
                alt={room.title}
                className="h-full w-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto bg-white p-3">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === activeImageIdx ? 'border-gold-500' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback
                      src={img}
                      alt={`${room.title} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-gold-300">
                {room.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Users className="h-4 w-4 text-gold-600" />
                Max {room.maxGuests} {room.maxGuests === 1 ? 'Guest' : 'Guests'}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              {room.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{room.description}</p>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <h2 className="font-display text-xl font-semibold text-navy-900">
                Suite Amenities &amp; Highlights
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {(room.amenities || []).map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-600" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-navy-100 bg-navy-50/60 p-4 text-xs text-navy-900">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
              <p>
                <strong>Guaranteed Date Lock:</strong> Reservations are protected by transactional
                per-night room locks, ensuring zero double-bookings and instant cancellation
                release.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Booking Card */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-24">
            <BookingForm room={room} reservedRanges={reservedRanges} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetailsPage;
