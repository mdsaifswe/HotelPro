import { useState } from 'react';
import { Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { extractApiError, formatDate } from '../utils/formatters';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    password: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };
    if (form.password.trim()) {
      payload.password = form.password.trim();
    }

    setSaving(true);
    try {
      await updateProfile(payload);
      setForm((prev) => ({ ...prev, password: '' }));
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Account Settings
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-navy-900">My Profile</h1>
      </div>

      <div className="card-surface mt-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-gold-400">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-navy-900">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold capitalize text-navy-900">
              <Shield className="h-3.5 w-3.5 text-gold-600" />
              {user?.role}
            </span>
            <p className="mt-1 text-xs text-slate-400">Member since {formatDate(user?.createdAt)}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="prof-phone" className="mb-1 block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-address" className="mb-1 block text-xs font-semibold text-slate-700">
              Address
            </label>
            <input
              id="prof-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="prof-password" className="mb-1 block text-xs font-semibold text-slate-700">
              New Password (leave blank to keep current password)
            </label>
            <input
              id="prof-password"
              type="password"
              minLength={6}
              placeholder="Minimum 6 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
