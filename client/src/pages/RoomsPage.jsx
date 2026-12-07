import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BedDouble, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomService } from '../services/roomService';
import { extractApiError } from '../utils/formatters';
import RoomCard from '../components/rooms/RoomCard';
import RoomFilters from '../components/rooms/RoomFilters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const RoomsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'all',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    guests: searchParams.get('guests') || '',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    amenities: searchParams.get('amenities') ? searchParams.get('amenities').split(',') : [],
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: filters.page,
        limit: 9,
        sort: filters.sort,
      };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.category && filters.category !== 'all') params.category = filters.category;
      if (filters.minPrice !== '') params.minPrice = filters.minPrice;
      if (filters.maxPrice !== '') params.maxPrice = filters.maxPrice;
      if (filters.guests !== '') params.guests = filters.guests;
      if (filters.amenities.length > 0) params.amenities = filters.amenities.join(',');
      if (filters.checkIn && filters.checkOut) {
        params.checkIn = filters.checkIn;
        params.checkOut = filters.checkOut;
      }

      const data = await roomService.getRooms(params);
      setRooms(data.rooms || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      const msg = extractApiError(err, 'Failed to load rooms');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (filters.search) nextParams.set('search', filters.search);
    if (filters.category !== 'all') nextParams.set('category', filters.category);
    if (filters.minPrice) nextParams.set('minPrice', filters.minPrice);
    if (filters.maxPrice) nextParams.set('maxPrice', filters.maxPrice);
    if (filters.guests) nextParams.set('guests', filters.guests);
    if (filters.checkIn) nextParams.set('checkIn', filters.checkIn);
    if (filters.checkOut) nextParams.set('checkOut', filters.checkOut);
    if (filters.amenities.length > 0) nextParams.set('amenities', filters.amenities.join(','));
    if (filters.sort !== 'newest') nextParams.set('sort', filters.sort);
    if (filters.page > 1) nextParams.set('page', String(filters.page));
    setSearchParams(nextParams, { replace: true });
  }, [filters, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRooms();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchRooms]);

  const handleReset = () => {
    setFilters({
      search: '',
      category: 'all',
      minPrice: '',
      maxPrice: '',
      guests: '',
      checkIn: '',
      checkOut: '',
      amenities: [],
      sort: 'newest',
      page: 1,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Accommodations
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
          Explore Rooms &amp; Suites
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Filter by stay dates, guest capacity, price range, or curated amenities.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 xl:col-span-3">
          <RoomFilters filters={filters} onChange={setFilters} onReset={handleReset} />
        </div>

        <div className="lg:col-span-8 xl:col-span-9">
          <div className="mb-5 flex items-center justify-between text-sm text-slate-600">
            <span>
              Showing <strong className="text-navy-900">{rooms.length}</strong> of{' '}
              <strong className="text-navy-900">{pagination.total}</strong> rooms
            </span>
          </div>

          {loading ? (
            <LoadingSpinner message="Searching matching rooms..." />
          ) : error ? (
            <EmptyState
              icon={BedDouble}
              title="Unable to Load Rooms"
              description={error}
              action={
                <button type="button" onClick={fetchRooms} className="btn-primary">
                  Try Again
                </button>
              }
            />
          ) : rooms.length === 0 ? (
            <EmptyState
              icon={BedDouble}
              title="No Rooms Found"
              description="No rooms match your selected filters or dates. Try adjusting your search criteria."
              action={
                <button type="button" onClick={handleReset} className="btn-primary">
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {rooms.map((room) => (
                  <RoomCard key={room._id} room={room} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                    className="btn-outline px-3 py-2"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <span className="text-sm font-medium text-slate-700">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                    className="btn-outline px-3 py-2"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomsPage;
