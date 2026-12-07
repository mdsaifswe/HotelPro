import { Link } from 'react-router-dom';
import { Check, Users } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import ImageWithFallback from '../common/ImageWithFallback';

const RoomCard = ({ room }) => {
  const primaryImage = room.images?.[0];

  return (
    <article className="card-surface group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
        <ImageWithFallback
          src={primaryImage}
          alt={room.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-navy-950/85 px-3 py-1 text-xs font-semibold text-gold-300 backdrop-blur-sm">
            {room.category || 'Suite'}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm ${
              room.isAvailable
                ? 'bg-emerald-500/90 text-white'
                : 'bg-slate-800/85 text-slate-200'
            }`}
          >
            {room.isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-navy-900">{room.title}</h3>
            <div className="text-right shrink-0">
              <span className="text-lg font-bold text-navy-900">{formatCurrency(room.price)}</span>
              <span className="block text-[11px] text-slate-500">per night</span>
            </div>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {room.description}
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-700">
            <Users className="h-4 w-4 text-gold-600" />
            <span>Up to {room.maxGuests} {room.maxGuests === 1 ? 'Guest' : 'Guests'}</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(room.amenities || []).slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700"
              >
                <Check className="h-3 w-3 text-gold-600" />
                {amenity}
              </span>
            ))}
            {(room.amenities || []).length > 3 && (
              <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
                +{room.amenities.length - 3} more
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <Link to={`/rooms/${room._id}`} className="btn-primary w-full">
            View Details &amp; Book
          </Link>
        </div>
      </div>
    </article>
  );
};

export default RoomCard;
