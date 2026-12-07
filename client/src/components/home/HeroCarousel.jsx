import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, Search, Users } from 'lucide-react';
import { addDaysToDateStr, toDateInputValue } from '../../utils/formatters';
import ImageWithFallback from '../common/ImageWithFallback';

const SLIDES = [
  {
    image:
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1800&q=80',
    eyebrow: 'Luxury Waterfront Sanctuary',
    title: 'Timeless Elegance, Effortless Stays',
    subtitle:
      'Discover curated suites, panoramic ocean terraces, and bespoke hospitality crafted around every moment of your journey.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=80',
    eyebrow: 'Real-Time Instant Reservations',
    title: 'Suites Designed for Rest & Inspiration',
    subtitle:
      'Verified live room availability, transparent nightly rates, and instant booking confirmation with zero hidden fees.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1800&q=80',
    eyebrow: 'Executive & Family Residences',
    title: 'Your Private Haven in the City',
    subtitle:
      'From peaceful executive workspaces to expansive penthouse terraces, experience five-star comfort tailored to you.',
  },
];

const HeroCarousel = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const today = toDateInputValue();
  const [checkIn, setCheckIn] = useState(addDaysToDateStr(today, 1));
  const [checkOut, setCheckOut] = useState(addDaysToDateStr(today, 3));
  const [guests, setGuests] = useState(2);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', String(guests));
    navigate(`/rooms?${params.toString()}`);
  };

  const slide = SLIDES[activeSlide];

  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div className="relative h-[560px] sm:h-[620px]">
        <ImageWithFallback
          key={slide.image}
          src={slide.image}
          alt={slide.title}
          className="h-full w-full object-cover opacity-55 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/30" />

        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-4 pb-24 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-gold-400/40 bg-gold-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-300">
              {slide.eyebrow}
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              {slide.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
              {slide.subtitle}
            </p>
          </div>
        </div>

        {/* Carousel Arrows & Dots */}
        <button
          type="button"
          onClick={() => setActiveSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/20 bg-navy-950/60 p-2.5 text-white backdrop-blur-sm transition hover:bg-navy-900 sm:block"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveSlide((prev) => (prev + 1) % SLIDES.length)}
          aria-label="Next slide"
          className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/20 bg-navy-950/60 p-2.5 text-white backdrop-blur-sm transition hover:bg-navy-900 sm:block"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-28 left-1/2 flex -translate-x-1/2 gap-2 sm:bottom-32">
          {SLIDES.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeSlide ? 'w-8 bg-gold-400' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Quick Availability Bar */}
      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 pb-10 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSearch}
          className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl sm:grid-cols-2 lg:grid-cols-4 lg:items-end lg:p-6"
        >
          <div>
            <label htmlFor="hero-checkin" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-gold-600" />
              Check-In Date
            </label>
            <input
              id="hero-checkin"
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => {
                const nextIn = e.target.value;
                setCheckIn(nextIn);
                if (nextIn >= checkOut) {
                  setCheckOut(addDaysToDateStr(nextIn, 1));
                }
              }}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="hero-checkout" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-gold-600" />
              Check-Out Date
            </label>
            <input
              id="hero-checkout"
              type="date"
              min={addDaysToDateStr(checkIn || today, 1)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="hero-guests" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Users className="h-3.5 w-3.5 text-gold-600" />
              Guests
            </label>
            <select
              id="hero-guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="input-field"
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-gold h-[42px] w-full">
            <Search className="h-4 w-4" />
            Search Availability
          </button>
        </form>
      </div>
    </section>
  );
};

export default HeroCarousel;
