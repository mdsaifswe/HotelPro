import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, Crown, Sparkles, Waves } from 'lucide-react';

const CATEGORIES = [
  {
    name: 'Standard & Deluxe',
    category: 'Deluxe',
    description: 'Refined comfort with designer bedding, rain showers, and curated workspaces.',
    icon: BedDouble,
    startingAt: '$120 / night',
  },
  {
    name: 'Executive Suites',
    category: 'Executive',
    description: 'Separate living lounges, Nespresso bars, and priority executive privileges.',
    icon: Sparkles,
    startingAt: '$310 / night',
  },
  {
    name: 'Sea View Retreats',
    category: 'Sea View',
    description: 'Private furnished terraces overlooking tranquil turquoise horizons.',
    icon: Waves,
    startingAt: '$280 / night',
  },
  {
    name: 'Presidential & Luxury',
    category: 'Presidential',
    description: 'Expansive penthouse residences with jacuzzi spas and dedicated butler care.',
    icon: Crown,
    startingAt: '$450 / night',
  },
];

const CategoryShowcase = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            Accommodation Tiers
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Curated Room Categories
          </h2>
        </div>
        <Link
          to="/rooms"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-gold-600"
        >
          Browse All Categories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.category}
              to={`/rooms?category=${encodeURIComponent(item.category)}`}
              className="card-surface group flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-1 hover:border-gold-300 hover:shadow-lg"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-800 transition-colors group-hover:bg-navy-900 group-hover:text-gold-400">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-navy-900">
                  {item.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold">
                <span className="text-gold-700">From {item.startingAt}</span>
                <span className="inline-flex items-center gap-1 text-navy-800 group-hover:text-gold-600">
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryShowcase;
