import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { roomService } from '../../services/roomService';
import RoomCard from '../rooms/RoomCard';
import LoadingSpinner from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';

const FeaturedRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadFeatured = async () => {
      try {
        const data = await roomService.getRooms({ available: 'true', limit: 6 });
        if (active) {
          const all = data.rooms || [];
          const featured = all.filter((r) => r.featured);
          setRooms(featured.length >= 3 ? featured.slice(0, 3) : all.slice(0, 3));
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || 'Unable to load featured rooms right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-slate-100/80 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              Handpicked Stays
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Featured Rooms &amp; Suites
            </h2>
          </div>
          <Link to="/rooms" className="btn-outline">
            View All Rooms <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingSpinner message="Loading featured accommodations..." />
          ) : error ? (
            <EmptyState
              title="Featured Rooms Unavailable"
              description={error}
              action={
                <Link to="/rooms" className="btn-primary">
                  Open Room Directory
                </Link>
              }
            />
          ) : rooms.length === 0 ? (
            <EmptyState
              title="No Rooms Published Yet"
              description="Seed the database or add rooms from the Admin Dashboard to showcase them here."
            />
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room._id} room={room} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeaturedRooms;
