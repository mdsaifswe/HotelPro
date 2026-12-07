import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-gold-600">Error 404</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-navy-900">Page Not Found</h1>
      <p className="mt-3 text-sm text-slate-600">
        The destination you requested does not exist or may have been moved.
      </p>
      <div className="mt-7 flex gap-3">
        <Link to="/" className="btn-primary">
          Return Home
        </Link>
        <Link to="/rooms" className="btn-outline">
          Browse Rooms
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
