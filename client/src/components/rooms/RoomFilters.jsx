import { RotateCcw, Search } from 'lucide-react';
import { COMMON_AMENITIES, ROOM_CATEGORIES, toDateInputValue } from '../../utils/formatters';

const RoomFilters = ({ filters, onChange, onReset }) => {
  const today = toDateInputValue();

  const toggleAmenity = (amenity) => {
    const current = filters.amenities || [];
    const exists = current.includes(amenity);
    const next = exists ? current.filter((a) => a !== amenity) : [...current, amenity];
    onChange({ ...filters, amenities: next, page: 1 });
  };

  return (
    <aside className="card-surface p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="font-display text-lg font-semibold text-navy-900">Filter Rooms</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {/* Search */}
        <div>
          <label htmlFor="filter-search" className="mb-1 block text-xs font-semibold text-slate-700">
            Search Title or Description
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-search"
              type="text"
              placeholder="e.g. Executive, Ocean..."
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value, page: 1 })}
              className="input-field pl-9"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label htmlFor="filter-category" className="mb-1 block text-xs font-semibold text-slate-700">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="all">All Categories</option>
            {ROOM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="filter-checkin" className="mb-1 block text-xs font-semibold text-slate-700">
              Check-In
            </label>
            <input
              id="filter-checkin"
              type="date"
              min={today}
              value={filters.checkIn}
              onChange={(e) => onChange({ ...filters, checkIn: e.target.value, page: 1 })}
              className="input-field px-2.5 text-xs"
            />
          </div>
          <div>
            <label htmlFor="filter-checkout" className="mb-1 block text-xs font-semibold text-slate-700">
              Check-Out
            </label>
            <input
              id="filter-checkout"
              type="date"
              min={filters.checkIn || today}
              value={filters.checkOut}
              onChange={(e) => onChange({ ...filters, checkOut: e.target.value, page: 1 })}
              className="input-field px-2.5 text-xs"
            />
          </div>
        </div>

        {/* Price range */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="filter-minprice" className="mb-1 block text-xs font-semibold text-slate-700">
              Min Price ($)
            </label>
            <input
              id="filter-minprice"
              type="number"
              min="0"
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => onChange({ ...filters, minPrice: e.target.value, page: 1 })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="filter-maxprice" className="mb-1 block text-xs font-semibold text-slate-700">
              Max Price ($)
            </label>
            <input
              id="filter-maxprice"
              type="number"
              min="0"
              placeholder="1000"
              value={filters.maxPrice}
              onChange={(e) => onChange({ ...filters, maxPrice: e.target.value, page: 1 })}
              className="input-field"
            />
          </div>
        </div>

        {/* Guest capacity & sort */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="filter-guests" className="mb-1 block text-xs font-semibold text-slate-700">
              Min Guests
            </label>
            <select
              id="filter-guests"
              value={filters.guests}
              onChange={(e) => onChange({ ...filters, guests: e.target.value, page: 1 })}
              className="input-field"
            >
              <option value="">Any</option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}+ Guests
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-sort" className="mb-1 block text-xs font-semibold text-slate-700">
              Sort By
            </label>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(e) => onChange({ ...filters, sort: e.target.value, page: 1 })}
              className="input-field"
            >
              <option value="newest">Featured / Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="guests_desc">Capacity: Largest</option>
            </select>
          </div>
        </div>

        {/* Amenities */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-slate-700">Amenities</span>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_AMENITIES.map((amenity) => {
              const selected = (filters.amenities || []).includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    selected
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-navy-300'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default RoomFilters;
