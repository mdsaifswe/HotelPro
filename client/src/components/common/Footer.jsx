import { Link } from 'react-router-dom';
import { Building2, Mail, MapPin, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500 text-navy-950">
                <Building2 className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                Hotel<span className="text-gold-400">Pro</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Curated luxury accommodations, real-time availability, and seamless hospitality
              management crafted for modern travelers.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Navigation
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-gold-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/rooms" className="hover:text-gold-400 transition-colors">
                  Rooms &amp; Suites
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-gold-400 transition-colors">
                  My Reservations
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-gold-400 transition-colors">
                  Guest Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Room Categories
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/rooms?category=Deluxe" className="hover:text-gold-400 transition-colors">
                  Deluxe Rooms
                </Link>
              </li>
              <li>
                <Link to="/rooms?category=Executive" className="hover:text-gold-400 transition-colors">
                  Executive Suites
                </Link>
              </li>
              <li>
                <Link to="/rooms?category=Sea%20View" className="hover:text-gold-400 transition-colors">
                  Sea View Rooms
                </Link>
              </li>
              <li>
                <Link to="/rooms?category=Presidential" className="hover:text-gold-400 transition-colors">
                  Presidential Suite
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact &amp; Concierge
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>100 Grand Horizon Blvd, Miami Beach, FL 33139</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <span>+1 (555) 010-9900</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <span>concierge@hotelpro.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} HotelPro Hospitality Systems. All rights reserved.</p>
          <p>Check-in: 3:00 PM UTC &bull; Check-out: 11:00 AM UTC &bull; 24/7 Concierge Desk</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
