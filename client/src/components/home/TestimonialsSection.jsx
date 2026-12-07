import { Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Elena Vance',
    role: 'Executive Consultant',
    quote:
      'Checking live availability and reserving the Executive Suite took less than two minutes. The workspace, quiet floor, and espresso service made my week effortless.',
  },
  {
    name: 'Marcus & Priya Patel',
    role: 'Family Retreat Guests',
    quote:
      'The Family Suite gave us space for everyone without sacrificing luxury. Managing our dates and tracking confirmation in My Bookings was crystal clear.',
  },
  {
    name: 'David Sterling',
    role: 'Architectural Photographer',
    quote:
      'The Sea View Room terrace at sunrise is unforgettable. Everything from transparent pricing to warm front-desk check-in exceeded expectations.',
  },
];

const TestimonialsSection = () => {
  return (
    <section className="bg-navy-950 py-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            Guest Stories
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Memorable Stays, Verified Reviews
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-navy-800 bg-navy-900/80 p-6"
            >
              <div>
                <div className="flex gap-1 text-gold-400">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-6 border-t border-navy-800 pt-4">
                <p className="text-sm font-semibold text-white">{item.name}</p>
                <p className="text-xs text-slate-400">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
