import {
  Clock,
  Coffee,
  Dumbbell,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Waves,
  Wifi,
} from 'lucide-react';

const REASONS = [
  {
    icon: ShieldCheck,
    title: 'Double-Booking Protection',
    description:
      'Transactional database locking guarantees your reserved dates are exclusively held the instant you confirm.',
  },
  {
    icon: Clock,
    title: '24/7 Concierge & Flexible Care',
    description:
      'Manage your reservations anytime online with transparent pricing and instant cancellation support.',
  },
  {
    icon: Sparkles,
    title: 'Five-Star Housekeeping',
    description:
      'Every suite undergoes a 40-point luxury readiness inspection before check-in.',
  },
];

const SERVICES = [
  { icon: Wifi, label: 'Gigabit Fiber WiFi' },
  { icon: UtensilsCrossed, label: 'Fine Dining & Room Service' },
  { icon: Waves, label: 'Heated Infinity Pool & Spa' },
  { icon: Dumbbell, label: '24-Hour Wellness Studio' },
  { icon: Coffee, label: 'Artisan Morning Espresso' },
  { icon: ShieldCheck, label: 'Private Valet & Security' },
];

const WhyChooseSection = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            The HotelPro Standard
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Why Guests Choose HotelPro
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Designed around serenity and reliability, HotelPro pairs warm boutique hospitality
            with enterprise-grade booking accuracy.
          </p>

          <div className="mt-8 space-y-6">
            {REASONS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-navy-900">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl bg-navy-900 p-8 text-white shadow-xl sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            Complimentary &amp; Resort Services
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold">
            Signature Amenities Included
          </h3>
          <p className="mt-2 text-sm text-slate-300">
            Every stay includes curated access to our signature wellness, dining, and connectivity
            services.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.label}
                  className="flex items-center gap-3 rounded-xl border border-navy-700 bg-navy-800/60 p-3.5"
                >
                  <Icon className="h-5 w-5 shrink-0 text-gold-400" />
                  <span className="text-sm font-medium text-slate-100">{service.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseSection;
