import { useCallback, useEffect, useState } from 'react';
import { Edit3, Eye, Search, Shield, UserCheck, UserX, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';
import { extractApiError, formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';

const AdminUsersTab = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [detailData, setDetailData] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getUsers({
        search: search.trim() || undefined,
        role: roleFilter === 'all' ? undefined : roleFilter,
        limit: 50,
      });
      setUsers(data.users || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleActive = async (targetUser) => {
    try {
      await adminService.updateUser(targetUser._id, { isActive: !targetUser.isActive });
      toast.success(
        `${targetUser.name} has been ${!targetUser.isActive ? 'activated' : 'deactivated'}`
      );
      await loadUsers();
    } catch (err) {
      toast.error(extractApiError(err, 'Action blocked'));
    }
  };

  const handleViewDetails = async (userId) => {
    try {
      const data = await adminService.getUserById(userId);
      setDetailData(data);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load user details'));
    }
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setEditForm({
      name: u.name || '',
      phone: u.phone || '',
      address: u.address || '',
    });
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    try {
      await adminService.updateUser(editingUser._id, editForm);
      toast.success('User information updated');
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update user'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-surface grid gap-4 p-4 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search user by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field"
          aria-label="Filter users by role"
        >
          <option value="all">All Roles</option>
          <option value="guest">Guests</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading user accounts..." />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          u.role === 'admin'
                            ? 'bg-navy-900 text-gold-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role === 'admin' && <Shield className="h-3 w-3" />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(u._id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditUser(u)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit permitted info"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={u.role === 'admin'}
                          onClick={() => handleToggleActive(u)}
                          title={
                            u.role === 'admin'
                              ? 'Administrator accounts cannot be deactivated'
                              : u.isActive
                              ? 'Deactivate account'
                              : 'Activate account'
                          }
                          className={`rounded-lg border p-1.5 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            u.isActive
                              ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {u.isActive ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {detailData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-semibold text-navy-900">
                User Profile &amp; History
              </h3>
              <button
                type="button"
                onClick={() => setDetailData(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p>
                <strong>Name:</strong> {detailData.user.name}
              </p>
              <p>
                <strong>Email:</strong> {detailData.user.email}
              </p>
              <p>
                <strong>Phone:</strong> {detailData.user.phone || 'Not provided'}
              </p>
              <p>
                <strong>Address:</strong> {detailData.user.address || 'Not provided'}
              </p>
              <p>
                <strong>Role:</strong> <span className="capitalize">{detailData.user.role}</span>
              </p>
            </div>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Bookings ({detailData.bookings?.length || 0})
              </h4>
              <div className="mt-2 space-y-2">
                {(detailData.bookings || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No reservations found.</p>
                ) : (
                  detailData.bookings.map((b) => (
                    <div
                      key={b._id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">{b.room?.title}</p>
                        <p className="text-slate-500">
                          {formatDate(b.checkIn)} &rarr; {formatDate(b.checkOut)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(b.totalPrice)}</p>
                        <StatusBadge status={b.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-semibold text-navy-900">
                Edit User Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="mt-4 space-y-4">
              <div>
                <label htmlFor="edit-user-name" className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="edit-user-name"
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="edit-user-phone" className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone
                </label>
                <input
                  id="edit-user-phone"
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="edit-user-address" className="mb-1 block text-xs font-semibold text-slate-700">
                  Address
                </label>
                <input
                  id="edit-user-address"
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersTab;
