import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';

const ContactSection = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="card-surface overflow-hidden bg-gradient-to-br from-white to-slate-50 p-8 sm:p-12">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              Hospitality Desk
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
              Plan Your Upcoming Stay
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Need assistance choosing a suite, arranging airport transfers, or planning a group
              reservation? Our concierge team is available around the clock.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/rooms" className="btn-primary">
                Explore Available Rooms
              </Link>
              <Link to="/register" className="btn-outline">
                Create Guest Account
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <MapPin className="h-5 w-5 text-gold-600" />
              <h3 className="mt-2 text-sm font-semibold text-navy-900">Location</h3>
              <p className="mt-1 text-xs text-slate-600">
                100 Grand Horizon Blvd, Miami Beach, FL 33139
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <Phone className="h-5 w-5 text-gold-600" />
              <h3 className="mt-2 text-sm font-semibold text-navy-900">Reservations Phone</h3>
              <p className="mt-1 text-xs text-slate-600">+1 (555) 010-9900</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <Mail className="h-5 w-5 text-gold-600" />
              <h3 className="mt-2 text-sm font-semibold text-navy-900">Concierge Email</h3>
              <p className="mt-1 text-xs text-slate-600">concierge@hotelpro.com</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <Clock className="h-5 w-5 text-gold-600" />
              <h3 className="mt-2 text-sm font-semibold text-navy-900">Check-In &amp; Out</h3>
              <p className="mt-1 text-xs text-slate-600">Check-in 3:00 PM &bull; Check-out 11:00 AM</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
