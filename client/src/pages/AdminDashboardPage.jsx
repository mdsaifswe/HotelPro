import { useState } from 'react';
import { BedDouble, CalendarCheck, LayoutDashboard, Users } from 'lucide-react';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminRoomsTab from '../components/admin/AdminRoomsTab';
import AdminBookingsTab from '../components/admin/AdminBookingsTab';
import AdminUsersTab from '../components/admin/AdminUsersTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'rooms', label: 'Manage Rooms', icon: BedDouble },
  { id: 'bookings', label: 'Manage Bookings', icon: CalendarCheck },
  { id: 'users', label: 'Manage Users', icon: Users },
];

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Operations Control
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-navy-900">
          Administrator Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor live occupancy metrics, configure room inventory, manage reservations, and
          oversee guest accounts.
        </p>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Admin dashboard tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  selected
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-navy-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${selected ? 'text-gold-400' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        {activeTab === 'overview' && <AdminOverviewTab />}
        {activeTab === 'rooms' && <AdminRoomsTab />}
        {activeTab === 'bookings' && <AdminBookingsTab />}
        {activeTab === 'users' && <AdminUsersTab />}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
